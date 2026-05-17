import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Tag, Edit2, Trash2, Copy, CheckCircle } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { Coupon } from '../types';
import { cn, formatDate } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';

function CouponForm({
  coupon,
  onClose,
  onSave,
}: {
  coupon?: Coupon;
  onClose: () => void;
  onSave: (data: Omit<Coupon, 'id' | 'createdAt' | 'usedCount'>) => void;
}) {
  const { t } = useTranslation();
  const thirtyDaysLater = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [form, setForm] = useState({
    code: coupon?.code || '',
    type: coupon?.type || 'percentage' as Coupon['type'],
    value: coupon?.value || 10,
    minOrderAmount: coupon?.minOrderAmount || 50,
    maxDiscount: coupon?.maxDiscount || undefined as number | undefined,
    usageLimit: coupon?.usageLimit || 100,
    isActive: coupon?.isActive ?? true,
    expiresAt: coupon?.expiresAt ? coupon.expiresAt.split('T')[0] : thirtyDaysLater,
  });

  const generateCode = () => {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const code = Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
    setForm((f) => ({ ...f, code }));
  };

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={coupon ? 'Edit Coupon' : t('coupons.addCoupon')}
      size="md"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button
            className="btn-primary"
            onClick={() => {
              if (form.code && form.value > 0) {
                onSave({ ...form, expiresAt: new Date(form.expiresAt).toISOString() });
              }
            }}
          >
            {t('common.save')}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('coupons.code')}</label>
          <div className="flex gap-2">
            <input
              className="input-field flex-1 uppercase"
              value={form.code}
              onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))}
              placeholder="SAVE10"
            />
            <button className="btn-secondary px-3" onClick={generateCode} title="Generate random code">
              🎲
            </button>
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('coupons.type')}</label>
          <div className="flex gap-2">
            {(['percentage', 'fixed'] as Coupon['type'][]).map((t_) => (
              <button
                key={t_}
                onClick={() => setForm((f) => ({ ...f, type: t_ }))}
                className={cn(
                  'flex-1 py-2 rounded-xl text-xs font-semibold border transition-all capitalize',
                  form.type === t_
                    ? 'bg-brand-500/15 border-brand-500/50 text-brand-400'
                    : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-slate-200'
                )}
              >
                {t_ === 'percentage' ? '% Percentage' : 'SAR Fixed'}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">
              {t('coupons.value')} {form.type === 'percentage' ? '(%)' : '(SAR)'}
            </label>
            <input
              type="number" min="0" className="input-field"
              value={form.value}
              onChange={(e) => setForm((f) => ({ ...f, value: parseFloat(e.target.value) || 0 }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('coupons.minOrder')} (SAR)</label>
            <input
              type="number" min="0" className="input-field"
              value={form.minOrderAmount}
              onChange={(e) => setForm((f) => ({ ...f, minOrderAmount: parseFloat(e.target.value) || 0 }))}
            />
          </div>
        </div>

        {form.type === 'percentage' && (
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Max Discount (SAR, optional)</label>
            <input
              type="number" min="0" className="input-field"
              value={form.maxDiscount || ''}
              onChange={(e) => setForm((f) => ({ ...f, maxDiscount: parseFloat(e.target.value) || undefined }))}
              placeholder="No limit"
            />
          </div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Usage Limit</label>
            <input
              type="number" min="1" className="input-field"
              value={form.usageLimit}
              onChange={(e) => setForm((f) => ({ ...f, usageLimit: parseInt(e.target.value) || 1 }))}
            />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Expires On</label>
            <input
              type="date" className="input-field"
              value={form.expiresAt}
              onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))}
            />
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer">
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, isActive: !f.isActive }))}
            className={cn('relative w-10 h-5 rounded-full transition-colors', form.isActive ? 'bg-brand-500' : 'bg-slate-700')}
          >
            <span className={cn('absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform', form.isActive && 'translate-x-5')} />
          </button>
          <span className="text-sm text-slate-300">{t('coupons.active')}</span>
        </label>
      </div>
    </Modal>
  );
}

export function Coupons() {
  const { t } = useTranslation();
  const { money } = useFmt();
  const { coupons, addCoupon, updateCoupon, deleteCoupon } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editCoupon, setEditCoupon] = useState<Coupon | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [copied, setCopied] = useState<string | null>(null);

  const handleSave = (data: Omit<Coupon, 'id' | 'createdAt' | 'usedCount'>) => {
    if (editCoupon) {
      updateCoupon(editCoupon.id, data);
    } else {
      addCoupon(data);
    }
    setShowAdd(false);
    setEditCoupon(null);
  };

  const copyCode = (code: string, id: string) => {
    navigator.clipboard.writeText(code);
    setCopied(id);
    setTimeout(() => setCopied(null), 2000);
  };

  const isExpired = (expiresAt: string) => new Date(expiresAt) < new Date();

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('coupons.title')}
        subtitle={`${coupons.length} coupons · ${coupons.filter((c) => c.isActive).length} active`}
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> {t('coupons.addCoupon')}
          </button>
        }
      />

      {coupons.length === 0 ? (
        <EmptyState title="No coupons yet" description="Create your first coupon to boost sales" icon={<Tag size={32} />} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {coupons.map((coupon) => {
            const expired = isExpired(coupon.expiresAt);
            const usagePercent = Math.round((coupon.usedCount / coupon.usageLimit) * 100);
            const exhausted = coupon.usedCount >= coupon.usageLimit;

            return (
              <div
                key={coupon.id}
                className={cn('glass-card p-5 flex flex-col gap-4', (expired || exhausted || !coupon.isActive) && 'opacity-60')}
              >
                {/* Code */}
                <div className="flex items-center justify-between">
                  <div
                    className="flex items-center gap-2 cursor-pointer"
                    onClick={() => copyCode(coupon.code, coupon.id)}
                  >
                    <span className="font-mono text-xl font-bold text-white tracking-widest">{coupon.code}</span>
                    {copied === coupon.id ? (
                      <CheckCircle size={14} className="text-emerald-400" />
                    ) : (
                      <Copy size={14} className="text-slate-500 hover:text-slate-300 transition-colors" />
                    )}
                  </div>
                  <div className="flex gap-1">
                    <span className={cn('badge', coupon.isActive && !expired && !exhausted ? 'badge-green' : 'badge-red')}>
                      {expired ? 'Expired' : exhausted ? 'Used up' : coupon.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>

                {/* Value */}
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-brand-500/15 flex items-center justify-center">
                    <Tag size={20} className="text-brand-400" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-brand-400">
                      {coupon.type === 'percentage' ? `${coupon.value}%` : money(coupon.value)}
                      <span className="text-sm text-slate-400 font-normal ml-1">off</span>
                    </p>
                    <p className="text-xs text-slate-400">
                      Min. order: {money(coupon.minOrderAmount)}
                      {coupon.maxDiscount && ` · Max: ${money(coupon.maxDiscount)}`}
                    </p>
                  </div>
                </div>

                {/* Usage Bar */}
                <div>
                  <div className="flex justify-between text-xs text-slate-400 mb-1.5">
                    <span>{coupon.usedCount} used</span>
                    <span>{coupon.usageLimit} limit</span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={cn('h-full rounded-full transition-all', usagePercent >= 90 ? 'bg-red-500' : usagePercent >= 70 ? 'bg-amber-500' : 'bg-brand-500')}
                      style={{ width: `${usagePercent}%` }}
                    />
                  </div>
                </div>

                {/* Expires */}
                <p className="text-xs text-slate-500">
                  Expires: {formatDate(coupon.expiresAt).split(',')[0]}
                </p>

                {/* Actions */}
                <div className="flex gap-2 pt-1 border-t border-slate-800/60">
                  <button className="btn-secondary flex-1 justify-center text-xs py-1.5" onClick={() => setEditCoupon(coupon)}>
                    <Edit2 size={12} /> Edit
                  </button>
                  <button
                    className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white transition-all"
                    onClick={() => updateCoupon(coupon.id, { isActive: !coupon.isActive })}
                  >
                    {coupon.isActive ? '⏸' : '▶'}
                  </button>
                  <button
                    className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                    onClick={() => setDeleteTarget(coupon.id)}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(showAdd || editCoupon) && (
        <CouponForm
          coupon={editCoupon || undefined}
          onClose={() => { setShowAdd(false); setEditCoupon(null); }}
          onSave={handleSave}
        />
      )}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) deleteCoupon(deleteTarget); }}
        title="Delete Coupon"
        message="Are you sure you want to delete this coupon?"
      />
    </div>
  );
}
