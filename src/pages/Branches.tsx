import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Edit2, Trash2, Building2, Phone, MapPin, Clock, ToggleRight, ToggleLeft } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { Branch } from '../types';
import { cn } from '../lib/utils';

function BranchForm({
  branch,
  onClose,
  onSave,
}: {
  branch?: Branch;
  onClose: () => void;
  onSave: (data: Omit<Branch, 'id' | 'createdAt'>) => void;
}) {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    name: branch?.name || '',
    nameAr: branch?.nameAr || '',
    address: branch?.address || '',
    phone: branch?.phone || '',
    isActive: branch?.isActive ?? true,
    openTime: branch?.openTime || '08:00',
    closeTime: branch?.closeTime || '23:00',
  });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={branch ? 'Edit Branch' : t('branches.addBranch')}
      size="md"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button
            className="btn-primary"
            onClick={() => { if (form.name) onSave(form); }}
          >
            {t('common.save')}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('branches.name')} (EN)</label>
            <input className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Downtown Branch" />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('branches.name')} (AR)</label>
            <input className="input-field text-right" dir="rtl" value={form.nameAr} onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))} placeholder="فرع وسط المدينة" />
          </div>
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('branches.address')}</label>
          <input className="input-field" value={form.address} onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))} placeholder="123 King Fahd Rd, Riyadh" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('branches.phone')}</label>
          <input className="input-field" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+966 11 123 4567" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Open Time</label>
            <input type="time" className="input-field" value={form.openTime} onChange={(e) => setForm((f) => ({ ...f, openTime: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Close Time</label>
            <input type="time" className="input-field" value={form.closeTime} onChange={(e) => setForm((f) => ({ ...f, closeTime: e.target.value }))} />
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
          <span className="text-sm text-slate-300">{t('branches.active')}</span>
        </label>
      </div>
    </Modal>
  );
}

export function Branches() {
  const { t } = useTranslation();
  const { branches, addBranch, updateBranch, deleteBranch, orders } = useStore();
  const [showAdd, setShowAdd] = useState(false);
  const [editBranch, setEditBranch] = useState<Branch | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const getBranchStats = (branchId: string) => {
    const branchOrders = orders.filter((o) => o.branchId === branchId);
    const revenue = branchOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
    return { totalOrders: branchOrders.length, revenue };
  };

  const handleSave = (data: Omit<Branch, 'id' | 'createdAt'>) => {
    if (editBranch) {
      updateBranch(editBranch.id, data);
    } else {
      addBranch(data);
    }
    setShowAdd(false);
    setEditBranch(null);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('branches.title')}
        subtitle={`${branches.length} branches · ${branches.filter((b) => b.isActive).length} active`}
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> {t('branches.addBranch')}
          </button>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {branches.map((branch) => {
          const stats = getBranchStats(branch.id);
          return (
            <div key={branch.id} className={cn('glass-card p-5 flex flex-col gap-4', !branch.isActive && 'opacity-60')}>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center">
                    <Building2 size={18} className="text-brand-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-100">{branch.name}</p>
                    <p className="text-xs text-slate-500 mt-0.5">{branch.nameAr}</p>
                  </div>
                </div>
                <span className={cn('badge', branch.isActive ? 'badge-green' : 'badge-gray')}>
                  {branch.isActive ? t('common.active') : t('common.inactive')}
                </span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <MapPin size={13} className="text-slate-500 flex-shrink-0" />
                  <span className="truncate">{branch.address}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Phone size={13} className="text-slate-500 flex-shrink-0" />
                  <span>{branch.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Clock size={13} className="text-slate-500 flex-shrink-0" />
                  <span>{branch.openTime} – {branch.closeTime}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-800/60">
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-white">{stats.totalOrders}</p>
                  <p className="text-xs text-slate-400">Total Orders</p>
                </div>
                <div className="bg-slate-800/50 rounded-xl p-3 text-center">
                  <p className="text-xl font-bold text-brand-400">{Math.round(stats.revenue)}</p>
                  <p className="text-xs text-slate-400">Revenue (SAR)</p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => setEditBranch(branch)}
                  className="btn-secondary flex-1 justify-center"
                >
                  <Edit2 size={14} /> Edit
                </button>
                <button
                  onClick={() => updateBranch(branch.id, { isActive: !branch.isActive })}
                  className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white transition-all"
                >
                  {branch.isActive ? <ToggleRight size={16} className="text-emerald-400" /> : <ToggleLeft size={16} />}
                </button>
                <button
                  onClick={() => setDeleteTarget(branch.id)}
                  className="p-2 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 transition-all"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {(showAdd || editBranch) && (
        <BranchForm
          branch={editBranch || undefined}
          onClose={() => { setShowAdd(false); setEditBranch(null); }}
          onSave={handleSave}
        />
      )}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) deleteBranch(deleteTarget); }}
        title="Delete Branch"
        message="Are you sure you want to delete this branch? All related data will be removed."
      />
    </div>
  );
}
