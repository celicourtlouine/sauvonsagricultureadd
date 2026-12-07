import SectionPage from '@/pages/section/SectionPage';
import ChroniqueFolders from '@/pages/chroniques/components/ChroniqueFolders';
import { useLocale } from '@/hooks/useLocale';

export default function AbcNutritionAnimalePage() {
  const { t } = useLocale();

  return (
    <SectionPage
      titleKey="section.columns.title"
      basePath="/chroniques"
      subNav={
        <>
          <ChroniqueFolders />
          <p className="mx-auto mt-4 max-w-3xl px-4 md:px-8 text-center text-[13px] md:text-sm leading-relaxed text-foreground-600">
            {t('chroniquesPage.nutritionIntro')}
          </p>
        </>
      }
      filterAuthor="ABC de la nutrition animale"
      emptyTitleKey="chroniquesPage.nutritionEmpty"
      emptyHintKey="chroniquesPage.nutritionEmptyHint"
    />
  );
}