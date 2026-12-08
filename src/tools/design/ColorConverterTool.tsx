import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { contrastRatio, generateShades, hexToRgb, rgbToHsl, rgbToHsv } from '../../lib/color';
import { useI18n } from '../../i18n';

export default function ColorConverterTool() {
  const { pick } = useI18n();
  const [hex, setHex] = useState('#4d6fff');
  const [bgHex, setBgHex] = useState('#f4f0e8');

  const rgb = useMemo(() => hexToRgb(hex) ?? { r: 77, g: 111, b: 255 }, [hex]);
  const bgRgb = useMemo(() => hexToRgb(bgHex) ?? { r: 244, g: 240, b: 232 }, [bgHex]);
  const hsl = useMemo(() => rgbToHsl(rgb), [rgb]);
  const hsv = useMemo(() => rgbToHsv(rgb), [rgb]);
  const ratio = useMemo(() => contrastRatio(rgb, bgRgb), [rgb, bgRgb]);
  const shades = useMemo(() => generateShades(hex), [hex]);

  const formats = [
    { label: 'HEX', value: hex.toUpperCase() },
    { label: 'RGB', value: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})` },
    { label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { label: 'HSV', value: `hsv(${hsv.h}, ${hsv.s}%, ${hsv.v}%)` },
  ];

  return (
    <div className="min-w-0 space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="jk-card-flat flex items-center gap-4 p-4">
          <input
            type="color"
            aria-label={pick('前景色 / 主色 (HEX)', 'Foreground / Primary (HEX)')}
            value={hexToRgb(hex) ? hex : '#4d6fff'}
            onChange={(e) => setHex(e.target.value)}
            className="jk-color-input w-16 shrink-0"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <label className="jk-label">{pick('前景色 / 主色 (HEX)', 'Foreground / Primary (HEX)')}</label>
            <input type="text" dir="ltr" aria-label={pick('前景色 / 主色 (HEX)', 'Foreground / Primary (HEX)')} value={hex} onChange={(e) => setHex(e.target.value)} className="jk-input font-mono font-bold" />
          </div>
        </div>

        <div className="jk-card-flat flex items-center gap-4 p-4">
          <input
            type="color"
            aria-label={pick('对比背景色 (HEX)', 'Background for Contrast')}
            value={hexToRgb(bgHex) ? bgHex : '#f4f0e8'}
            onChange={(e) => setBgHex(e.target.value)}
            className="jk-color-input w-16 shrink-0"
          />
          <div className="min-w-0 flex-1 space-y-1">
            <label className="jk-label">{pick('对比背景色 (HEX)', 'Background for Contrast')}</label>
            <input type="text" dir="ltr" aria-label={pick('对比背景色 (HEX)', 'Background for Contrast')} value={bgHex} onChange={(e) => setBgHex(e.target.value)} className="jk-input font-mono font-bold" />
          </div>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {formats.map((f) => (
          <div key={f.label} className="jk-card-flat flex min-w-0 flex-wrap items-center justify-between gap-2 p-3">
            <div className="min-w-0">
              <div className="jk-label">{f.label}</div>
              <div dir="ltr" className="mt-0.5 break-words font-mono text-sm font-bold">{f.value}</div>
            </div>
            <CopyButton text={f.value} className="shrink-0 px-2.5 py-1 text-xs" />
          </div>
        ))}
      </div>

      <div
        className="jk-panel flex min-w-0 flex-wrap items-center justify-between gap-4 break-words p-5"
        style={{ background: bgHex, color: hex }}
      >
        <div>
          <div className="text-xl font-black">Jellykit WCAG Contrast Preview · 对比度预览</div>
          <div className="mt-1 text-sm font-medium">
            {pick('正文文字可读性测试：The quick brown fox jumps over the lazy dog.', 'Body text readability check: The quick brown fox jumps over the lazy dog.')}
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="jk-badge bg-[var(--surface)] text-[var(--ink)]">{ratio}:1</span>
          <span className="jk-badge bg-[var(--surface)] text-[var(--ink)]">
            AA {ratio >= 4.5 ? '✓' : '✗'}
          </span>
          <span className="jk-badge bg-[var(--surface)] text-[var(--ink)]">
            AAA {ratio >= 7 ? '✓' : '✗'}
          </span>
        </div>
      </div>

      {shades.length > 0 && (
        <div className="min-w-0 space-y-2">
          <div className="jk-label">{pick('同色系明暗色阶（点击选用）', 'Tonal Shades (Click to pick)')}</div>
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
            {shades.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setHex(s)}
                className="jk-media flex min-h-11 min-w-0 flex-col items-center gap-1 p-1.5"
              >
                <span className="jk-media h-10 w-full" style={{ background: s }} />
                <span dir="ltr" className="font-mono text-[10px] font-bold">{s}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
