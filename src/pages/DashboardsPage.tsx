import React, { useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { DashboardCreateModal } from '../components/DashboardCreateModal';
import { useData } from '../state/DataContext';
import { useConfirm } from '../components/ConfirmDialog';
import { DateOrderDropdown } from '../components/DateOrderDropdown';

export const DashboardsPage: React.FC = () => {
  const { groupId } = useParams();
  const { groups, deleteDashboard, createDashboard, updateDashboard } = useData();
  const group = groups.find(g => g.id === groupId);
  const confirm = useConfirm();
  const [query, setQuery] = useState('');
  const [dateOrder, setDateOrder] = useState<'asc' | 'desc'>('desc');
  const [createOpen, setCreateOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);

  const dashboards = useMemo(() => {
    if (!group) return [];
    let list = [...group.dashboards];
    if (query.trim()) {
      const needle = query.toLowerCase();
      list = list.filter(d => d.author.toLowerCase().includes(needle) || d.name.toLowerCase().includes(needle));
    }
    list.sort((a, b) => {
      const ta = new Date(a.updatedAt).getTime();
      const tb = new Date(b.updatedAt).getTime();
      return dateOrder === 'asc' ? ta - tb : tb - ta;
    });
    return list;
  }, [group, query, dateOrder]);

  if (!group) return <Layout><p className="text-sm">Grupo não encontrado.</p></Layout>;

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center gap-4 flex-wrap">
            <Link
              to="/grupos"
              aria-label="Voltar"
              title="Voltar"
              className="text-sm bg-brand-blue text-white px-2 sm:px-3 py-1 rounded hover:opacity-90 flex items-center gap-1"
            >
              <svg aria-hidden="true" viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M15 18l-6-6 6-6" />
              </svg>
              <span className="hidden sm:inline">Voltar</span>
            </Link>
            <h1 className="text-xl font-semibold text-brand-blue">Painéis - {group.name}</h1>
          </div>
          <div className="w-full flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
            <div className="relative w-full sm:max-w-[260px] md:max-w-sm self-start">
              <svg aria-hidden="true" className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-dark/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Filtrar por autor ou nome" className="w-full border rounded pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
            </div>
            <DateOrderDropdown value={dateOrder} onChange={setDateOrder} />
            <div className="flex w-full md:w-auto md:justify-end">
              <button
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center justify-center bg-brand-green text-brand-blue px-4 py-2 rounded text-sm font-medium hover:opacity-90 w-full md:w-auto h-[40px] md:h-[40px] whitespace-nowrap"
              >
                Novo painel
              </button>
            </div>
          </div>
        </div>
        <div className="space-y-4">
        {dashboards.map(d => (
          <div key={d.id} className="bg-white rounded shadow p-4 flex flex-col gap-2">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-1">
              <h3 className="font-semibold text-brand-blue break-words hyphens-auto wrap-anywhere max-w-full overflow-hidden">{d.name}</h3>
              <span className="text-xs text-gray-dark/70 md:text-right">Atualizado: {new Date(d.updatedAt).toLocaleString('pt-BR')}</span>
            </div>
            <p className="text-xs text-gray-dark/80">Autor: {d.author}</p>
            <p className="text-xs">URL oficial: <a className="text-brand-blue underline" href={d.officialUrl} target="_blank" rel="noreferrer">abrir</a></p>
            <p className="text-xs">URL padronizada: <code className="bg-gray-light px-1 py-0.5 rounded text-[11px] overflow-x-auto whitespace-nowrap block max-w-full">https://dashboards.acme.example/dashboards/{group ? group.name.toLowerCase().replace(/[^a-z0-9]+/g,'-') : 'grupo'}/{d.slug}</code></p>
            <div className="flex gap-2 mt-2">
              <button onClick={() => { setEditing(d.id); setEditOpen(true); }} className="bg-brand-blue text-white text-xs px-3 py-1 rounded">Editar</button>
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
      </div>
      <DashboardCreateModal
        open={createOpen}
        mode="create"
        groupName={group.name}
        onClose={() => setCreateOpen(false)}
        existingNames={dashboards.map(d => d.name)}
        onCreate={(data) => {
          if (!group) return;
          createDashboard(group.id, {
            groupId: group.id,
            name: data.name,
            officialUrl: data.officialUrl,
            customBackground: data.customBackground,
            author: data.author
          });
        }}
      />
      <DashboardCreateModal
        open={editOpen}
        mode="edit"
        groupName={group.name}
        existing={dashboards.find(d => d.id === editing) || null}
        onClose={() => { setEditOpen(false); setEditing(null); }}
        existingNames={dashboards.map(d => d.name)}
        onUpdate={(data) => {
          if (!group || !editing) return;
          updateDashboard(group.id, editing, {
            name: data.name,
            officialUrl: data.officialUrl,
            customBackground: data.customBackground
          });
        }}
      />
    </Layout>
  );
};
