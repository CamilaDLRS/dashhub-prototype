import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { useData } from '../state/DataContext';
import { useAuth } from '../state/AuthContext';
import { useConfirm } from '../components/ConfirmDialog';

export const DashboardFormPage: React.FC<{ mode: 'create' | 'edit' }> = ({ mode }) => {
  const { groupId, dashboardId } = useParams();
  const navigate = useNavigate();
  const { groups, createDashboard, updateDashboard } = useData();
  const { user } = useAuth();
  const group = groups.find(g => g.id === groupId);
  const existing = group?.dashboards.find(d => d.id === dashboardId);
  const confirm = useConfirm();

  const [name, setName] = useState(existing?.name || '');
  const [officialUrl, setOfficialUrl] = useState(existing?.officialUrl || '');
  const [attempted, setAttempted] = useState(false);
  const [customBackground, setCustomBackground] = useState(existing?.customBackground || false);
  const [errors, setErrors] = useState<string[]>([]);

  useEffect(() => {
    if (mode === 'edit' && !existing) {
      // invalid edit
      navigate(`/grupos/${groupId}/painéis`);
    }
  }, [existing, mode, navigate, groupId]);

  if (!group) return <Layout><p className="text-sm">Grupo não encontrado.</p></Layout>;

  const validate = () => {
    const list: string[] = [];
    const trimmedName = name.trim();
    const trimmedUrl = officialUrl.trim();
    if (!trimmedName) list.push('Nome é obrigatório.');
    if (trimmedName && trimmedName.length < 3) list.push('Nome mínimo 3 caracteres.');
    if (trimmedName && trimmedName.length > 50) list.push('Nome máximo 50 caracteres.');
    if (!trimmedUrl) list.push('URL é obrigatória.');
    try {
      if (trimmedUrl) new URL(trimmedUrl); else {/* ignore */}
    } catch { list.push('URL inválida.'); }
    return list;
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    const list = validate();
    setErrors(list);
    if (list.length) return;
    const ok = await confirm({
      title: mode === 'create' ? 'Criar painel' : 'Salvar alterações',
      message: mode === 'create' ? `Confirmar criação do painel "${name.trim()}"?` : `Confirmar salvar alterações no painel "${existing?.name}"?`
    });
    if (!ok) return;
    if (mode === 'create') {
      createDashboard(group.id, {
        groupId: group.id,
        name: name.trim(),
        officialUrl: officialUrl.trim(),
        customBackground,
        author: user || 'desconhecido'
      });
    } else if (existing) {
      updateDashboard(group.id, existing.id, {
        name: name.trim(),
        officialUrl: officialUrl.trim(),
        customBackground
      });
    }
    navigate(`/grupos/${group.id}/painéis`);
  };

  return (
    <Layout>
      <h1 className="text-xl font-semibold text-brand-blue mb-6">{mode === 'create' ? 'Novo Painel' : 'Editar Painel'}</h1>
      <form onSubmit={handleSubmit} className="bg-white shadow rounded p-6 max-w-xl space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="name">Nome do painel</label>
          <input id="name" value={name} onChange={e => setName(e.target.value)} maxLength={50} className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && errors.some(e => e.toLowerCase().includes('nome')) ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`} />
          <div className="flex justify-between mt-1">
            <p className="text-[11px] text-gray-dark">{name.length}/50</p>
            {attempted && name.trim() && name.trim().length < 3 && <p className="text-[11px] text-gray-dark">Mínimo 3.</p>}
          </div>
          <ul className="mt-1 space-y-1" aria-live="assertive">
            {attempted && errors.filter(e => e.toLowerCase().includes('nome')).map(e => <li key={e} className="text-[11px] text-red-600">{e}</li>)}
          </ul>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1" htmlFor="url">URL oficial (Power BI, etc.)</label>
          <input id="url" value={officialUrl} onChange={e => setOfficialUrl(e.target.value)} className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && errors.filter(e => e.toLowerCase().includes('url')).length ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`} />
          <ul className="mt-1 space-y-1" aria-live="assertive">
            {attempted && errors.filter(e => e.toLowerCase().includes('url')).map(e => <li key={e} className="text-[11px] text-red-600">{e}</li>)}
          </ul>
        </div>
        <div className="flex items-center gap-2">
          <input id="bg" type="checkbox" checked={customBackground} onChange={e => setCustomBackground(e.target.checked)} />
          <label htmlFor="bg" className="text-sm">Fundo customizado?</label>
        </div>
        <div className="text-xs bg-gray-light p-3 rounded">
          <p className="font-medium mb-1">Pré-visualização URL padronizada:</p>
          <code className="block text-[11px]">https://dashboards.acme.example/dashboards/{group.name.toLowerCase().replace(/[^a-z0-9]+/g,'-')}/{name.toLowerCase().trim().replace(/[^a-z0-9]+/g,'-') || 'painel'}</code>
        </div>
        <div className="flex gap-3 pt-2">
          <button type="submit" className="bg-brand-green text-brand-blue px-4 py-2 rounded font-medium">{mode === 'create' ? 'Salvar Painel' : 'Salvar Alterações'}</button>
          <button type="button" onClick={() => navigate(-1)} className="px-4 py-2 rounded border">Cancelar</button>
        </div>
      </form>
    </Layout>
  );
};
