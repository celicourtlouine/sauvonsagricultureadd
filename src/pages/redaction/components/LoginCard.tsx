import { useState } from 'react';
import type { FormEvent } from 'react';
import { verifyTeamCode } from '@/lib/teamCode';

interface Props {
  onSignIn: (email: string, password: string) => Promise<void>;
}

export default function LoginCard({ onSignIn }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');

    if (!email.trim() || !password.trim()) {
      setError('Renseignez votre e-mail et votre mot de passe.');
      return;
    }

    if (!teamCode.trim()) {
      setError('Renseignez le code d’équipe fourni par la direction.');
      return;
    }

    setBusy(true);
    try {
      if (!(await verifyTeamCode(teamCode))) {
        setError('Code d’équipe invalide.');
        return;
      }
      await onSignIn(email.trim(), password);
    } catch (caught) {
      const message = caught instanceof Error ? caught.message : 'Connexion impossible.';
      setError(
        message.toLowerCase().includes('invalid login')
          ? 'E-mail ou mot de passe incorrect.'
          : message,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto w-full max-w-md">
      <div className="flex items-center gap-2 rounded-full border border-foreground-950/15 bg-background-100 px-5 py-2.5">
        <span className="flex h-4 w-4 items-center justify-center text-primary-700">
          <i className="ri-shield-keyhole-line" />
        </span>
        <span className="font-label text-[11px] font-extrabold uppercase tracking-[0.14em] text-foreground-700">
          Accès réservé à l’équipe
        </span>
      </div>

      <form
        onSubmit={submit}
        className="mt-6 border border-foreground-950/15 bg-background-50 p-6 md:p-8"
        noValidate
      >
        <h2 className="font-heading text-xl font-extrabold tracking-tight">Connexion rédaction</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-foreground-600">
          Identifiez-vous avec votre e-mail, votre mot de passe, puis le code d’équipe remis par la direction.
        </p>

        <div className="mt-6 space-y-4">
          <div className="min-w-0">
            <label
              htmlFor="email"
              className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600"
            >
              Adresse e-mail
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="vous@agriprofitelakay.com"
              autoComplete="email"
              className="box-border mt-2 w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 text-sm text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
            />
          </div>

          <div className="min-w-0">
            <label
              htmlFor="password"
              className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600"
            >
              Mot de passe
            </label>
            <div className="relative mt-2">
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="box-border w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 pr-11 text-sm text-foreground-900 placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-foreground-500 hover:text-foreground-900 cursor-pointer"
              >
                <i className={showPassword ? 'ri-eye-off-line' : 'ri-eye-line'} />
              </button>
            </div>
          </div>

          <div className="min-w-0">
            <label
              htmlFor="teamCode"
              className="block font-label text-[10px] font-extrabold uppercase tracking-[0.16em] text-foreground-600"
            >
              Code d’équipe
            </label>
            <div className="relative mt-2">
              <input
                id="teamCode"
                name="teamCode"
                type="text"
                value={teamCode}
                onChange={(event) => setTeamCode(event.target.value)}
                placeholder="Code fourni par la direction"
                autoComplete="off"
                spellCheck={false}
                className="box-border w-full border border-foreground-950/20 bg-background-50 px-3 py-2.5 pr-11 text-sm uppercase tracking-[0.14em] text-foreground-900 placeholder:normal-case placeholder:tracking-normal placeholder:text-foreground-400 focus:border-primary-600 focus:outline-none"
              />
              <span className="pointer-events-none absolute right-3 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center text-foreground-400">
                <i className="ri-team-line" />
              </span>
            </div>
            <p className="mt-1.5 text-[11px] leading-relaxed text-foreground-500">
              Ce code vous est remis directement par la direction. Il n’apparaît nulle part sur le
              site et ne peut pas y être retrouvé.
            </p>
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
          {busy ? 'Veuillez patienter…' : 'Se connecter'}
        </button>

        <p className="mt-5 border-t border-foreground-950/10 pt-4 text-xs leading-relaxed text-foreground-500">
          L’inscription publique est fermée. Un compte ne peut être ouvert que par l’administrateur
          du site, puis validé depuis le bandeau « Comptes rédaction ». Le code d’équipe, lui, n’est
          connu que de la direction.
        </p>
      </form>
    </div>
  );
}