import { zodResolver } from "@hookform/resolvers/zod";
import { uuid } from "expo";
import { useRef } from "react";
import { useForm, useWatch } from "react-hook-form";

import { mapMessageError } from "../lib/mapMessageError";
import { messageDraftSchema } from "../schemas/messages.schema";
import type { MessageDraft } from "../types";
import { useSendMessage } from "./useSendMessage";

/** The message box. A message that couldn't be sent goes back into it. */
export const useMessageComposer = (userId: string, onSend: () => void) => {
  const { control, handleSubmit, reset, getValues, setValue } =
    useForm<MessageDraft>({
      resolver: zodResolver(messageDraftSchema),
      defaultValues: { body: "" },
    });
  const body = useWatch({ control, name: "body" });
  const send = useSendMessage(userId);
  // Kept so that sending the same text again reuses the id: the server may
  // have stored the message even though its answer never arrived.
  const failed = useRef<{ id: string; body: string } | null>(null);

  const sendDraft = (draft: MessageDraft) => {
    if (send.isPending) return;
    const id =
      failed.current?.body === draft.body ? failed.current.id : uuid.v4();
    failed.current = null;
    reset({ body: "" });
    onSend();
    send.mutate(
      { id, body: draft.body },
      {
        onError: () => {
          failed.current = { id, body: draft.body };
          if (!getValues("body")) setValue("body", draft.body);
        },
      },
    );
  };

  return {
    control,
    canSend: body.trim().length > 0 && !send.isPending,
    errorKey: send.error ? mapMessageError(send.error) : null,
    submit: () => void handleSubmit(sendDraft)(),
  };
};
