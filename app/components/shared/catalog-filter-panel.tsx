"use client";

import { useId, useState, type ReactNode } from "react";
import { ChevronDown, ListFilter, RotateCcw } from "lucide-react";

export function CatalogFilterPanel({ children, activeCount, onReset }: {
  children: ReactNode;
  activeCount: number;
  onReset: () => void;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="catalog-filter-disclosure">
      <div className="catalog-filter-trigger-row">
        <button type="button" className="catalog-filter-trigger" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          <ListFilter aria-hidden="true" /> Filtros
          {activeCount > 0 && <span className="catalog-filter-count">{activeCount}</span>}
          <ChevronDown aria-hidden="true" className={open ? "is-open" : ""} />
        </button>
        {activeCount > 0 && <button type="button" className="catalog-filter-clear" onClick={onReset}><RotateCcw aria-hidden="true" /> Limpar filtros</button>}
      </div>
      <div id={id} className="catalog-filter-panel" hidden={!open}>{children}</div>
    </div>
  );
}
