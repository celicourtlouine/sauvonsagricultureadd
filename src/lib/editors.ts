import { requestApi } from '@/lib/apiClient';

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
  const { data } = await requestApi<{ data: EditorRow[] }>('/api/editors');
  return data;
}

export async function setEditorStatus(userId: string, status: EditorStatus): Promise<void> {
  await requestApi<{ success: boolean }>(`/api/editors/${encodeURIComponent(userId)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });
}

export async function removeEditor(userId: string): Promise<void> {
  await requestApi<{ success: boolean }>(`/api/editors/${encodeURIComponent(userId)}`, {
    method: 'DELETE',
  });
}