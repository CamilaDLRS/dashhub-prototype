import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';
import { useConfirm } from '../components/ConfirmDialog';
import { CreateGroupModal } from '../components/CreateGroupModal';

export const GroupsPage: React.FC = () => {
  const { groups, createGroup, deleteGroup, updateGroup } = useData();
  const [search, setSearch] = useState('');
  // modal state for creating groups
  const [createOpen, setCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const confirm = useConfirm();
  const filtered = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = (name: string) => {
    createGroup(name);
  };

  const handleUpdate = async (id: string, name: string) => {
    if (!name.trim()) return setEditingId(null);
    const ok = await confirm({
      title: 'Renomear grupo',
      message: `Confirmar renomear para "${name.trim()}"?`
    });
    if (!ok) return; // keep editing
    updateGroup(id, name.trim());
    setEditingId(null);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-col gap-4 mb-6">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3 flex-wrap">
              <h1 className="text-xl font-semibold text-brand-blue break-words hyphens-auto">Grupos</h1>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-gray-light text-brand-blue border border-brand-blue/20">
                Total: {groups.length}
              </span>
              {search.trim() && (
                <span className="inline-flex items-center gap-1 bg-brand-green text-brand-blue text-xs font-semibold px-3 py-1 rounded-full shadow-sm">
                  Filtrados: {filtered.length}
                </span>
              )}
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
              <div className="relative flex-1 sm:flex-none min-w-[180px]">
                <svg aria-hidden="true" className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-dark/60" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8" />
                  <line x1="21" y1="21" x2="16.65" y2="16.65" />
                </svg>
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome..." className="w-full border rounded pl-8 pr-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
              </div>
              <button onClick={() => setCreateOpen(true)} className="bg-brand-green text-brand-blue px-4 py-2 rounded text-sm font-medium hover:opacity-90 whitespace-nowrap w-full sm:w-auto">Novo Grupo</button>
            </div>
          </div>
        </div>
        <div className="flex flex-col gap-4">
        {filtered.map(g => (
            <div key={g.id} className="bg-white rounded shadow p-4 flex flex-col gap-3">
            {editingId === g.id ? (
              <GroupEditInline
                id={g.id}
                initialName={g.name}
                allNames={groups.map(gr => gr.name)}
                onCancel={() => setEditingId(null)}
                onSave={(name) => handleUpdate(g.id, name)}
              />
            ) : (
              <>
                <h3 className="font-semibold text-brand-blue break-words hyphens-auto max-w-full overflow-hidden">{g.name}</h3>
                <p className="text-xs text-gray-dark/70">Painéis: {g.dashboards.length}</p>
                <div className="flex gap-2 mt-auto">
                  <Link to={`/grupos/${g.id}/painéis`} className="bg-brand-blue text-white text-xs px-3 py-1 rounded hover:opacity-90">Ver painéis</Link>
                  <button onClick={() => setEditingId(g.id)} className="bg-brand-green text-brand-blue text-xs px-3 py-1 rounded">Renomear</button>
                  <button onClick={async () => {
                    const ok = await confirm({
                      title: 'Excluir grupo',
                      message: `Tem certeza que deseja excluir o grupo "${g.name}"? Isso removerá ${g.dashboards.length} painel(is) associado(s) e não pode ser desfeito.`,
                      confirmText: 'Excluir',
                      variant: 'danger'
                    });
                    if (ok) deleteGroup(g.id);
                  }} className="bg-red-500 text-white text-xs px-3 py-1 rounded">Excluir</button>
                </div>
              </>
            )}
          </div>
        ))}
        </div>
        {filtered.length === 0 && <p className="text-sm text-gray-dark">Nenhum grupo encontrado.</p>}
        <CreateGroupModal open={createOpen} onClose={() => setCreateOpen(false)} onCreate={handleCreate} existingNames={groups.map(g => g.name)} />
      </div>
    </Layout>
  );
};

// Inline editing component separated for clarity
const GroupEditInline: React.FC<{ id: string; initialName: string; onCancel: () => void; onSave: (name: string) => void; allNames?: string[]; }> = ({ initialName, onCancel, onSave, allNames = [] }) => {
  const [value, setValue] = useState(initialName);
  const [attempted, setAttempted] = useState(false);
  return (
    <form
      onSubmit={e => {
        e.preventDefault();
        setAttempted(true);
        const trimmed = value.trim();
        const duplicate = allNames.some(n => n.toLowerCase() === trimmed.toLowerCase() && n.toLowerCase() !== initialName.toLowerCase());
        if (!trimmed || duplicate || trimmed.length < 3) return; // keep editing, show error
        onSave(trimmed);
      }}
      className="space-y-2"
    >
      <input
        value={value}
        onChange={e => setValue(e.target.value)}
        autoFocus
        maxLength={50}
        className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && (!value.trim() || value.trim().length < 3 || (value.trim() && allNames.some(n => n.toLowerCase() === value.trim().toLowerCase() && n.toLowerCase() !== initialName.toLowerCase()))) ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`}
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="bg-brand-green text-brand-blue text-xs px-3 py-1 rounded font-medium disabled:opacity-50"
          disabled={!value.trim() || value.trim() === initialName.trim() || value.trim().length > 50 || value.trim().length < 3}
        >Salvar</button>
        <button type="button" onClick={onCancel} className="text-xs text-gray-dark underline">Cancelar</button>
      </div>
      <div className="flex justify-between">
        <p className="text-[11px] text-gray-dark">{value.length}/50</p>
      </div>
      <ul className="space-y-1" aria-live="assertive">
        {attempted && !value.trim() && <li className="text-[11px] text-red-600">Nome é obrigatório.</li>}
        {attempted && value.trim().length > 0 && value.trim().length < 3 && <li className="text-[11px] text-red-600">Mínimo de 3 caracteres.</li>}
        {attempted && value.trim().length >= 3 && allNames.some(n => n.toLowerCase() === value.trim().toLowerCase() && n.toLowerCase() !== initialName.toLowerCase()) && (
          <li className="text-[11px] text-red-600">Nome já existe.</li>
        )}
        {value.trim().length === 50 && <li className="text-[11px] text-red-600">Máximo de 50 caracteres atingido.</li>}
      </ul>
    </form>
  );
};
