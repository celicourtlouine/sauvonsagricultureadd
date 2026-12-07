import { supabase } from '@/lib/supabaseClient';

export type EditorStatus = 'pending' | 'approved' | 'blocked';

export interface EditorRow {
  user_id: string;
  email: string;
  full_name: string;
  role: 'redacteur' | 'chef';
  status: EditorStatus;
  created_at: string;
  approved_at: string | null;
}

/** Liste des comptes rédaction (réservée aux administrateurs par la base). */
export async function fetchEditors(): Promise<EditorRow[]> {
  const { data, error } = await supabase
    .from('editor_profiles')
    .select('user_id, email, full_name, role, status, created_at, approved_at')
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return (data ?? []) as EditorRow[];
}

export async function setEditorStatus(userId: string, status: EditorStatus): Promise<void> {
  const payload: Record<string, unknown> = { status };
  if (status === 'approved') payload.approved_at = new Date().toISOString();
  const { error } = await supabase.from('editor_profiles').update(payload).eq('user_id', userId);
  if (error) throw new Error(error.message);
}

export async function removeEditor(userId: string): Promise<void> {
  const { error } = await supabase.from('editor_profiles').delete().eq('user_id', userId);
  if (error) throw new Error(error.message);
}