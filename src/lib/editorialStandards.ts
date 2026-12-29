import { requestApi } from '@/lib/apiClient';

export interface StandardsSection {
  id: string;
  title_fr: string;
  title_en: string;
  body_fr: string;
  body_en: string;
}

export async function fetchStandards(): Promise<StandardsSection[]> {
  const { sections } = await requestApi<{ sections: Array<Omit<StandardsSection, 'title_en' | 'body_en'> & {
    title_en: string | null;
    body_en: string | null;
  }> }>('/api/editorial-standards');
  return sections.map((section) => ({
    ...section,
    title_en: section.title_en ?? '',
    body_en: section.body_en ?? '',
  }));
}

export async function saveStandards(sections: StandardsSection[]): Promise<void> {
  await requestApi<{ success: boolean }>('/api/editorial-standards', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ sections }),
  });
}
