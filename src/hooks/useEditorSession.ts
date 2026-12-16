import { useCallback, useEffect, useState } from 'react';
import {
  getD1EditorSession,
  signInWithD1,
  signOutFromD1,
  subscribeToD1AuthChanges,
  type D1Session,
} from '@/lib/d1Auth';

export type EditorRole = 'redacteur' | 'chef';
export type EditorStatus = 'pending' | 'approved' | 'blocked';

export interface EditorProfile {
  user_id: string;
  email: string;
  full_name: string;
  role: EditorRole;
  status: EditorStatus;
}

export function useEditorSession() {
  const [session, setSession] = useState<D1Session | null>(null);
  const [profile, setProfile] = useState<EditorProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      try {
        const next = await getD1EditorSession();
        if (!active) return;
        setSession(next.session);
        setProfile(next.profile);
      } catch {
        if (!active) return;
        setSession(null);
        setProfile(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void refresh();
    const unsubscribe = subscribeToD1AuthChanges(() => void refresh());

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    await signInWithD1(email, password, true);
    const next = await getD1EditorSession();
    setSession(next.session);
    setProfile(next.profile);
  }, []);

  const signOut = useCallback(async () => {
    await signOutFromD1();
    setProfile(null);
    setSession(null);
  }, []);

  const isChief = profile?.role === 'chef' && profile?.status === 'approved';
  const isApproved = profile?.status === 'approved';
  const isPending = Boolean(session) && profile?.status !== 'approved';

  return { session, profile, loading, isChief, isApproved, isPending, signIn, signOut, setProfile };
}