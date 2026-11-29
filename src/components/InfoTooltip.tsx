import React, { useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface InfoTooltipProps {
  text: string;
}

export const InfoTooltip: React.FC<InfoTooltipProps> = ({ text }) => {
  const [open, setOpen] = useState(false);

  return (
    <span
      className="relative inline-flex items-center align-middle ml-1"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); setOpen(o => !o); }}
        className="text-slate-400 hover:text-sky-600 dark:hover:text-sky-400 transition focus:outline-none"
        aria-label="More info"
      >
        <HelpCircle size={12} />
      </button>
      {open && (
        <span className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1.5 z-50 w-52 p-2 rounded-lg bg-slate-900 dark:bg-slate-800 text-white text-[11px] leading-snug font-normal shadow-lg pointer-events-none">
          {text}
        </span>
      )}
    </span>
  );
};
