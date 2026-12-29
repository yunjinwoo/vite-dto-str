import { supabase } from "@features/supabase";
import { useQuery } from "@tanstack/react-query";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";

/** 지금 로그인한 세션 (없으면 null) */
export function useSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setReady(true);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, []);

  return { session, ready };
}

/** 이 계정이 아침 훈련을 저장할 수 있는지 (morning_editors 에 있는지) */
export function useIsEditor(userId: string | undefined) {
  return useQuery({
    queryKey: ["morning", "editor", userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("morning_editors")
        .select("user_id")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return !!data;
    },
  });
}

export const signIn = (email: string, password: string) =>
  supabase.auth.signInWithPassword({ email, password });

export const signUp = (email: string, password: string) =>
  supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${window.location.origin}/morning/save` },
  });

export const signOut = () => supabase.auth.signOut();
