import { useEffect, useState } from 'react';
import { hasApprovedEditorSession, subscribeToD1AuthChanges } from '@/lib/d1Auth';

export function useIsEditor(): boolean {
  const [isEditor, setIsEditor] = useState(false);

  useEffect(() => {
    let active = true;
    let requestId = 0;
    const refresh = async () => {
      const currentRequest = ++requestId;
      setIsEditor(false);
      try {
        const approved = await hasApprovedEditorSession();
        if (active && currentRequest === requestId) setIsEditor(approved);
      } catch (error) {
        if (active && currentRequest === requestId) {
          console.error('Impossible de vérifier l’accès à la rédaction.', error);
          setIsEditor(false);
        }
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