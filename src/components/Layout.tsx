import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../state/AuthContext';
import { useConfirm } from './ConfirmDialog';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { logout, user } = useAuth();
  const confirm = useConfirm();
  const handleLogout = async () => {
    const ok = await confirm({
      title: 'Encerrar sessão',
      message: 'Tem certeza que deseja sair? Você precisará fazer login novamente.',
      confirmText: 'Sair',
      variant: 'danger'
    });
    if (ok) logout();
  };
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-gray-light via-white to-gray-light">
      <header className="bg-brand-blue text-white px-8 py-3 flex items-center justify-between shadow-md">
        <Link to="/grupos" className="flex items-center gap-2 group">
          <img
            src="https://addiante.com.br/wp-content/webp-express/webp-images/uploads/2023/06/Logo-Addiante-175x64-2.png.webp"
            alt="Addiante"
            width={175}
            height={64}
            className="h-10 w-auto object-contain select-none"
            loading="lazy"
          />
          <span className="sr-only">Addiante DashHub</span>
        </Link>
        <div className="flex items-center gap-4 text-sm">
          <span className="opacity-80">{user}</span>
          <button
            onClick={handleLogout}
            aria-label="Sair"
            title="Sair"
            className="bg-brand-green text-brand-blue font-medium px-2 sm:px-3 py-1 rounded hover:opacity-90 flex items-center gap-1"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h4a2 2 0 012 2v14a2 2 0 01-2 2h-4" />
              <path d="M10 17l-5-5 5-5" />
              <path d="M5 12h14" />
            </svg>
            <span className="hidden sm:inline">Sair</span>
          </button>
        </div>
      </header>
      <main className="flex-1 p-8 flex flex-col items-center">
        <div className="w-full max-w-5xl">
          {children}
        </div>
      </main>
      <footer className="text-center text-xs py-4 text-gray-dark/70">Protótipo - Dados simulados</footer>
    </div>
  );
};
