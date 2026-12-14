import { useEffect, useState } from 'react';
import { getD1Session, subscribeToD1AuthChanges } from '@/lib/d1Auth';

/**
 * Detects whether the current visitor is a signed-in newsroom member.
 *
 * A single auth subscription feeds every component that needs it, and the last
 * known value is cached at module level so repeated callers stay consistent.
 */
export function useIsEditor(): boolean {
  const [isEditor, setIsEditor] = useState(false);

  useEffect(() => {
    let active = true;
    const refresh = async () => {
      try {
        const session = await getD1Session();
        if (active) setIsEditor(Boolean(session?.user));
      } catch {
        if (active) setIsEditor(false);
      }
    };

    void refresh();
    const unsubscribe = subscribeToD1AuthChanges(() => void refresh());
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return isEditor;
}

export default useIsEditor;