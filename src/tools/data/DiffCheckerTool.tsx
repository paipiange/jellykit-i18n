import { useMemo, useState } from 'react';
import { computeLineDiff } from '../../lib/text-diff';
import { useI18n } from '../../i18n';

const SAMPLE_OLD = `const config = {
  theme: "light",
  lang: "en",
  uploads: false,
  tools: 24
};`;

const SAMPLE_NEW = `const config = {
  theme: "dark",
  lang: "zh-CN",
  locales: ["zh-CN", "en"],
  uploads: false,
  tools: 33
};`;

export default function DiffCheckerTool() {
  const { pick } = useI18n();
  const [oldText, setOldText] = useState(SAMPLE_OLD);
  const [newText, setNewText] = useState(SAMPLE_NEW);
  const [ignoreWhitespace, setIgnoreWhitespace] = useState(false);
  const [ignoreCase, setIgnoreCase] = useState(false);

  const lines = useMemo(
    () => computeLineDiff(oldText, newText, { ignoreWhitespace, ignoreCase }),
    [oldText, newText, ignoreWhitespace, ignoreCase],
  );

  const added = lines.filter((l) => l.type === 'add').length;
  const removed = lines.filter((l) => l.type === 'remove').length;

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold">
          <input
            type="checkbox"
            checked={ignoreWhitespace}
            onChange={(e) => setIgnoreWhitespace(e.target.checked)}
          />
          <span>{pick('忽略首尾与连续空白', 'Ignore whitespace')}</span>
        </label>
        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-bold">
          <input type="checkbox" checked={ignoreCase} onChange={(e) => setIgnoreCase(e.target.checked)} />
          <span>{pick('忽略大小写', 'Ignore case')}</span>
        </label>
        <div className="ms-auto flex flex-wrap gap-2">
          <span className="jk-badge text-[var(--success)]">+{added}</span>
          <span className="jk-badge text-[var(--danger)]">-{removed}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label className="jk-label">{pick('原文本 (Original)', 'Original')}</label>
          <textarea aria-label={pick('原文本 (Original)', 'Original')} rows={8} value={oldText} onChange={(e) => setOldText(e.target.value)} className="jk-textarea" />
        </div>
        <div className="min-w-0 space-y-1.5">
          <label className="jk-label">{pick('新文本 (Modified)', 'Modified')}</label>
          <textarea aria-label={pick('新文本 (Modified)', 'Modified')} rows={8} value={newText} onChange={(e) => setNewText(e.target.value)} className="jk-textarea" />
        </div>
      </div>

      <div dir="ltr" className="jk-panel min-w-0 w-full max-w-full overflow-x-auto bg-[var(--field)] font-mono text-xs">
        {lines.map((line, idx) => (
          <div
            key={idx}
            className={`flex w-max min-w-full border-b border-[var(--line-soft)] px-3 py-1 whitespace-pre ${
              line.type === 'add'
                ? 'bg-[var(--success-soft)] text-[var(--success)]'
                : line.type === 'remove'
                  ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                  : ''
            }`}
          >
            <span className="w-8 shrink-0 select-none opacity-60">{line.oldLine ?? ''}</span>
            <span className="w-8 shrink-0 select-none opacity-60">{line.newLine ?? ''}</span>
            <span className="w-5 shrink-0 font-bold select-none">
              {line.type === 'add' ? '+' : line.type === 'remove' ? '-' : ' '}
            </span>
            <span dir="auto" className="flex-1">{line.text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
