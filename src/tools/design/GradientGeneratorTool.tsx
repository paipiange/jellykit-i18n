import { useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { useI18n } from '../../i18n';

const PRESETS = [
  { name: 'Jelly Pop', c1: '#ffd84d', c2: '#ff6b5e', c3: '#4d6fff', angle: 135 },
  { name: 'Mint Acid', c1: '#b8f34a', c2: '#5ce1a3', c3: '#46d4e6', angle: 120 },
  { name: 'Sunset', c1: '#ff9f43', c2: '#ff6b5e', c3: '#e35bff', angle: 45 },
  { name: 'Lavender', c1: '#b8a7ff', c2: '#4d6fff', c3: '#46d4e6', angle: 160 },
];

export default function GradientGeneratorTool() {
  const { pick } = useI18n();
  const [kind, setKind] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [angle, setAngle] = useState(135);
  const [c1, setC1] = useState('#ffd84d');
  const [c2, setC2] = useState('#ff6b5e');
  const [c3, setC3] = useState('#4d6fff');
  const [useThird, setUseThird] = useState(true);

  const stops = useThird ? `${c1}, ${c2}, ${c3}` : `${c1}, ${c2}`;
  const gradientValue =
    kind === 'linear'
      ? `linear-gradient(${angle}deg, ${stops})`
      : kind === 'radial'
        ? `radial-gradient(circle, ${stops})`
        : `conic-gradient(from ${angle}deg, ${stops}, ${c1})`;
  const cssCode = `background: ${gradientValue};`;

  return (
    <div className="min-w-0 space-y-5">
      <div className="flex flex-wrap gap-2">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setC1(p.c1);
              setC2(p.c2);
              setC3(p.c3);
              setAngle(p.angle);
              setUseThird(true);
            }}
            className="jk-btn text-xs"
          >
            <span className="size-3 shrink-0 rounded-full border border-[var(--line-soft)]" style={{ background: p.c1 }} />
            <span>{p.name}</span>
          </button>
        ))}
      </div>

      <div
        className="jk-panel h-52 w-full"
        style={{ background: gradientValue }}
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className="jk-label mb-1 block">{pick('渐变类型', 'Type')}</label>
          <select aria-label={pick('渐变类型', 'Type')} value={kind} onChange={(e) => setKind(e.target.value as typeof kind)} className="jk-select">
            <option value="linear">Linear</option>
            <option value="radial">Radial</option>
            <option value="conic">Conic</option>
          </select>
        </div>

        <div>
          <label className="jk-label mb-1 block">
            {pick('角度', 'Angle')}: {angle}°
          </label>
          <input
            type="range"
            aria-label={pick('角度', 'Angle')}
            min={0}
            max={360}
            value={angle}
            disabled={kind === 'radial'}
            onChange={(e) => setAngle(Number(e.target.value))}
            className="mt-2 w-full"
          />
        </div>

        <div className="flex flex-wrap items-end gap-2">
          <input type="color" aria-label={pick('色标 1', 'Color Stop 1')} value={c1} onChange={(e) => setC1(e.target.value)} className="jk-color-input w-12 shrink-0" />
          <input type="color" aria-label={pick('色标 2', 'Color Stop 2')} value={c2} onChange={(e) => setC2(e.target.value)} className="jk-color-input w-12 shrink-0" />
          {useThird && (
            <input type="color" aria-label={pick('色标 3', 'Color Stop 3')} value={c3} onChange={(e) => setC3(e.target.value)} className="jk-color-input w-12 shrink-0" />
          )}
        </div>

        <div className="flex items-end">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-bold">
            <input type="checkbox" checked={useThird} onChange={(e) => setUseThird(e.target.checked)} />
            <span>{pick('启用第 3 色标', '3rd Color Stop')}</span>
          </label>
        </div>
      </div>

      <div className="jk-card-flat flex items-center justify-between gap-3 bg-[var(--field)] p-3 font-mono text-xs">
        <code dir="ltr" className="min-w-0 overflow-x-auto">{cssCode}</code>
        <CopyButton text={cssCode} className="shrink-0 px-3 py-1.5 text-xs" />
      </div>
    </div>
  );
}
