import React, { useEffect, useRef, useState } from 'react';

interface DateOrderDropdownProps {
  value: 'asc' | 'desc';
  onChange: (val: 'asc' | 'desc') => void;
}

// Custom lightweight dropdown for choosing dashboard order by updated date.
// Accessible pattern: a button that opens a list of options; closes on outside click or Escape.
export const DateOrderDropdown: React.FC<DateOrderDropdownProps> = ({ value, onChange }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) setOpen(false);
    }
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', handle);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handle);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const options: { val: 'asc' | 'desc'; label: string; description: string }[] = [
    { val: 'desc', label: 'Recentes primeiro', description: 'Ordena do mais recente para o mais antigo.' },
    { val: 'asc', label: 'Antigos primeiro', description: 'Ordena do mais antigo para o mais recente.' }
  ];

  const active = options.find(o => o.val === value) || options[0];

  return (
    <div ref={ref} className="relative w-full md:w-auto md:min-w-[210px] text-sm">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(o => !o)}
        className="w-full bg-white border rounded px-3 py-2 flex items-center justify-between hover:bg-gray-light focus:outline-none focus:ring-2 focus:ring-brand-green"
      >
        <span>{active.label}</span>
        <svg aria-hidden="true" className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <ul
          role="listbox"
          tabIndex={-1}
          className="absolute z-20 mt-1 w-full bg-white border rounded shadow-sm overflow-hidden divide-y"
        >
          {options.map(o => (
            <li
              key={o.val}
              role="option"
              aria-selected={o.val === value}
              onClick={() => { onChange(o.val); setOpen(false); }}
              className={`px-3 py-2 cursor-pointer flex flex-col gap-0.5 hover:bg-brand-green/10 ${o.val === value ? 'bg-brand-green/20 font-medium' : ''}`}
            >
              <span>{o.label}</span>
              <span className="text-[11px] text-gray-dark/70 leading-tight">{o.description}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
