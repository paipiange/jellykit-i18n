import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Github, Languages, Menu, Moon, Search, Sun } from 'lucide-react';
import { LOCALES, SUPPORTED_LOCALES, useI18n } from '../i18n';
import type { ThemeMode } from '../hooks/usePreferences';

const GITHUB_REPO_URL = 'https://github.com/paipiange/jellykit-i18n';

interface HeaderProps {
  title: string;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenMobileMenu: () => void;
}

export function Header({ title, theme, onToggleTheme, onOpenSearch, onOpenMobileMenu }: HeaderProps) {
  const { locale, t, setLocale } = useI18n();
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);
  const langTriggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!langMenuOpen) return;
    langMenuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
    const handlePointerDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) setLangMenuOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLangMenuOpen(false);
        langTriggerRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [langMenuOpen]);

  return (
    <header className="jk-header">
      <button type="button" onClick={onOpenMobileMenu} aria-label={t.nav.openMenu} className="jk-icon-btn lg:hidden">
        <Menu className="size-5" aria-hidden="true" />
      </button>
      <div className="jk-header-title"><span className="block truncate" title={title}>{title}</span></div>
      <button type="button" onClick={onOpenSearch} className="jk-header-search" aria-label={t.search.title} aria-haspopup="dialog">
        <Search className="size-4" aria-hidden="true" />
        <span className="truncate">{t.nav.searchPlaceholder}</span>
        <kbd className="jk-kbd ms-auto hidden xl:inline-block" aria-hidden="true">{t.nav.searchShortcut}</kbd>
      </button>
      <div ref={langMenuRef} className="relative shrink-0" onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setLangMenuOpen(false);
      }}>
        <button
          ref={langTriggerRef}
          type="button"
          onClick={() => setLangMenuOpen((open) => !open)}
          aria-label={t.nav.switchLanguage}
          aria-haspopup="menu"
          aria-expanded={langMenuOpen}
          title={t.nav.switchLanguage}
          className="jk-btn gap-1.5 border-transparent bg-transparent px-2.5 shadow-none"
        >
          <Languages className="size-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.meta.label}</span>
          <span className="sm:hidden">{t.meta.shortLabel}</span>
          <ChevronDown className="size-3.5 opacity-70" aria-hidden="true" />
        </button>
        {langMenuOpen && (
          <div
            role="menu"
            aria-label={t.nav.switchLanguage}
            className="jk-card jk-menu absolute end-0 z-50 mt-2 w-52"
            onKeyDown={(e) => {
              const items = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]'));
              const current = items.indexOf(document.activeElement as HTMLButtonElement);
              const next = e.key === 'ArrowDown' ? (current + 1) % items.length
                : e.key === 'ArrowUp' ? (current - 1 + items.length) % items.length
                  : e.key === 'Home' ? 0 : e.key === 'End' ? items.length - 1 : -1;
              if (next >= 0) { e.preventDefault(); items[next]?.focus(); }
            }}
          >
            {SUPPORTED_LOCALES.map((code) => {
              const item = LOCALES[code];
              const active = code === locale;
              return (
                <button key={code} type="button" role="menuitemradio" aria-checked={active} className="jk-menu-item"
                  onClick={() => { setLocale(code); setLangMenuOpen(false); langTriggerRef.current?.focus(); }}>
                  <span lang={item.meta.htmlLang}>{item.meta.label}</span>
                  <span className="flex items-center gap-2 text-[11px]">
                    <span dir="ltr">{code.toUpperCase()}</span>
                    {active && <Check className="size-3.5" aria-hidden="true" />}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
      <a href={GITHUB_REPO_URL} target="_blank" rel="noopener noreferrer" aria-label={t.nav.githubRepo} title={t.nav.githubRepo} className="jk-icon-btn">
        <Github className="size-[18px]" aria-hidden="true" />
      </a>
      <button type="button" onClick={onToggleTheme} aria-label={t.nav.toggleTheme} title={t.nav.toggleTheme} className="jk-icon-btn" aria-pressed={theme === 'dark'}>
        {theme === 'dark' ? <Sun className="size-[18px]" aria-hidden="true" /> : <Moon className="size-[18px]" aria-hidden="true" />}
      </button>
    </header>
  );
}
