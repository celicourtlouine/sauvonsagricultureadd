import SectionPage from '@/pages/section/SectionPage';
import ChroniqueFolders from '@/pages/chroniques/components/ChroniqueFolders';

export default function ChroniquesPage() {
  return (
    <SectionPage
      titleKey="section.columns.title"
      basePath="/chroniques"
      subNav={<ChroniqueFolders />}
    />
  );
}