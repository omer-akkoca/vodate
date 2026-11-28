import { useEffect, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { useAppDispatch } from "../hooks/redux";
import { supabase } from "../lib/supabase";
import { signOut } from "../services/auth";
import { setAuthError, setSession } from "../store/slices/authSlice";

function isAdmin(session: Session) {
  return session.user.app_metadata?.role === "admin";
}

export default function AuthProvider({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();

  useEffect(() => {
    const handleSession = (session: Session | null) => {
      if (session && !isAdmin(session)) {
        dispatch(setAuthError("Bu panele erişim yetkiniz yok."));
        dispatch(setSession(null));
        // Defer so we don't call auth methods inside the auth callback.
        setTimeout(() => {
          signOut().catch(() => {});
        }, 0);
        return;
      }
      dispatch(setSession(session));
    };

    supabase.auth.getSession().then(({ data }) => handleSession(data.session));

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      handleSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, [dispatch]);

  return children;
}
