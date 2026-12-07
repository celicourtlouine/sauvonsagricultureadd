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
          Accès en attente
        </span>
        <h2 className="mt-3 font-heading text-2xl font-extrabold uppercase leading-none tracking-tight md:text-3xl">
          Compte non validé
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-foreground-700">
          Votre compte <strong className="font-semibold text-foreground-950">{email}</strong> a bien été créé,
          mais il n’a encore aucun droit sur la rédaction. Vous ne pouvez ni voir les articles, ni en publier.
        </p>
        <ol className="mt-6 space-y-3 text-sm leading-relaxed text-foreground-700">
          <li className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-foreground-950/20 font-label text-[10px] font-bold">
              1
            </span>
            Le chef de rédaction reçoit votre demande dans son espace d’administration.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-foreground-950/20 font-label text-[10px] font-bold">
              2
            </span>
            Il valide votre compte.
          </li>
          <li className="flex gap-3">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border border-foreground-950/20 font-label text-[10px] font-bold">
              3
            </span>
            Rechargez cette page : l’espace de rédaction s’ouvre automatiquement.
          </li>
        </ol>
        <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-foreground-950/10 pt-5">
          <button
            type="button"
            onClick={() => void onSignOut()}
            className="whitespace-nowrap border border-foreground-950/20 px-4 py-2 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 cursor-pointer"
          >
            Se déconnecter
          </button>
          <span className="text-xs text-foreground-500">
            Une fois validé, reconnectez-vous puis rechargez la page.
          </span>
        </div>
      </div>
    </div>
  );
}