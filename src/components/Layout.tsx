import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logout, user } = useAuth();
  return (
    <div className="min-h-screen flex flex-col">
      <header className="bg-brand-blue text-white px-6 py-3 flex items-center justify-between shadow">
        <Link to="/grupos" className="font-semibold tracking-wide">Addiante DashHub</Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="opacity-80">{user}</span>
          <button onClick={logout} className="bg-brand-green text-brand-blue font-medium px-3 py-1 rounded hover:opacity-90">Sair</button>
        </div>
      </header>
      <main className="flex-1 bg-gray-light p-6">{children}</main>
      <footer className="text-center text-xs py-4 text-gray-dark/70">Protótipo - Dados simulados</footer>
    </div>
  );
};
