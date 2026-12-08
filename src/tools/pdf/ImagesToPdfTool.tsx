import { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { Download, Trash2 } from 'lucide-react';
import { FileDropZone } from '../../components/FileDropZone';
import { downloadBlob, formatBytes } from '../../lib/format';
import { useI18n } from '../../i18n';

export default function ImagesToPdfTool() {
  const { t, pick } = useI18n();
  const [files, setFiles] = useState<File[]>([]);
  const [pageMode, setPageMode] = useState<'fit' | 'a4'>('a4');
  const [margin, setMargin] = useState(24);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const addFiles = (incoming: File[]) => {
    const imgs = incoming.filter((f) => f.type.startsWith('image/'));
    setFiles((prev) => [...prev, ...imgs]);
  };

  const toPngBytes = async (file: File): Promise<Uint8Array> => {
    const bitmap = await createImageBitmap(file);
    const canvas = document.createElement('canvas');
    canvas.width = bitmap.width;
    canvas.height = bitmap.height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG encode failed'))), 'image/png'),
    );
    return new Uint8Array(await blob.arrayBuffer());
  };

  const buildPdf = async () => {
    if (files.length === 0) return;
    setBusy(true);
    setError('');
    try {
      const pdf = await PDFDocument.create();
      for (const file of files) {
        const embedded =
          file.type === 'image/jpeg'
            ? await pdf.embedJpg(await file.arrayBuffer())
            : file.type === 'image/png'
              ? await pdf.embedPng(await file.arrayBuffer())
              : await pdf.embedPng(await toPngBytes(file));

        if (pageMode === 'fit') {
          const page = pdf.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
        } else {
          const a4W = 595.28;
          const a4H = 841.89;
          const page = pdf.addPage([a4W, a4H]);
          const maxW = a4W - margin * 2;
          const maxH = a4H - margin * 2;
          const scale = Math.min(maxW / embedded.width, maxH / embedded.height, 1);
          const drawW = embedded.width * scale;
          const drawH = embedded.height * scale;
          page.drawImage(embedded, {
            x: (a4W - drawW) / 2,
            y: (a4H - drawH) / 2,
            width: drawW,
            height: drawH,
          });
        }
      }
      const bytes = await pdf.save();
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), 'images.pdf');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-w-0 space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="jk-label mb-1 block">{pick('页面模式', 'Page Layout')}</label>
          <select aria-label={pick('页面模式', 'Page Layout')} value={pageMode} onChange={(e) => setPageMode(e.target.value as 'fit' | 'a4')} className="jk-select">
            <option value="a4">{pick('A4 居中自适应', 'A4 Centered Fit')}</option>
            <option value="fit">{pick('按原图分辨率', 'Original Image Size')}</option>
          </select>
        </div>
        <div>
          <label className="jk-label mb-1 block">{pick('A4 页边距 (pt)', 'A4 Margin (pt)')}</label>
          <input
            type="number"
            min={0}
            max={120}
            dir="ltr"
            aria-label={pick('A4 页边距 (pt)', 'A4 Margin (pt)')}
            value={margin}
            disabled={pageMode === 'fit'}
            onChange={(e) => setMargin(Math.max(0, Number(e.target.value) || 0))}
            className="jk-input"
          />
        </div>
      </div>

      <FileDropZone accept="image/*" multiple onFiles={addFiles} />

      {error && <div role="alert" className="jk-alert break-words p-3 text-xs font-bold">{error}</div>}

      {files.length > 0 && (
        <div className="min-w-0 space-y-2.5">
          {files.map((f, idx) => (
            <div key={`${f.name}-${idx}`} className="jk-card-flat flex min-w-0 items-center justify-between gap-2 px-3.5 py-2">
              <div className="min-w-0 flex-1 break-words">
                <span dir="ltr" className="me-2 inline-block font-mono text-xs font-bold">#{idx + 1}</span>
                <span className="text-sm font-bold">{f.name}</span>
                <span dir="ltr" className="ms-2 inline-block font-mono text-xs text-[var(--ink-3)]">{formatBytes(f.size)}</span>
              </div>
              <button
                type="button"
                onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                aria-label={pick('移除文件', 'Remove File')}
                className="jk-btn min-w-11 shrink-0 p-1.5"
              >
                <Trash2 className="size-3.5" />
              </button>
            </div>
          ))}
          <button type="button" onClick={buildPdf} disabled={busy} className="jk-btn jk-btn-primary">
            <Download className="size-4" />
            <span>{busy ? t.common.processing : pick(`合成并下载 PDF (${files.length} 页)`, `Export PDF (${files.length} pages)`)}</span>
          </button>
        </div>
      )}
    </div>
  );
}
