import { useMemo, useState } from 'react';
import { ArrowUpRight, Search, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { filterTools } from '../lib/search';
import { useI18n } from '../i18n';
import type { CategoryId, ToolDefinition } from '../types/tool';

interface HomeViewProps {
  mode: 'home' | 'category' | 'favorites' | 'recent';
  selectedCategory?: CategoryId;
  favorites: string[];
  recent: string[];
  onSelectTool: (toolId: string) => void;
  onToggleFavorite: (toolId: string) => void;
  onSelectCategory: (cat?: CategoryId) => void;
  onClearRecent: () => void;
}

export function HomeView({
  mode,
  selectedCategory,
  favorites,
  recent,
  onSelectTool,
  onToggleFavorite,
  onSelectCategory,
  onClearRecent,
}: HomeViewProps) {
  const { t } = useI18n();
  const [searchText, setSearchText] = useState('');

  const filteredTools = useMemo(() => {
    let base = TOOLS;
    if (mode === 'category' && selectedCategory) {
      base = TOOLS.filter((tool) => tool.category === selectedCategory);
    } else if (mode === 'favorites') {
      base = favorites.map((id) => TOOLS.find((x) => x.id === id)).filter((x): x is ToolDefinition => Boolean(x));
    } else if (mode === 'recent') {
      base = recent.map((id) => TOOLS.find((x) => x.id === id)).filter((x): x is ToolDefinition => Boolean(x));
    }
    return filterTools(base, searchText);
  }, [mode, selectedCategory, favorites, recent, searchText]);

  const featuredTools = useMemo(() => TOOLS.filter((tool) => tool.featured), []);

  const renderCard = (tool: ToolDefinition) => {
    const Icon = tool.icon;
    const meta = t.tools[tool.id];
    const isFav = favorites.includes(tool.id);

    return (
      <article key={tool.id} data-cat={tool.category} className="jk-card jk-tool-card jk-press flex flex-col">
        <button type="button" onClick={() => onSelectTool(tool.id)} className="jk-tool-card-main">
          <span className="jk-tool-icon size-11"><Icon className="size-5" aria-hidden="true" /></span>
          <h3>{meta?.title ?? tool.id}</h3>
          <p>{meta?.summary}</p>
        </button>
        <button
          type="button"
          onClick={() => onToggleFavorite(tool.id)}
          aria-label={`${isFav ? t.common.removeFavorite : t.common.addFavorite}: ${meta?.title ?? tool.id}`}
          aria-pressed={isFav}
          className="jk-icon-btn absolute end-3 top-3"
        >
          <Star className={`size-4 ${isFav ? 'fill-[var(--yellow)] text-[var(--ink)]' : 'text-[var(--ink-3)]'}`} aria-hidden="true" />
        </button>
        <div className="jk-tool-card-footer">
          <span>{t.categories[tool.category].name}</span>
          <button
            type="button"
            onClick={() => onSelectTool(tool.id)}
            className="jk-icon-btn -me-2"
            aria-label={meta?.title ?? tool.id}
            title={meta?.title ?? tool.id}
          >
            <ArrowUpRight className="jk-directional size-4" aria-hidden="true" />
          </button>
        </div>
      </article>
    );
  };

  return (
    <div className="jk-page">
      {mode === 'home' && (
        <>
          <section className="jk-card jk-hero">
            <div className="jk-hero-layout">
              <div className="min-w-0">
                <h1>{t.home.heroTitle}</h1>
                <p className="jk-hero-description">{t.home.heroSubtitle}</p>
                <div className="jk-hero-meta">
                  <span><strong>{TOOLS.length}</strong>{t.home.statsTools}</span>
                  <span><strong>{CATEGORIES.length}</strong>{t.home.statsCategories}</span>
                </div>
              </div>
              <div className="jk-privacy">
                <ShieldCheck className="size-8" strokeWidth={1.6} aria-hidden="true" />
                <strong>{t.home.statsPrivacyValue}</strong>
                <span>{t.home.statsPrivacy} · {t.nav.localBadge}</span>
              </div>
            </div>
            <div className="jk-search-field mt-7">
              <Search className="size-5 text-[var(--ink-3)]" aria-hidden="true" />
              <input
                type="search"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={t.home.searchHint}
                aria-label={t.search.title}
              />
              {searchText && (
                <button type="button" onClick={() => setSearchText('')} className="min-h-11 shrink-0 px-2 text-xs font-semibold text-[var(--ink-3)]">
                  {t.common.clear}
                </button>
              )}
            </div>
          </section>
          <nav aria-label={t.nav.categories} className="flex flex-wrap gap-2">
            <button type="button" onClick={() => onSelectCategory(undefined)} className="jk-filter" aria-pressed="true">
              {t.home.allCategoryFilter} <span className="tabular-nums">{TOOLS.length}</span>
            </button>
            {CATEGORIES.map((cat) => (
              <button key={cat.id} type="button" onClick={() => onSelectCategory(cat.id)} className="jk-filter" aria-pressed="false">
                <span className="jk-cat-dot" style={{ background: cat.colorVar }} aria-hidden="true" />
                <span>{t.categories[cat.id].name}</span>
              </button>
            ))}
          </nav>
        </>
      )}

      {mode === 'category' && selectedCategory && (
        <section data-cat={selectedCategory} className="jk-card flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex min-w-0 items-start gap-4">
            <span className="jk-tool-icon size-12">
              {(() => {
                const Icon = CATEGORIES.find((c) => c.id === selectedCategory)!.icon;
                return <Icon className="size-6" aria-hidden="true" />;
              })()}
            </span>
            <div className="min-w-0">
              <h1 className="jk-page-heading">{t.categories[selectedCategory].name}</h1>
              <p className="mt-2 text-sm leading-relaxed text-[var(--ink-3)]">{t.categories[selectedCategory].description}</p>
            </div>
          </div>
          <span className="jk-badge shrink-0 self-start sm:self-center">{filteredTools.length} {t.home.toolCountSuffix}</span>
        </section>
      )}

      {(mode === 'favorites' || mode === 'recent') && (
        <section className="jk-card flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
          <div>
            <h1 className="jk-page-heading">{mode === 'favorites' ? t.home.favoritesTitle : t.home.recentTitle}</h1>
            <p className="mt-2 text-sm text-[var(--ink-3)]">{mode === 'favorites' ? favorites.length : recent.length} {t.home.toolCountSuffix}</p>
          </div>
          {mode === 'recent' && recent.length > 0 && (
            <button type="button" onClick={onClearRecent} className="jk-btn">
              <Trash2 className="size-4" aria-hidden="true" /><span>{t.home.clearRecent}</span>
            </button>
          )}
        </section>
      )}

      {mode === 'home' && !searchText && (
        <section>
          <div className="jk-section-heading"><h2>{t.home.featuredTitle}</h2><Star className="size-4 text-[var(--ink-3)]" aria-hidden="true" /></div>
          <div className="jk-tool-grid">{featuredTools.map(renderCard)}</div>
        </section>
      )}

      {mode === 'home' && !searchText ? (
        <div className="space-y-10">
          {CATEGORIES.map((cat) => {
            const catTools = TOOLS.filter((tool) => tool.category === cat.id);
            return (
              <section key={cat.id}>
                <div className="jk-section-heading">
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="jk-cat-dot mt-2.5" style={{ background: cat.colorVar }} aria-hidden="true" />
                    <div className="min-w-0">
                      <h2>{t.categories[cat.id].name}</h2>
                      <p>{t.categories[cat.id].description}</p>
                    </div>
                  </div>
                  <span className="jk-badge shrink-0 tabular-nums">{catTools.length} {t.home.toolCountSuffix}</span>
                </div>
                <div className="jk-tool-grid">{catTools.map(renderCard)}</div>
              </section>
            );
          })}
        </div>
      ) : filteredTools.length > 0 ? (
        <section key={`${mode}-${selectedCategory ?? ''}`} className="jk-tool-grid jk-page-enter">{filteredTools.map(renderCard)}</section>
      ) : (
        <section className="jk-card-flat px-6 py-14 text-center" role="status">
          <Search className="mx-auto mb-4 size-6 text-[var(--ink-3)]" aria-hidden="true" />
          <h2 className="text-base font-semibold">
            {mode === 'favorites' ? t.home.emptyFavorites : mode === 'recent' ? t.home.emptyRecent : t.home.emptySearchTitle}
          </h2>
          {mode !== 'favorites' && mode !== 'recent' && <p className="mt-2 text-sm text-[var(--ink-3)]">{t.home.emptySearchDesc}</p>}
        </section>
      )}

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line-soft)] pt-6 pb-2 text-xs leading-relaxed text-[var(--ink-3)]">
        <span className="max-w-2xl">{t.home.footerNote}</span>
        <a href="https://github.com/paipiange/jellykit-i18n" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-[var(--ink)] underline-offset-4 hover:underline">
          GitHub <ArrowUpRight className="jk-directional size-3.5" aria-hidden="true" />
        </a>
      </footer>
    </div>
  );
}
