// src/pages/AdminLogin.tsx
import { useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export function AdminLogin() {
  const [email, setEmail] = useState('savem8333@gmail.com');
  const [password, setPassword] = useState('Admin123456!');

  const handleLogin = async () => {
    // 1. Se connecter
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error('Erreur login:', error);
      return;
    }

    // 2. Vérifier le rôle admin
    const userId = data.user?.id;
    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', userId);

    console.log('✅ Connecté en tant que:', roles);
    if (roles?.some(r => r.role === 'admin')) {
      console.log('✅ Admin detected!');
    }
  };

  return (
    <div>
      <input value={email} onChange={e => setEmail(e.target.value)} placeholder="Email" />
      <input value={password} onChange={e => setPassword(e.target.value)} type="password" placeholder="Password" />
      <button onClick={handleLogin}>Connexion Admin</button>
    </div>
  );
}