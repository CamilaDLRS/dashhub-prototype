import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useData } from '../state/DataContext';
import { useConfirm } from '../components/ConfirmDialog';

export const DashboardsPage: React.FC = () => {
  const { groupId } = useParams();
  const { groups, deleteDashboard } = useData();
  const group = groups.find(g => g.id === groupId);
  const confirm = useConfirm();
  const [authorFilter, setAuthorFilter] = useState('');
  const [dateOrder, setDateOrder] = useState<'asc' | 'desc'>('desc');

  const dashboards = useMemo(() => {
    if (!group) return [];
    let list = [...group.dashboards];
    if (authorFilter.trim()) {
      const needle = authorFilter.toLowerCase();
      list = list.filter(d => d.author.toLowerCase().includes(needle));
    }
    list.sort((a, b) => {
      const ta = new Date(a.updatedAt).getTime();
      const tb = new Date(b.updatedAt).getTime();
      return dateOrder === 'asc' ? ta - tb : tb - ta;
    });
    return list;
  }, [group, authorFilter, dateOrder]);

  if (!group) return <Layout><p className="text-sm">Grupo não encontrado.</p></Layout>;

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-4">
          <Link to="/grupos" className="text-sm bg-brand-blue text-white px-3 py-1 rounded hover:opacity-90">Voltar</Link>
          <h1 className="text-xl font-semibold text-brand-blue">Painéis - {group.name}</h1>
        </div>
        <div className="flex gap-3 items-center">
          <div className="relative">
            <svg aria-hidden="true" className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-dark/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input value={authorFilter} onChange={e => setAuthorFilter(e.target.value)} placeholder="Filtrar por autor" className="border rounded pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
          </div>
          <select value={dateOrder} onChange={e => setDateOrder(e.target.value as 'asc' | 'desc')} className="border rounded px-3 py-2 text-sm">
            <option value="desc">Recentes primeiro</option>
            <option value="asc">Antigos primeiro</option>
          </select>
          <Link to={`/grupos/${group.id}/painéis/novo`} className="bg-brand-green text-brand-blue px-4 py-2 rounded text-sm font-medium hover:opacity-90">Novo painel</Link>
        </div>
      </div>
      <div className="space-y-4">
        {dashboards.map(d => (
          <div key={d.id} className="bg-white rounded shadow p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-semibold text-brand-blue">{d.name}</h3>
              <span className="text-xs text-gray-dark/70">Atualizado: {new Date(d.updatedAt).toLocaleString('pt-BR')}</span>
            </div>
            <p className="text-xs text-gray-dark/80">Autor: {d.author}</p>
            <p className="text-xs">URL oficial: <a className="text-brand-blue underline" href={d.officialUrl} target="_blank" rel="noreferrer">abrir</a></p>
            <p className="text-xs">URL padronizada: <code className="bg-gray-light px-1 py-0.5 rounded text-[11px]">https://torre.addiante.com.br/dashboards/{group ? group.name.toLowerCase().replace(/[^a-z0-9]+/g,'-') : 'grupo'}/{d.slug}</code></p>
            <div className="flex gap-2 mt-2">
              <Link to={`/grupos/${group.id}/painéis/${d.id}/editar`} className="bg-brand-blue text-white text-xs px-3 py-1 rounded">Editar</Link>
              <button onClick={async () => {
                const ok = await confirm({
                  title: 'Excluir painel',
                  message: `Tem certeza que deseja excluir o painel "${d.name}"? Esta ação não pode ser desfeita.`,
                  confirmText: 'Excluir',
                  variant: 'danger'
                });
                if (ok) deleteDashboard(group.id, d.id);
              }} className="bg-red-500 text-white text-xs px-3 py-1 rounded">Excluir</button>
            </div>
          </div>
        ))}
      </div>
      {dashboards.length === 0 && <p className="text-sm text-gray-dark">Nenhum painel encontrado.</p>}
    </Layout>
  );
};
