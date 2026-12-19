interface PageTitleBandProps {
  label: string;
}

/**
 * Bandeau de titre commun à toutes les pages de rubrique :
 * surtitre absent, titre centré encadré par deux filets qui rejoignent
 * l'axe vertical des cartes situées aux extrémités de la grille.
 */
export default function PageTitleBand({ label }: PageTitleBandProps) {
  return (
    <section className="site-gutter px-4 pt-5 md:px-8 md:pt-6">
      <div className="relative flex items-center justify-center gap-4 md:gap-0">
        <span aria-hidden="true" className="sm:hidden h-px w-10 bg-foreground-950/20" />

        <span
          aria-hidden="true"
          className="hidden sm:block pointer-events-none absolute top-1/2 h-px -translate-y-1/2 left-[25%] right-[25%] bg-foreground-950/20 lg:left-[16.6667%] lg:right-[16.6667%]"
        />

        <h1 className="relative z-10 shrink-0 bg-background-50 px-0 text-center font-heading text-2xl font-extrabold uppercase leading-none tracking-tight text-foreground-950 sm:px-6 md:px-8 md:text-4xl">
          {label}
        </h1>

        <span aria-hidden="true" className="sm:hidden h-px w-10 bg-foreground-950/20" />
      </div>
    </section>
  );
}