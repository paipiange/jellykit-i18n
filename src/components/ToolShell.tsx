import { Suspense } from 'react';
import { ArrowLeft, Star } from 'lucide-react';
import { CATEGORIES } from '../tools/registry';
import { useI18n } from '../i18n';
import type { ToolDefinition } from '../types/tool';

interface ToolShellProps {
  tool: ToolDefinition;
  isFavorite: boolean;
  onToggleFavorite: () => void;
  onBackHome: () => void;
}

export function ToolShell({ tool, isFavorite, onToggleFavorite, onBackHome }: ToolShellProps) {
  const { t } = useI18n();
  const Icon = tool.icon;
  const cat = CATEGORIES.find((c) => c.id === tool.category);
  const meta = t.tools[tool.id];
  const ToolComponent = tool.component;

  return (
    <div data-cat={tool.category} className="jk-page jk-tool-page">
      <div className="jk-card p-6 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex min-w-0 flex-1 items-start gap-4">
            <span className="jk-tool-icon size-12" style={{ background: cat?.colorVar ?? 'var(--yellow)' }}>
              <Icon className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="jk-badge">{t.categories[tool.category].name}</span>
                <span className="text-xs text-[var(--ink-3)]">{t.nav.localBadge}</span>
              </div>
              <h1 className="jk-page-heading mt-3">{meta?.title ?? tool.id}</h1>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-3)]">{meta?.description}</p>
            </div>
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-2 border-t border-[var(--line-soft)] pt-5">
            <button type="button" onClick={onToggleFavorite} className="jk-btn" aria-pressed={isFavorite}>
              <Star
                className={`size-4 ${isFavorite ? 'fill-[var(--yellow)] text-[var(--ink)]' : ''}`}
              />
              <span>{isFavorite ? t.common.removeFavorite : t.common.addFavorite}</span>
            </button>
            <button type="button" onClick={onBackHome} className="jk-btn">
              <ArrowLeft className="jk-directional size-4" aria-hidden="true" />
              <span>{t.common.backHome}</span>
            </button>
          </div>
        </div>
      </div>

      <div className="jk-card jk-tool-body">
        <Suspense
          fallback={
            <div className="py-12 text-center font-mono text-sm text-[var(--ink-3)]">
              {t.common.loadingTool}
            </div>
          }
        >
          <ToolComponent />
        </Suspense>
      </div>
    </div>
  );
}
