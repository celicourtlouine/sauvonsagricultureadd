import { useState } from 'react';
import type { FormEvent } from 'react';
import { verifyTeamCode } from '@/lib/teamCode';

interface Props {
  email: string;
  onUnlock: () => void;
  onSignOut: () => void;
}

/**
 * Second verrou : la session Backend peut rester ouverte plusieurs jours,
 * mais l'espace rédaction exige le code d'équipe à chaque ouverture.
 */
export default function TeamCodeGate({ email, onUnlock, onSignOut }: Props) {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!code.trim()) {
      setError('Renseignez le code d’équipe.');
      return;
    }

    setBusy(true);
    try {
      if (!(await verifyTeamCode(code))) {
        setError('Code d’équipe invalide.');
        return;
      }
      setCode('');
      onUnlock();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Vérification impossible.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md py-10">
      <div className="flex items-center gap-2 rounded-full border border-foreground-950/15 bg-background-100 px-5 py-2.5">
        <span className="flex h-4 w-4 items-center justify-center text-primary-700">
          <i className="ri-lock-2-line" />
        </span>
        <span className="font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700">
          Espace verrouillé
        </span>
      </div>

      <form
        onSubmit={submit}
        className="mt-6 border border-foreground-950/15 bg-background-50 p-6 md:p-8"
        noValidate
      >
        <h2 className="font-heading text-xl font-extrabold tracking-tight">Code d’équipe requis</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground-600">
          Votre session est encore ouverte, mais l’espace rédaction se reverrouille à chaque
          ouverture. Saisissez le code remis par la direction pour continuer.
        </p>

        {email && (
          <p className="mt-4 flex items-center gap-2 border border-foreground-950/10 bg-background-100 px-3 py-2 text-xs text-foreground-600">
            <span className="flex h-4 w-4 shrink-0 items-center justify-center text-primary-700">
              <i className="ri-user-line" />
            </span>
            <span className="truncate">{email}</span>
          </p>
        )}

        <div className="mt-6 min-w-0">
          <label
            htmlFor="gateCode"
            className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600"
          >
            Code d’équipe
          </label>
          <div className="relative mt-2">
            <input
              id="gateCode"
              name="teamCode"
              type="text"
              value={code}
              onChange={(event) => setCode(event.target.value)}
              placeholder="Code fourni par la direction"
              autoComplete="off"
              spellCheck={false}
              autoFocus
              className="box-border w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 pr-11 text-sm uppercase tracking-[0.14em] text-foreground-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
            />
            <span className="pointer-events-none absolute right-3 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-foreground-400">
              <i className="ri-team-line" />
            </span>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 border-l-2 border-accent-600 bg-accent-50 px-3 py-2 text-sm text-accent-800"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy}
          className="mt-6 w-full whitespace-nowrap bg-primary-800 px-6 py-3 font-label text-[11px] font-extrabold uppercase tracking-[0.16em] text-background-50 transition-colors hover:bg-primary-900 disabled:opacity-60 cursor-pointer"
        >
          {busy ? 'Vérification…' : 'Déverrouiller'}
        </button>

        <button
          type="button"
          onClick={onSignOut}
          className="mt-3 w-full whitespace-nowrap border border-foreground-950/20 px-6 py-2.5 font-label text-[10px] font-extrabold uppercase tracking-[0.14em] text-foreground-700 transition-colors hover:border-accent-600 hover:text-accent-700 cursor-pointer"
        >
          Se déconnecter
        </button>
      </form>
    </div>
  );
}