import React, { useState } from 'react';
import { Layout } from '../components/Layout';
import { useData } from '../state/DataContext';
import { Link } from 'react-router-dom';

export const GroupsPage: React.FC = () => {
  const { groups, createGroup, deleteGroup, updateGroup } = useData();
  const [search, setSearch] = useState('');
  const [newName, setNewName] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const filtered = groups.filter(g => g.name.toLowerCase().includes(search.toLowerCase()));

  const handleCreate = () => {
    if (!newName.trim()) return;
    createGroup(newName.trim());
    setNewName('');
  };

  const handleUpdate = (id: string, name: string) => {
    updateGroup(id, name);
    setEditingId(null);
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-xl font-semibold text-brand-blue">Grupos</h1>
        <div className="flex gap-2">
          <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Buscar por nome..." className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
        </div>
      </div>
      <div className="bg-white rounded shadow p-4 mb-6">
        <h2 className="font-medium mb-3 text-brand-blue">Criar novo grupo</h2>
        <div className="flex gap-2">
          <input value={newName} onChange={e => setNewName(e.target.value)} placeholder="Nome do grupo" className="flex-1 border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
          <button onClick={handleCreate} className="bg-brand-green text-brand-blue px-4 py-2 rounded text-sm font-medium hover:opacity-90">Adicionar</button>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(g => (
          <div key={g.id} className="bg-white rounded shadow p-4 flex flex-col gap-3">
            {editingId === g.id ? (
              <div className="space-y-2">
                <input defaultValue={g.name} onBlur={e => handleUpdate(g.id, e.target.value)} autoFocus className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green" />
                <button onClick={() => setEditingId(null)} className="text-xs text-gray-dark underline">Cancelar edição</button>
              </div>
            ) : (
              <>
                <h3 className="font-semibold text-brand-blue">{g.name}</h3>
                <p className="text-xs text-gray-dark/70">Painéis: {g.dashboards.length}</p>
                <div className="flex gap-2 mt-auto">
                  <Link to={`/grupos/${g.id}/painéis`} className="bg-brand-blue text-white text-xs px-3 py-1 rounded hover:opacity-90">Ver painéis</Link>
                  <button onClick={() => setEditingId(g.id)} className="bg-brand-green text-brand-blue text-xs px-3 py-1 rounded">Renomear</button>
                  <button onClick={() => deleteGroup(g.id)} className="bg-red-500 text-white text-xs px-3 py-1 rounded">Excluir</button>
                </div>
              </>
            )}
          </div>
        ))}
      </div>
      {filtered.length === 0 && <p className="text-sm text-gray-dark">Nenhum grupo encontrado.</p>}
    </Layout>
  );
};
