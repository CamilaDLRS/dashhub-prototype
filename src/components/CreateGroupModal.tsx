import React, { useState, useEffect } from 'react';
import { useConfirm } from './ConfirmDialog';

interface CreateGroupModalProps {
  open: boolean;
  onClose: () => void;
  onCreate: (name: string) => void;
  existingNames: string[];
}

const MAX_LEN = 50;

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({ open, onClose, onCreate, existingNames }) => {
  const [name, setName] = useState('');
  const [attempted, setAttempted] = useState(false);
  const confirm = useConfirm();

  useEffect(() => {
    if (open) {
      setName('');
      setAttempted(false);
    }
  }, [open]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAttempted(true);
    const trimmed = name.trim();
    const duplicate = trimmed ? existingNames.some(n => n.toLowerCase() === trimmed.toLowerCase()) : false;
    if (!trimmed || duplicate || trimmed.length < 3) return;
    const ok = await confirm({
      title: 'Criar grupo',
      message: `Confirmar criação do grupo "${trimmed}"?`
    });
    if (!ok) return;
    onCreate(trimmed);
    onClose();
  };

  const trimmed = name.trim();
  const duplicate = trimmed ? existingNames.some(n => n.toLowerCase() === trimmed.toLowerCase()) : false;
  const errors: string[] = [];
  if (attempted && !trimmed) errors.push('Nome é obrigatório.');
  if (attempted && trimmed && trimmed.length < 3) errors.push('Mínimo de 3 caracteres.');
  if (attempted && trimmed && duplicate) errors.push('Nome já existe.');
  if (trimmed.length === MAX_LEN) errors.push('Máximo de 50 caracteres atingido.');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="create-group-title"
        className="relative bg-white rounded shadow-lg w-full max-w-md mx-4 p-6 animate-fade-in"
      >
        <h2 id="create-group-title" className="text-lg font-semibold text-brand-blue mb-4">Novo Grupo</h2>
        <label className="block text-sm font-medium mb-1" htmlFor="group-name">Nome do grupo</label>
        <input
          id="group-name"
          value={name}
          onChange={e => setName(e.target.value)}
          maxLength={MAX_LEN}
          autoFocus
          className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-green ${attempted && !name.trim() ? 'border-red-500 ring-red-500 focus:ring-red-500' : ''}`}
          placeholder="Ex: Cliente Gamma"
        />
        <div className="flex justify-between mt-1">
          <p className="text-[11px] text-gray-dark">{name.length}/{MAX_LEN}</p>
          {errors.length === 0 && trimmed.length > 0 && trimmed.length < 3 && (
            <p className="text-[11px] text-gray-dark">Mínimo 3 caracteres.</p>
          )}
        </div>
        {errors.length > 0 && (
          <ul className="mt-2 space-y-1" aria-live="assertive">
            {errors.map(err => (
              <li key={err} className="text-[11px] text-red-600">{err}</li>
            ))}
          </ul>
        )}
        <div className="flex gap-3 justify-end mt-6 text-sm">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded border hover:bg-gray-light">Cancelar</button>
          <button type="submit" disabled={!trimmed || trimmed.length < 3} className="px-4 py-2 rounded bg-brand-green text-brand-blue font-medium disabled:opacity-50">Salvar Grupo</button>
        </div>
      </form>
    </div>
  );
};
