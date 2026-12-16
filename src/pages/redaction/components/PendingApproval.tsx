interface Props {
  email: string;
  onSignOut: () => void | Promise<void>;
}

export default function PendingApproval({ email, onSignOut }: Props) {
  return (
    <div className="mx-auto w-full max-w-2xl py-10">
      <div className="border border-foreground-950/15 bg-background-100 p-6 md:p-8">
        <span className="inline-flex items-center gap-2 font-label text-[10px] font-extrabold uppercase tracking-[0.24em] text-accent-700">
          <span className="h-2 w-2 bg-accent-500" />
          Accès refusé
        </span>
        <h2 className="mt-3 font-heading text-2xl font-extrabold uppercase leading-none tracking-tight md:text-3xl">
          Accès rédaction non autorisé
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-foreground-700">
          Le compte <strong className="font-semibold text-foreground-950">{email}</strong> ne dispose
          pas d’un accès rédaction approuvé. Contactez l’administrateur pour obtenir les droits nécessaires.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-foreground-950/10 pt-5">
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="whitespace-nowrap border border-foreground-950/20 px-4 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 cursor-pointer"
          >
            Se déconnecter
          </button>
          <span className="text-xs text-foreground-500">
            Après autorisation, rechargez cette page ou reconnectez-vous.
          </span>
        </div>
      </div>
    </div>
  );
}