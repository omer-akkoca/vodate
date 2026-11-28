// fetch-tweet: Bir X linkini alır, tweet'i X API'den çeker ve taslak olay olarak kaydeder.
// Sadece admin kullanıcılar çağırabilir.

import { createClient } from "npm:@supabase/supabase-js@2";
import {
  extractTweetId,
  processTweet,
  type XTweetResponse,
} from "./process.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function fail(status: number, error: string, message: string) {
  return json({ error, message }, status);
}

const X_FIELDS = new URLSearchParams({
  "tweet.fields":
    "text,note_tweet,attachments,entities,author_id,created_at,referenced_tweets",
  expansions: "attachments.media_keys,author_id",
  "media.fields": "type,url,variants,preview_image_url,width,height",
  "user.fields": "username,name,profile_image_url",
}).toString();

// Service role: RLS'in üstünde çalışır. Bu yüzden admin kontrolü her şeyden önce yapılır.
const admin = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
  {
    auth: { persistSession: false },
  },
);

/** Kayıtlı bir tweet'in olayını, tweet'ini, medyasını ve taraflarını getirir. */
async function loadExisting(tweetRowId: string, eventId: string) {
  const [event, tweet, media, sides] = await Promise.all([
    admin
      .from("events")
      .select("id, title, summary, status")
      .eq("id", eventId)
      .single(),
    admin
      .from("tweets")
      .select(
        "id, tweet_id, url, type, text, author_id, author_username, author_name, author_avatar, tweeted_at",
      )
      .eq("id", tweetRowId)
      .single(),
    admin
      .from("tweet_media")
      .select(
        "position, type, original_url, original_thumbnail_url, storage_path, thumbnail_storage_path, width, height",
      )
      .eq("tweet_id", tweetRowId)
      .order("position"),
    admin
      .from("sides")
      .select("id, name, description, position")
      .eq("event_id", eventId)
      .order("position"),
  ]);
  return {
    event: event.data,
    tweet: tweet.data,
    media: media.data ?? [],
    sides: sides.data ?? [],
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS")
    return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST")
    return fail(405, "method_not_allowed", "Sadece POST desteklenir.");

  // 1. Kimlik kontrolü
  const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return fail(401, "unauthorized", "Giriş yapmalısın.");
  const { data: userData, error: userError } = await admin.auth.getUser(token);
  if (userError || !userData.user)
    return fail(401, "unauthorized", "Oturum geçersiz, tekrar giriş yap.");
  if (userData.user.app_metadata?.role !== "admin")
    return fail(403, "forbidden", "Bu işlem için admin yetkisi gerekir.");

  // 2. Linki çözümle
  let body: { url?: string };
  try {
    body = await req.json();
  } catch {
    return fail(
      400,
      "invalid_url",
      'İstek gövdesi {"url": "..."} biçiminde olmalı.',
    );
  }
  const tweetId = extractTweetId(body.url ?? "");
  if (!tweetId)
    return fail(400, "invalid_url", "Bu linkte bir tweet bulunamadı.");

  // 3. Tekrar kontrolü: kayıtlıysa X'e gitme
  const { data: existing } = await admin
    .from("tweets")
    .select("id, event_id")
    .eq("tweet_id", tweetId)
    .maybeSingle();
  if (existing) {
    return json({
      alreadyExisted: true,
      ...(await loadExisting(existing.id, existing.event_id)),
    });
  }

  // 4. X API'den çek
  const xToken = Deno.env.get("X_BEARER_TOKEN");
  if (!xToken) return fail(500, "x_api_error", "X_BEARER_TOKEN tanımlı değil.");

  const xRes = await fetch(
    `https://api.x.com/2/tweets/${tweetId}?${X_FIELDS}`,
    {
      headers: { Authorization: `Bearer ${xToken}` },
    },
  );
  if (xRes.status === 429)
    return fail(
      429,
      "rate_limited",
      "X istek sınırına takıldı, biraz sonra tekrar dene.",
    );
  const xJson = (await xRes.json().catch(() => ({}))) as XTweetResponse & {
    title?: string;
    detail?: string;
  };
  if (!xRes.ok) {
    console.error("X API error", xRes.status, JSON.stringify(xJson));
    return fail(
      502,
      "x_api_error",
      `X API hatası (${xRes.status}): ${xJson.detail ?? xJson.title ?? "bilinmiyor"}`,
    );
  }
  // Silinmiş/gizli tweet'lerde X 200 döner ama data yerine errors gelir.
  if (!xJson.data) {
    return fail(
      404,
      "tweet_not_found",
      xJson.errors?.[0]?.detail ?? "Tweet bulunamadı ya da erişilemiyor.",
    );
  }

  // 5. İşle
  let processed;
  try {
    processed = processTweet(xJson);
  } catch (e) {
    console.error("process error", e);
    return fail(502, "x_api_error", "X cevabı beklenen biçimde değil.");
  }

  // 6. Kaydet: olay → tweet → medya. Hata olursa olayı sil (cascade ile hepsi gider).
  const { data: event, error: eventError } = await admin
    .from("events")
    .insert({ status: "draft", summary: processed.text || null })
    .select("id")
    .single();
  if (eventError || !event) {
    console.error("event insert", eventError);
    return fail(500, "db_error", "Olay kaydedilemedi.");
  }

  const { media, ...tweetFields } = processed;
  const { data: tweetRow, error: tweetError } = await admin
    .from("tweets")
    .insert({ ...tweetFields, event_id: event.id, raw_json: xJson })
    .select("id")
    .single();

  if (tweetError || !tweetRow) {
    await admin.from("events").delete().eq("id", event.id);
    // Aynı link aynı anda iki kez gönderildiyse: diğer istek kaydetmiş olabilir.
    if (tweetError?.code === "23505") {
      const { data: raced } = await admin
        .from("tweets")
        .select("id, event_id")
        .eq("tweet_id", tweetId)
        .single();
      if (raced)
        return json({
          alreadyExisted: true,
          ...(await loadExisting(raced.id, raced.event_id)),
        });
    }
    console.error("tweet insert", tweetError);
    return fail(500, "db_error", "Tweet kaydedilemedi.");
  }

  if (media.length > 0) {
    const { error: mediaError } = await admin
      .from("tweet_media")
      .insert(media.map((m) => ({ ...m, tweet_id: tweetRow.id })));
    if (mediaError) {
      await admin.from("events").delete().eq("id", event.id);
      console.error("media insert", mediaError);
      return fail(500, "db_error", "Medya kaydedilemedi.");
    }
  }

  // 7. Önizleme verisini dön
  return json({
    alreadyExisted: false,
    ...(await loadExisting(tweetRow.id, event.id)),
  });
});
