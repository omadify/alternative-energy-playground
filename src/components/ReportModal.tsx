import React, { useState } from 'react';
import { Check, Copy, Download, Printer, X } from 'lucide-react';
import { Lang } from '../i18n/translations';

interface ReportModalProps {
  open: boolean;
  lang: Lang;
  reportMarkdown: string;
  onClose: () => void;
}

export const ReportModal: React.FC<ReportModalProps> = ({
  open,
  lang,
  reportMarkdown,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for restricted WebViews
      const ta = document.createElement('textarea');
      ta.value = reportMarkdown;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    const blob = new Blob([reportMarkdown], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ecogrid-lab-report.md';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h3>
            {lang === 'uz'
              ? 'Loyiha Tajriba Hisoboti'
              : 'Alternative Energy Lab Report'}
          </h3>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </div>

        <pre className="report-pre">{reportMarkdown}</pre>

        <div className="modal-actions">
          <button type="button" className="btn-primary btn-sm" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Copy size={14} />}
            {copied
              ? lang === 'uz'
                ? 'Nusxalandi!'
                : 'Copied!'
              : lang === 'uz'
              ? 'Matnni nusxalash'
              : 'Copy Report'}
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={() => window.print()}
          >
            <Printer size={14} /> {lang === 'uz' ? 'Chop etish' : 'Print / PDF'}
          </button>
          <button
            type="button"
            className="btn-ghost btn-sm"
            onClick={handleDownload}
          >
            <Download size={14} /> .md
          </button>
        </div>
      </div>
    </div>
  );
};
