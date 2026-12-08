import { useMemo, useState } from 'react';
import { CopyButton } from '../../components/CopyButton';
import { markdownToHtml } from '../../lib/text-diff';
import { downloadText } from '../../lib/format';
import { useI18n } from '../../i18n';

const SAMPLE_MD = `# Jellykit 多语言工具箱

这是一个**纯浏览器本地运行**的 Markdown 实时预览器，支持 \`inline code\` 与常用排版语法。

> 所有内容仅保存在你的浏览器内存中，零上传。

- 实时双栏预览
- 一键复制或导出 HTML
- 支持中文与 English

\`\`\`ts
export const localOnly = true;
\`\`\`
`;

export default function MarkdownPreviewTool() {
  const { t, pick } = useI18n();
  const [md, setMd] = useState(SAMPLE_MD);
  const html = useMemo(() => markdownToHtml(md), [md]);

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <CopyButton text={html} label={pick('复制 HTML', 'Copy HTML')} className="text-xs" />
        <button
          type="button"
          onClick={() => downloadText(html, 'document.html', 'text/html;charset=utf-8')}
          className="jk-btn text-xs"
        >
          {t.common.download} HTML
        </button>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="min-w-0 space-y-1.5">
          <label className="jk-label">Markdown</label>
          <textarea aria-label="Markdown" rows={15} value={md} onChange={(e) => setMd(e.target.value)} className="jk-textarea" />
        </div>
        <div className="min-w-0 space-y-1.5">
          <label className="jk-label">{pick('实时预览', 'Live Preview')}</label>
          <div
            className="jk-panel min-h-[340px] min-w-0 max-w-full space-y-3 overflow-auto break-words bg-[var(--field)] p-4 text-sm leading-relaxed [&_blockquote]:border-s-2 [&_blockquote]:border-[var(--line-soft)] [&_blockquote]:bg-[var(--paper-2)] [&_blockquote]:px-3 [&_blockquote]:py-1.5 [&_code]:rounded [&_code]:bg-[var(--surface-2)] [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs [&_h1]:text-2xl [&_h1]:font-black [&_h2]:text-xl [&_h2]:font-extrabold [&_h3]:text-base [&_h3]:font-bold [&_ol]:list-decimal [&_ol]:ps-5 [&_pre]:overflow-x-auto [&_pre]:rounded-[var(--r)] [&_pre]:border [&_pre]:border-[var(--line-soft)] [&_pre]:bg-[var(--paper-2)] [&_pre]:p-3 [&_pre]:text-start [&_pre]:[direction:ltr] [&_ul]:list-disc [&_ul]:ps-5"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        </div>
      </div>
    </div>
  );
}
