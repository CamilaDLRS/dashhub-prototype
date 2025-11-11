import React, { createContext, useCallback, useContext, useState } from 'react';

interface ConfirmOptions {
  title?: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'default' | 'danger';
}

interface InternalState extends Required<Omit<ConfirmOptions, 'title'>> {
  title: string;
  open: boolean;
  resolve?: (value: boolean) => void;
}

const defaultState: InternalState = {
  title: '',
  message: '',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  variant: 'default',
  open: false
};

interface ConfirmContextType {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
}

const ConfirmContext = createContext<ConfirmContextType | undefined>(undefined);

export const ConfirmProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<InternalState>(defaultState);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>(resolve => {
      setState({
        open: true,
        title: options.title || 'Confirmar ação',
        message: options.message,
        confirmText: options.confirmText || 'Confirmar',
        cancelText: options.cancelText || 'Cancelar',
        variant: options.variant || 'default',
        resolve
      });
    });
  }, []);

  const handleClose = (result: boolean) => {
    if (state.resolve) state.resolve(result);
    setState(prev => ({ ...prev, open: false, resolve: undefined }));
  };

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {state.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={() => handleClose(false)} />
          <div className="relative bg-white rounded shadow-lg w-full max-w-sm mx-4 p-6 animate-fade-in">
            <h2 className="text-lg font-semibold text-brand-blue mb-3">{state.title}</h2>
            <p className="text-sm text-gray-dark mb-6 whitespace-pre-line break-words break-all hyphens-auto max-h-60 overflow-auto">{state.message}</p>
            <div className="flex justify-end gap-3 text-sm">
              <button onClick={() => handleClose(false)} className="px-4 py-2 rounded border hover:bg-gray-light">{state.cancelText}</button>
              <button
                onClick={() => handleClose(true)}
                className={
                  `px-4 py-2 rounded font-medium hover:opacity-90 ` +
                  (state.variant === 'danger'
                    ? 'bg-red-500 text-white'
                    : 'bg-brand-green text-brand-blue')
                }
              >{state.confirmText}</button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
};

export const useConfirm = () => {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx.confirm;
};
