import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useData } from '../state/DataContext';

export const RedirectPage: React.FC = () => {
  const { groupSlug, dashboardSlug } = useParams();
  const { findDashboardBySlugs } = useData();
  const [status, setStatus] = useState<'loading' | 'found' | 'missing'>('loading');
  const [target, setTarget] = useState<string>('');

  useEffect(() => {
    if (!groupSlug || !dashboardSlug) return;
    const dash = findDashboardBySlugs(groupSlug, dashboardSlug);
    if (dash) {
      setTarget(dash.officialUrl);
      setStatus('found');
      // Simulated redirect (in real would window.location.replace)
      setTimeout(() => {
        // no real redirect, just note
      }, 1200);
    } else {
      setStatus('missing');
    }
  }, [groupSlug, dashboardSlug, findDashboardBySlugs]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gray-light p-6">
      {status === 'loading' && <p className="text-sm text-gray-dark">Carregando...</p>}
      {status === 'missing' && <p className="text-sm text-red-600">Painel não encontrado.</p>}
      {status === 'found' && (
        <div className="bg-white shadow rounded p-6 w-full max-w-md text-center space-y-3">
          <h1 className="text-lg font-semibold text-brand-blue">Redirecionando...</h1>
          <p className="text-sm text-gray-dark">Você será direcionado para o painel oficial.</p>
          <p className="text-xs break-all">Destino: {target}</p>
          <p className="text-[11px] text-gray-dark/60">(Simulação de redirect neste protótipo)</p>
        </div>
      )}
    </div>
  );
};
