import { useCallback, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabaseClient';

export type EditorRole = 'redacteur' | 'chef';
export type EditorStatus = 'pending' | 'approved' | 'blocked';

export interface EditorProfile {
  user_id: string;
  email: string;
  full_name: string;
  role: EditorRole;
  status: EditorStatus;
}

const loadProfile = async (
  userId: string,
  email: string,
  fallbackName: string,
): Promise<EditorProfile | null> => {
  const { data } = await supabase
    .from('editor_profiles')
    .select('*')
    .eq('user_id', userId)
    .maybeSingle();

  if (data) return data as EditorProfile;

  const { data: created } = await supabase
    .from('editor_profiles')
    .insert({
      user_id: userId,
      email,
      full_name: fallbackName,
      role: 'redacteur',
      status: 'pending',
    })
    .select('*')
    .single();

  return (created as EditorProfile) ?? null;
};

export function useEditorSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<EditorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const bootstrap = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!active) return;
        setSession(data.session);
        setLoading(false);
        if (data.session?.user) {
          const meta = data.session.user.user_metadata as { full_name?: string } | null;
          void loadProfile(
            data.session.user.id,
            data.session.user.email ?? '',
            meta?.full_name ?? '',
          ).then((next) => {
            if (active) setProfile(next);
          });
        }
      } catch {
        if (active) setLoading(false);
      }
    };

    void bootstrap();

    const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession?.user) {
        const meta = nextSession.user.user_metadata as { full_name?: string } | null;
        void loadProfile(
          nextSession.user.id,
          nextSession.user.email ?? '',
          meta?.full_name ?? '',
        ).then((next) => {
          if (active) setProfile(next);
        });
      } else {
        setProfile(null);
      }
    });

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  }, []);

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setProfile(null);
    setSession(null);
  }, []);

  const isChief = profile?.role === 'chef' && profile?.status === 'approved';
  const isApproved = profile?.status === 'approved';
  const isPending = Boolean(session) && profile?.status !== 'approved';

  return { session, profile, loading, isChief, isApproved, isPending, signIn, signOut, setProfile };
}