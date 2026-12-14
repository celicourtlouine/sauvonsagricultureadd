import { useState } from 'react';
import { signInWithD1, getD1EditorSession } from '@/lib/d1Auth';

export function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleLogin = async () => {
    setError('');
    try {
      await signInWithD1(email, password);
      const { profile } = await getD1EditorSession();
      if (profile?.role !== 'chef' || profile.status !== 'approved') {
        setError('Accès chef de rédaction requis.');
      }
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : 'Connexion impossible.');
    }
  };

  return (
    <div>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" />
      <button onClick={handleLogin}>Connexion Admin</button>
      {error && <p role="alert">{error}</p>}
    </div>
  );
}