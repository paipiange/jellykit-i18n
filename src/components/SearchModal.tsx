import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { filterTools } from '../lib/search';
import { useI18n } from '../i18n';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectTool: (toolId: string) => void;
}

export function SearchModal({ open, onClose, onSelectTool }: SearchModalProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeOptionRef = useRef<HTMLButtonElement>(null);
  const listboxId = useId();

  const results = useMemo(() => filterTools(TOOLS, query).slice(0, 14), [query]);
  const activeTool = results[activeIndex];

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!open || !dialog) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    setQuery('');
    setActiveIndex(0);
    dialog.showModal();
    inputRef.current?.focus({ preventScroll: true });

    return () => {
      dialog.close();
      if (trigger?.isConnected && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  useEffect(() => {
    if (open) activeOptionRef.current?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [open, activeIndex, query]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-label={t.search.title}
      className="jk-modal max-h-[80dvh] text-[var(--ink)]"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target !== e.currentTarget) return;
        const rect = e.currentTarget.getBoundingClientRect();
        if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
          onClose();
        }
      }}
    >
      <div className="flex shrink-0 items-center gap-2 p-4">
        <div className="jk-search-field min-w-0 flex-1">
          <Search aria-hidden="true" className="size-4 shrink-0 text-[var(--ink-3)]" />
          <input
            ref={inputRef}
            type="text"
            role="combobox"
            aria-label={t.search.title}
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={listboxId}
            aria-activedescendant={activeTool ? `${listboxId}-${activeTool.id}` : undefined}
            autoComplete="off"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            onKeyDown={(e) => {
              if (e.nativeEvent.isComposing) return;
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (results.length === 0 ? 0 : (i + 1) % results.length));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => (results.length === 0 ? 0 : (i - 1 + results.length) % results.length));
              } else if (e.key === 'Enter' && activeTool) {
                e.preventDefault();
                onSelectTool(activeTool.id);
                onClose();
              }
            }}
            placeholder={t.search.placeholder}
            className="min-w-0 flex-1 bg-transparent font-medium text-[var(--ink)] outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              aria-label={t.common.clear}
              title={t.common.clear}
              className="jk-icon-btn"
              onClick={() => {
                setQuery('');
                setActiveIndex(0);
                inputRef.current?.focus({ preventScroll: true });
              }}
            >
              <X aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label={t.search.closeHint}
          title={t.search.closeHint}
          className="jk-icon-btn"
        >
          <X aria-hidden="true" className="size-5" />
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2">
        <div id={listboxId} role="listbox" aria-label={t.search.title} className="space-y-1">
          {results.map((tool, idx) => {
            const Icon = tool.icon;
            const cat = CATEGORIES.find((c) => c.id === tool.category);
            const meta = t.tools[tool.id];
            const active = idx === activeIndex;
            return (
              <button
                key={tool.id}
                ref={active ? activeOptionRef : undefined}
                id={`${listboxId}-${tool.id}`}
                type="button"
                role="option"
                tabIndex={-1}
                aria-selected={active}
                data-active={active}
                onMouseEnter={() => setActiveIndex(idx)}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  onSelectTool(tool.id);
                  onClose();
                }}
                className="jk-search-result text-start text-[var(--ink)]"
              >
                <span
                  aria-hidden="true"
                  className="jk-tool-icon size-10"
                  style={{ background: cat?.colorVar ?? 'var(--yellow)' }}
                >
                  <Icon className="size-5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-bold break-words">{meta?.title ?? tool.id}</span>
                  <span className="block text-xs break-words text-[var(--ink-3)]">{meta?.summary}</span>
                </span>
                <span className="jk-badge shrink-0">{t.categories[tool.category].name}</span>
              </button>
            );
          })}
        </div>
        {results.length === 0 && (
          <p role="status" className="px-4 py-10 text-center text-sm text-[var(--ink-3)]">
            {t.search.noResults}
          </p>
        )}
      </div>

      <div className="jk-dialog-footer shrink-0 font-mono">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1 text-start">
          <span>{t.search.navigateHint}</span>
          <span>{t.search.openHint}</span>
          <span>{t.search.closeHint}</span>
        </div>
        <span className="ms-auto shrink-0 tabular-nums">{results.length}</span>
      </div>
    </dialog>
  );
}
