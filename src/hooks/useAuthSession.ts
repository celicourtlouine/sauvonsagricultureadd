import { useEffect, useState } from 'react';
import {
  getD1Session,
  subscribeToD1AuthChanges,
  type D1Session,
} from '@/lib/d1Auth';

/**
 * Lightweight read-only session hook.
 * Only exposes whether a user is signed in — it never writes to the database,
 * so it is safe to use in shared layout components such as the footer.
 */
export default function useAuthSession() {
  const [session, setSession] = useState<D1Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const refresh = async () => {
      try {
        const nextSession = await getD1Session();
        if (active) setSession(nextSession);
      } catch {
        if (active) setSession(null);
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

  return { session, isAuthenticated: Boolean(session), loading };
}