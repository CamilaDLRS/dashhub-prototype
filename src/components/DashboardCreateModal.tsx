import React, { useEffect, useState } from 'react';
import { useConfirm } from './ConfirmDialog';
import { useAuth } from '../state/AuthContext';
import { Dashboard } from '../state/DataContext';

interface DashboardModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  onClose: () => void;
  onCreate?: (data: { name: string; officialUrl: string; customBackground: boolean; author: string }) => void;
  onUpdate?: (data: { name: string; officialUrl: string; customBackground: boolean }) => void;
  existingNames: string[];
  existing?: Dashboard | null;
  groupName?: string; // for full URL preview
}

const MAX_LEN = 50;

function isValidUrl(url: string): boolean {
  try {
    // rudimentary validation
    const u = new URL(url);
    return !!u.protocol && !!u.host;
  } catch {
    return false;
  }
}

export const DashboardCreateModal: React.FC<DashboardModalProps> = ({ open, mode, onClose, onCreate, onUpdate, existingNames, existing, groupName }) => {
  const { user } = useAuth();
  const confirm = useConfirm();
  const [name, setName] = useState(existing?.name || '');
  const [officialUrl, setOfficialUrl] = useState(existing?.officialUrl || '');
  const [customBackground, setCustomBackground] = useState(existing?.customBackground || false);
  const [attempted, setAttempted] = useState(false);

  useEffect(() => {
    if (open) {
      if (mode === 'create') {
        setName('');
        setOfficialUrl('');
        setCustomBackground(false);
      } else if (mode === 'edit' && existing) {
        setName(existing.name);
        setOfficialUrl(existing.officialUrl);
        setCustomBackground(existing.customBackground);
      }
      setAttempted(false);
    }
  }, [open, mode, existing]);

  if (!open) return null;

  const trimmedName = name.trim();
  const trimmedUrl = officialUrl.trim();
  const duplicate = trimmedName && existingNames.some(n => n.toLowerCase() === trimmedName.toLowerCase() && (mode === 'create' || (mode === 'edit' && existing && n.toLowerCase() !== existing.name.toLowerCase())));
  const urlValid = trimmedUrl ? isValidUrl(trimmedUrl) : false;

  const errors: { field: 'name' | 'officialUrl'; message: string }[] = [];
  if (attempted) {
    if (!trimmedName) errors.push({ field: 'name', message: 'Nome é obrigatório.' });
    if (trimmedName && trimmedName.length < 3) errors.push({ field: 'name', message: 'Mínimo de 3 caracteres.' });
    if (trimmedName && trimmedName.length === MAX_LEN) errors.push({ field: 'name', message: 'Máximo de 50 caracteres atingido.' });
    if (trimmedName && duplicate) errors.push({ field: 'name', message: 'Nome já existe.' });
    if (!trimmedUrl) errors.push({ field: 'officialUrl', message: 'URL é obrigatória.' });
    if (trimmedUrl && !urlValid) errors.push({ field: 'officialUrl', message: 'URL inválida.' });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    if (
      !trimmedName || trimmedName.length < 3 || duplicate ||
      !trimmedUrl || !urlValid
    ) return;
    if (mode === 'create') {
      const ok = await confirm({
        title: 'Criar painel',
        message: `Confirmar criação do painel "${trimmedName}"?`
      });
      if (!ok) return;
      onCreate && onCreate({
        name: trimmedName,
        officialUrl: trimmedUrl,
        customBackground,
        author: user || 'desconhecido'
      });
      onClose();
    } else {
      const ok = await confirm({
        title: 'Salvar alterações',
        message: `Confirmar salvar alterações no painel "${existing?.name}"?`
      });
      if (!ok) return;
      onUpdate && onUpdate({
        name: trimmedName,
        officialUrl: trimmedUrl,
        customBackground
      });
      onClose();
    }
  };

  const groupSlug = (groupName || '').toLowerCase().trim().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const dashSlug = trimmedName.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form onSubmit={handleSubmit} className="relative bg-white rounded shadow-lg w-full max-w-md mx-4 p-6 animate-fade-in max-h-[90vh] overflow-y-auto">
  <h2 className="text-lg font-semibold text-brand-blue mb-4">{mode === 'create' ? 'Novo Painel' : 'Editar Painel'}</h2>
        <div className="mb-4">
          <label htmlFor="dash-name" className="block text-sm font-medium mb-1">Nome do painel</label>
          <input
            id="dash-name"
            value={name}
            onChange={e => setName(e.target.value)}
            maxLength={MAX_LEN}
            autoFocus
            className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && errors.some(er => er.field === 'name') ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`}
            placeholder="Ex: Vendas Mensal"
          />
          <div className="flex justify-between mt-1">
            <p className="text-[11px] text-gray-dark">{name.length}/{MAX_LEN}</p>
            {attempted && trimmedName && trimmedName.length < 3 && <p className="text-[11px] text-gray-dark">Mínimo 3.</p>}
          </div>
          <ul className="mt-1 space-y-1" aria-live="assertive">
            {errors.filter(e => e.field === 'name').map(e => <li key={e.message} className="text-[11px] text-red-600">{e.message}</li>)}
          </ul>
        </div>
        <div className="mb-4">
          <label htmlFor="dash-url" className="block text-sm font-medium mb-1">URL oficial</label>
          <input
            id="dash-url"
            value={officialUrl}
            onChange={e => setOfficialUrl(e.target.value)}
            className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && errors.some(er => er.field === 'officialUrl') ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`}
            placeholder="https://powerbi.example.com/..."
          />
          <ul className="mt-1 space-y-1" aria-live="assertive">
            {errors.filter(e => e.field === 'officialUrl').map(e => <li key={e.message} className="text-[11px] text-red-600">{e.message}</li>)}
          </ul>
        </div>
        <div className="flex items-center gap-2 mb-4">
          <input id="dash-bg" type="checkbox" checked={customBackground} onChange={e => setCustomBackground(e.target.checked)} />
          <label htmlFor="dash-bg" className="text-sm">Fundo customizado?</label>
        </div>
        <div className="text-xs bg-gray-light p-3 rounded mb-4 max-w-full overflow-x-auto">
          <div className="min-w-[420px] space-y-2">
            <div>
              <p className="font-medium mb-1">Pré-visualização slug:</p>
              <code className="block text-[11px] whitespace-nowrap">{dashSlug || 'painel'}</code>
            </div>
            {groupName && (
              <div>
                <p className="font-medium mb-1">Pré-visualização URL padronizada:</p>
                <code className="block text-[11px] whitespace-nowrap">https://dashboards.acme.example/dashboards/{groupSlug || 'grupo'}/{dashSlug || 'painel'}</code>
              </div>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-3 text-sm">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded border hover:bg-gray-light">Cancelar</button>
          <button type="submit" disabled={!trimmedName || trimmedName.length < 3 || !trimmedUrl} className="px-4 py-2 rounded bg-brand-green text-brand-blue font-medium disabled:opacity-50">{mode === 'create' ? 'Salvar Painel' : 'Salvar Alterações'}</button>
        </div>
      </form>
    </div>
  );
};
