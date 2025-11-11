import React, { useState } from 'react';
import { useAuth } from '../state/AuthContext';

export const LoginPage: React.FC = () => {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulated async login
    setTimeout(() => {
      login(email);
    }, 600);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-blue/5 p-4">
      <form onSubmit={handleSubmit} className="bg-white shadow rounded-lg p-8 w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-2 mb-2">
          <div className="bg-brand-blue/95 rounded-md p-3 shadow-sm">
            <img
              src="https://addiante.com.br/wp-content/webp-express/webp-images/uploads/2023/06/Logo-Addiante-175x64-2.png.webp"
              alt="Addiante"
              className="h-12 w-auto object-contain select-none"
              loading="lazy"
            />
          </div>
          <div className="flex flex-col items-center leading-tight">
            <h1 className="text-xl font-semibold text-brand-blue tracking-wide uppercase">Dash Hub</h1>
          </div>
        </div>
        {/* Removed subtitle and access phrase per user request */}
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="email">Email</label>
            <input id="email" type="email" required value={email} onChange={e => setEmail(e.target.value)} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green" placeholder="seu.email@empresa.com" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" htmlFor="password">Senha</label>
            <input id="password" type="password" required value={password} onChange={e => setPassword(e.target.value)} className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green" placeholder="••••••" />
          </div>
        </div>
        <button disabled={loading} type="submit" className="w-full bg-brand-green text-brand-blue font-semibold py-2 rounded hover:opacity-90 transition disabled:opacity-50">
          {loading ? 'Autenticando...' : 'Entrar'}
        </button>
        <p className="text-xs text-center text-gray-dark/70">Autenticação simulada (Firebase mock)</p>
      </form>
    </div>
  );
};
