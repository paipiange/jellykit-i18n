import { useEffect, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { useI18n } from '../../i18n';

export default function TimestampConverterTool() {
  const { t, pick } = useI18n();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [tsInput, setTsInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 19));

  useEffect(() => {
    const id = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const parsedFromTs = (() => {
    const num = Number(tsInput.trim());
    if (!Number.isFinite(num) || tsInput.trim() === '') return null;
    const ms = Math.abs(num) >= 1e12 ? num : num * 1000;
    const d = new Date(ms);
    return Number.isNaN(d.getTime()) ? null : d;
  })();

  const parsedFromDate = (() => {
    if (!dateInput.trim()) return null;
    const d = new Date(dateInput);
    return Number.isNaN(d.getTime()) ? null : d;
  })();

  return (
    <div className="min-w-0 space-y-5">
      <div className="jk-card-flat flex flex-wrap items-center justify-between gap-3 bg-[var(--paper-2)] p-4">
        <div>
          <div className="jk-label">{pick('当前 Unix 时间戳', 'Current Unix Timestamp')}</div>
          <div dir="ltr" className="mt-1 font-mono text-2xl font-black">{Math.floor(nowMs / 1000)}</div>
          <div dir="ltr" className="font-mono text-xs text-[var(--ink-3)]">{nowMs} ms</div>
        </div>
        <div className="flex gap-2">
          <CopyButton text={String(Math.floor(nowMs / 1000))} label={pick('复制秒', 'Copy Sec')} />
          <CopyButton text={String(nowMs)} label={pick('复制毫秒', 'Copy Ms')} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <div className="jk-card-flat min-w-0 space-y-3 p-4">
          <div className="jk-label">{pick('时间戳 → 日期时间', 'Timestamp → Date')}</div>
          <input
            type="text"
            dir="ltr"
            aria-label={pick('时间戳 → 日期时间', 'Timestamp → Date')}
            value={tsInput}
            onChange={(e) => setTsInput(e.target.value)}
            placeholder="1700000000"
            className="jk-input font-mono"
          />
          {parsedFromTs ? (
            <div className="min-w-0 space-y-1.5 font-mono text-xs">
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[var(--ink-3)]">{pick('本地时间', 'Local')}:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{parsedFromTs.toLocaleString(t.meta.htmlLang)}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[var(--ink-3)]">ISO 8601:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{parsedFromTs.toISOString()}</span>
              </div>
              <div className="flex flex-wrap justify-between gap-2">
                <span className="text-[var(--ink-3)]">UTC:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{parsedFromTs.toUTCString()}</span>
              </div>
            </div>
          ) : (
            <div role="alert" className="jk-alert break-words p-3 text-xs">{pick('请输入有效数字时间戳', 'Enter a valid numeric timestamp')}</div>
          )}
        </div>

        <div className="jk-card-flat min-w-0 space-y-3 p-4">
          <div className="jk-label">{pick('日期时间 → 时间戳', 'Date → Timestamp')}</div>
          <input
            type="datetime-local"
            step="1"
            dir="ltr"
            aria-label={pick('日期时间 → 时间戳', 'Date → Timestamp')}
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            className="jk-input font-mono"
          />
          {parsedFromDate && (
            <div className="min-w-0 space-y-1.5 font-mono text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--ink-3)]">{pick('秒 (Seconds)', 'Seconds')}:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{Math.floor(parsedFromDate.getTime() / 1000)}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--ink-3)]">{pick('毫秒 (Millis)', 'Milliseconds')}:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{parsedFromDate.getTime()}</span>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[var(--ink-3)]">ISO 8601:</span>
                <span dir="ltr" className="min-w-0 break-words font-bold">{parsedFromDate.toISOString()}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
