import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { QRCodeSVG } from 'qrcode.react';
import { Download, ExternalLink, Copy, CheckCircle, QrCode } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { cn } from '../lib/utils';

export function QRMenu() {
  const { t } = useTranslation();
  const { branches } = useStore();
  const [selectedBranchId, setSelectedBranchId] = useState(branches[0]?.id || '');
  const [qrSize, setQrSize] = useState(256);
  const [copied, setCopied] = useState(false);
  const qrRef = useRef<SVGSVGElement>(null);

  const branch = branches.find((b) => b.id === selectedBranchId);
  const menuUrl = `https://restopro.app/menu/${selectedBranchId}`;

  const copyUrl = () => {
    navigator.clipboard.writeText(menuUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const downloadQR = () => {
    if (!qrRef.current) return;
    const svg = qrRef.current;
    const serializer = new XMLSerializer();
    const svgStr = serializer.serializeToString(svg);
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-menu-${branch?.name || 'branch'}.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const qrStyles = [
    { label: 'Classic', color: '#ffffff', bg: '#0f172a' },
    { label: 'Brand', color: '#f97316', bg: '#1c1917' },
    { label: 'Minimal', color: '#e2e8f0', bg: '#020617' },
  ];
  const [qrStyle, setQrStyle] = useState(0);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('qrmenu.title')}
        subtitle="Generate QR codes for your menu"
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Settings */}
        <div className="space-y-5">
          {/* Branch Selection */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">Branch</h2>
            <div className="grid grid-cols-1 gap-2">
              {branches.filter((b) => b.isActive).map((branch) => (
                <button
                  key={branch.id}
                  onClick={() => setSelectedBranchId(branch.id)}
                  className={cn(
                    'flex items-center gap-3 p-3 rounded-xl border text-left transition-all',
                    selectedBranchId === branch.id
                      ? 'bg-brand-500/10 border-brand-500/40 text-brand-400'
                      : 'bg-slate-800/40 border-slate-700/40 text-slate-300 hover:border-slate-600/60'
                  )}
                >
                  <div className={cn('w-2 h-2 rounded-full flex-shrink-0', selectedBranchId === branch.id ? 'bg-brand-400' : 'bg-slate-600')} />
                  <div>
                    <p className="font-medium text-sm">{branch.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{branch.address}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* QR Style */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">Style</h2>
            <div className="flex gap-3">
              {qrStyles.map((style, index) => (
                <button
                  key={style.label}
                  onClick={() => setQrStyle(index)}
                  className={cn(
                    'flex-1 p-2 rounded-xl border text-center transition-all',
                    qrStyle === index ? 'border-brand-500/50 bg-brand-500/10' : 'border-slate-700/50 bg-slate-800/40 hover:border-slate-600/60'
                  )}
                >
                  <div
                    className="w-8 h-8 rounded-lg mx-auto mb-2 flex items-center justify-center"
                    style={{ background: style.bg, border: `2px solid ${style.color}20` }}
                  >
                    <QrCode size={16} style={{ color: style.color }} />
                  </div>
                  <p className="text-xs text-slate-400">{style.label}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Size */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">Size: {qrSize}px</h2>
            <input
              type="range"
              min="128"
              max="512"
              step="32"
              value={qrSize}
              onChange={(e) => setQrSize(parseInt(e.target.value))}
              className="w-full accent-brand-500"
            />
            <div className="flex justify-between text-xs text-slate-500 mt-1">
              <span>128px</span>
              <span>512px</span>
            </div>
          </div>

          {/* URL */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-3">Menu URL</h2>
            <div className="flex items-center gap-2">
              <input
                readOnly
                value={menuUrl}
                className="input-field flex-1 text-xs font-mono text-slate-400"
              />
              <button
                onClick={copyUrl}
                className={cn('p-2 rounded-xl border transition-all flex-shrink-0', copied ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-white')}
              >
                {copied ? <CheckCircle size={16} /> : <Copy size={16} />}
              </button>
              <button className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white transition-all flex-shrink-0">
                <ExternalLink size={16} />
              </button>
            </div>
          </div>
        </div>

        {/* Preview */}
        <div className="flex flex-col gap-5">
          <div className="glass-card p-8 flex flex-col items-center gap-6">
            <div className="text-center">
              <h2 className="text-lg font-bold text-white">{branch?.name}</h2>
              <p className="text-sm text-slate-400 mt-1">{t('qrmenu.scanToView')}</p>
            </div>

            {/* QR Code */}
            <div
              className="p-6 rounded-2xl shadow-2xl"
              style={{ background: qrStyles[qrStyle].bg }}
            >
              <QRCodeSVG
                ref={qrRef}
                value={menuUrl}
                size={qrSize}
                fgColor={qrStyles[qrStyle].color}
                bgColor={qrStyles[qrStyle].bg}
                level="H"
                includeMargin={false}
              />
            </div>

            <div className="text-center">
              <p className="text-xs text-slate-500 font-mono break-all">{menuUrl}</p>
            </div>

            <div className="flex gap-3 w-full">
              <button className="btn-primary flex-1 justify-center" onClick={downloadQR}>
                <Download size={16} /> {t('qrmenu.download')}
              </button>
              <button className="btn-secondary flex-1 justify-center">
                <ExternalLink size={16} /> {t('qrmenu.preview')}
              </button>
            </div>
          </div>

          {/* Multi-branch QR list */}
          <div className="glass-card p-5">
            <h2 className="text-sm font-semibold text-slate-300 mb-4">All Branch QR Codes</h2>
            <div className="space-y-3">
              {branches.filter((b) => b.isActive).map((b) => (
                <div key={b.id} className="flex items-center gap-4 p-3 bg-slate-800/40 rounded-xl">
                  <div className="p-1.5 bg-white rounded-lg flex-shrink-0">
                    <QRCodeSVG
                      value={`https://restopro.app/menu/${b.id}`}
                      size={40}
                      fgColor="#0f172a"
                      bgColor="#ffffff"
                      level="M"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200">{b.name}</p>
                    <p className="text-xs text-slate-500 truncate">restopro.app/menu/{b.id.slice(0, 8)}</p>
                  </div>
                  <button
                    className="p-2 rounded-xl bg-slate-700/60 text-slate-400 hover:text-white transition-all flex-shrink-0"
                    onClick={() => { navigator.clipboard.writeText(`https://restopro.app/menu/${b.id}`); }}
                  >
                    <Copy size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
