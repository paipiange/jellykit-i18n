import { useEffect, useRef, useState } from 'react';
import {
  Clock,
  Home,
  PanelLeftClose,
  PanelLeftOpen,
  Star,
  X,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { CATEGORIES, TOOLS } from '../tools/registry';
import { useI18n } from '../i18n';
import type { CategoryId } from '../types/tool';

export type ActiveRoute =
  | { type: 'home' }
  | { type: 'category'; category: CategoryId }
  | { type: 'favorites' }
  | { type: 'recent' }
  | { type: 'tool'; toolId: string };

interface SidebarProps {
  route: ActiveRoute;
  onNavigate: (next: ActiveRoute) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  favoritesCount: number;
  recentCount: number;
}

export function Sidebar({
  route,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  favoritesCount,
  recentCount,
}: SidebarProps) {
  const { t } = useI18n();
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const desktopHomeRef = useRef<HTMLButtonElement>(null);
  const drawerOpen = mobileOpen && !isDesktop;

  useEffect(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    const syncViewport = () => setIsDesktop(media.matches);
    syncViewport();
    media.addEventListener('change', syncViewport);
    return () => media.removeEventListener('change', syncViewport);
  }, []);

  useEffect(() => {
    if (isDesktop && mobileOpen) onCloseMobile();
  }, [isDesktop, mobileOpen, onCloseMobile]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!drawerOpen || !dialog) return;
    const trigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();

    return () => {
      dialog.close();
      if (trigger?.isConnected && trigger.getClientRects().length > 0) {
        trigger.focus({ preventScroll: true });
      } else if (window.matchMedia('(min-width: 1024px)').matches) {
        desktopHomeRef.current?.focus({ preventScroll: true });
      }
    };
  }, [drawerOpen]);

  const categoryCounts = CATEGORIES.reduce<Record<CategoryId, number>>((acc, c) => {
    acc[c.id] = TOOLS.filter((tool) => tool.category === c.id).length;
    return acc;
  }, {} as Record<CategoryId, number>);

  const activeCategory =
    route.type === 'category'
      ? route.category
      : route.type === 'tool'
        ? TOOLS.find((x) => x.id === route.toolId)?.category
        : undefined;

  const renderBody = (isMobile: boolean) => {
    const compact = collapsed && !isMobile;
    const navItemClass = `jk-nav-item text-start ${compact ? 'justify-center' : ''}`;

    return (
      <div className="flex h-full min-h-0 flex-col">
        <div
          className={`flex shrink-0 items-center border-b border-[var(--line-soft)] ${
            compact ? 'flex-col gap-1 px-2.5 py-3' : 'min-h-[var(--header-height)] gap-2 px-3.5 py-2'
          }`}
        >
          <button
            ref={isMobile ? undefined : desktopHomeRef}
            type="button"
            aria-label={t.nav.home}
            onClick={() => {
              onNavigate({ type: 'home' });
              if (isMobile) onCloseMobile();
            }}
            className={compact ? 'jk-icon-btn' : 'flex min-h-11 min-w-0 items-center gap-2.5 text-start text-[var(--ink)]'}
          >
            <BrandMark size={28} />
            {!compact && (
              <span className="text-[17px] leading-tight font-black tracking-[-0.04em] uppercase">
                Jellykit
              </span>
            )}
          </button>

          <div className={compact ? 'shrink-0' : 'ms-auto shrink-0'}>
            {isMobile ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label={t.nav.closeMenu}
                title={t.nav.closeMenu}
                className="jk-icon-btn"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
                title={collapsed ? t.nav.expandSidebar : t.nav.collapseSidebar}
                aria-expanded={!collapsed}
                className="jk-icon-btn"
              >
                {collapsed ? (
                  <PanelLeftOpen aria-hidden="true" className="jk-directional size-5" />
                ) : (
                  <PanelLeftClose aria-hidden="true" className="jk-directional size-5" />
                )}
              </button>
            )}
          </div>
        </div>

        <nav aria-label={t.nav.allTools} className="min-h-0 flex-1 space-y-5 overflow-y-auto overscroll-contain px-2.5 py-3.5">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => {
                onNavigate({ type: 'home' });
                if (isMobile) onCloseMobile();
              }}
              className={navItemClass}
              data-active={route.type === 'home'}
              aria-current={route.type === 'home' ? 'page' : undefined}
              aria-label={compact ? t.nav.home : undefined}
              title={t.nav.home}
            >
              <Home aria-hidden="true" className="size-4 shrink-0" />
              {!compact && (
                <>
                  <span className="min-w-0 break-words">{t.nav.home}</span>
                  <span className="ms-auto shrink-0 font-mono text-[11px] text-[var(--ink-3)] tabular-nums">{TOOLS.length}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate({ type: 'favorites' });
                if (isMobile) onCloseMobile();
              }}
              className={navItemClass}
              data-active={route.type === 'favorites'}
              aria-current={route.type === 'favorites' ? 'page' : undefined}
              aria-label={compact ? t.nav.favorites : undefined}
              title={t.nav.favorites}
            >
              <Star aria-hidden="true" className="size-4 shrink-0" />
              {!compact && (
                <>
                  <span className="min-w-0 break-words">{t.nav.favorites}</span>
                  {favoritesCount > 0 && (
                    <span className="ms-auto shrink-0 font-mono text-[11px] text-[var(--ink-3)] tabular-nums">{favoritesCount}</span>
                  )}
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onNavigate({ type: 'recent' });
                if (isMobile) onCloseMobile();
              }}
              className={navItemClass}
              data-active={route.type === 'recent'}
              aria-current={route.type === 'recent' ? 'page' : undefined}
              aria-label={compact ? t.nav.recent : undefined}
              title={t.nav.recent}
            >
              <Clock aria-hidden="true" className="size-4 shrink-0" />
              {!compact && (
                <>
                  <span className="min-w-0 break-words">{t.nav.recent}</span>
                  {recentCount > 0 && (
                    <span className="ms-auto shrink-0 font-mono text-[11px] text-[var(--ink-3)] tabular-nums">{recentCount}</span>
                  )}
                </>
              )}
            </button>
          </div>

          <div>
            {!compact && (
              <div className="jk-label mb-2 px-3">{t.nav.categories}</div>
            )}
            <div className="space-y-1">
              {CATEGORIES.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      onNavigate({ type: 'category', category: cat.id });
                      if (isMobile) onCloseMobile();
                    }}
                    className={navItemClass}
                    data-active={isActive}
                    aria-current={isActive ? (route.type === 'tool' ? 'location' : 'page') : undefined}
                    aria-label={compact ? t.categories[cat.id].name : undefined}
                    title={t.categories[cat.id].name}
                  >
                    <span
                      aria-hidden="true"
                      className="jk-cat-dot"
                      style={{ background: cat.colorVar }}
                    />
                    {!compact && (
                      <>
                        <span className="min-w-0 break-words">{t.categories[cat.id].name}</span>
                        <span className="ms-auto shrink-0 font-mono text-[11px] text-[var(--ink-3)] tabular-nums">
                          {categoryCounts[cat.id]}
                        </span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </nav>

        {!compact && (
          <div className="shrink-0 border-t border-[var(--line-soft)] px-3.5 py-3">
            <div className="flex items-center gap-2 font-mono text-[11px] font-bold text-[var(--ink-2)]">
              <span aria-hidden="true" className="inline-block size-2 shrink-0 rounded-full bg-[var(--success)]" />
              <span className="min-w-0 break-words">{t.nav.localBadge}</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`jk-sidebar relative z-10 hidden h-full shrink-0 flex-col text-[var(--ink)] transition-[width] duration-200 lg:flex ${
          collapsed ? 'w-20' : 'w-[var(--sidebar-width)]'
        }`}
      >
        {renderBody(false)}
      </aside>

      {drawerOpen && (
        <dialog
          ref={dialogRef}
          aria-label={t.nav.allTools}
          className="jk-drawer overflow-hidden text-[var(--ink)]"
          onCancel={(e) => {
            e.preventDefault();
            onCloseMobile();
          }}
          onClick={(e) => {
            if (e.target !== e.currentTarget) return;
            const rect = e.currentTarget.getBoundingClientRect();
            if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
              onCloseMobile();
            }
          }}
        >
          {renderBody(true)}
        </dialog>
      )}
    </>
  );
}
