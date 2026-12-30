import { useEffect, useState } from 'react';
import { useLocale } from '@/hooks/useLocale';
import { aboutImageUrl, fetchAboutContent, groupBlocks, type AboutSnapshot } from '@/lib/about';
import { aboutTeam } from '@/mocks/about';

export interface AboutTeamMember {
  id: string;
  name: string;
  role: string;
  bio: string;
  image: string;
}

export function useAboutTeam(snapshot?: AboutSnapshot | null) {
  const { lang } = useLocale();
  const [members, setMembers] = useState<AboutTeamMember[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (snapshot === null) return () => { active = false; };

    const pick = (fr?: string | null, en?: string | null) =>
      lang === 'en' && en && en.trim() ? en : fr ?? '';

    const fallback = (): AboutTeamMember[] =>
      aboutTeam.map((member, position) => ({
        id: `member-${position}`,
        name: member.name,
        role: lang === 'en' ? member.role.en : member.role.fr,
        bio: lang === 'en' ? member.bio.en : member.bio.fr,
        image: member.image,
      }));

    const load = async () => {
      try {
        const { page, blocks, sections } = snapshot ?? await fetchAboutContent();
        const teamBlocks = groupBlocks(page, blocks).team;

        if (teamBlocks.length === 0 && !sections.some((section) => section.section === 'team' && section.configured === 1)) {
          if (active) setMembers(fallback());
          return;
        }

        const resolved = await Promise.all(
          teamBlocks.map(async (block) => ({
            id: block.id,
            name: pick(block.title_fr, block.title_en),
            role: pick(block.subtitle_fr, block.subtitle_en),
            bio: pick(block.text_fr, block.text_en),
            image: await aboutImageUrl(block),
          })),
        );

        if (active) setMembers(resolved);
      } catch (error) {
        console.error('Impossible de charger l’équipe.', error);
        if (active) setMembers(fallback());
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();

    return () => {
      active = false;
    };
  }, [lang, snapshot]);

  return { members, loading };
}