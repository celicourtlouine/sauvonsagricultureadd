import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

/**
 * Detects whether the current visitor is a signed-in newsroom member.
 *
 * A single auth subscription feeds every component that needs it, and the last
 * known value is cached at module level so repeated callers stay consistent.
 */
type Listener = (value: boolean) => void;

let editorState = false;
let known = false;
let subscribed = false;
const listeners = new Set<Listener>();

const publish = (value: boolean) => {
  editorState = value;
  known = true;
  listeners.forEach((listener) => listener(value));
};

const ensureSubscription = () => {
  if (subscribed) return;
  subscribed = true;

  void supabase.auth
    .getSession()
    .then(({ data }) => publish(Boolean(data.session?.user)))
    .catch(() => publish(false));

  supabase.auth.onAuthStateChange((_event, session) => {
    publish(Boolean(session?.user));
  });
};

export function useIsEditor(): boolean {
  const [isEditor, setIsEditor] = useState<boolean>(editorState);

  useEffect(() => {
    ensureSubscription();
    listeners.add(setIsEditor);
    if (known) setIsEditor(editorState);

    return () => {
      listeners.delete(setIsEditor);
    };
  }, []);

  return isEditor;
}

export default useIsEditor;