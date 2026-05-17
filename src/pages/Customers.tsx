import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Star, Phone, Mail, ShoppingBag, TrendingUp, Crown } from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Customer } from '../types';
import { cn, formatDate, getTierColor } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';

const TIER_ICONS: Record<Customer['tier'], string> = {
  bronze: '🥉',
  silver: '🥈',
  gold: '🥇',
  platinum: '💎',
};

const TIER_THRESHOLDS = [
  { tier: 'bronze', min: 0, max: 499, color: 'bg-amber-600/20 text-amber-600' },
  { tier: 'silver', min: 500, max: 1999, color: 'bg-slate-400/20 text-slate-400' },
  { tier: 'gold', min: 2000, max: 4999, color: 'bg-amber-400/20 text-amber-400' },
  { tier: 'platinum', min: 5000, max: Infinity, color: 'bg-cyan-400/20 text-cyan-400' },
];

function CustomerDetailModal({ customer, onClose }: { customer: Customer | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { money } = useFmt();
  const orders = useStore((s) => s.orders);
  if (!customer) return null;

  const customerOrders = orders.filter(
    (o) => o.customerPhone === customer.phone || o.customerName === customer.name
  );

  const tierConfig = TIER_THRESHOLDS.find((t) => t.tier === customer.tier);
  const nextTier = TIER_THRESHOLDS.find((t) => t.min > customer.loyaltyPoints);
  const progress = nextTier
    ? Math.min(100, ((customer.loyaltyPoints - (tierConfig?.min || 0)) / ((nextTier.min || 1) - (tierConfig?.min || 0))) * 100)
    : 100;

  return (
    <Modal isOpen onClose={onClose} title={customer.name} size="lg">
      <div className="space-y-5">
        {/* Profile */}
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-brand-400 to-amber-400 flex items-center justify-center text-2xl font-bold text-white shadow-lg">
            {customer.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-white">{customer.name}</h2>
              <span className="text-xl">{TIER_ICONS[customer.tier]}</span>
            </div>
            <p className="text-sm text-slate-400">{t(`customers.${customer.tier}`)} Member</p>
            <p className="text-xs text-slate-500">Joined {formatDate(customer.createdAt)}</p>
          </div>
        </div>

        {/* Contact */}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800/50 rounded-xl p-3 flex items-center gap-2">
            <Phone size={14} className="text-slate-500" />
            <span className="text-sm text-slate-200">{customer.phone}</span>
          </div>
          {customer.email && (
            <div className="bg-slate-800/50 rounded-xl p-3 flex items-center gap-2">
              <Mail size={14} className="text-slate-500" />
              <span className="text-sm text-slate-200 truncate">{customer.email}</span>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          <div className="glass-card p-3 text-center">
            <ShoppingBag size={16} className="text-blue-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-white">{customer.totalOrders}</p>
            <p className="text-xs text-slate-400">Orders</p>
          </div>
          <div className="glass-card p-3 text-center">
            <TrendingUp size={16} className="text-brand-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-white">{money(customer.totalSpent)}</p>
            <p className="text-xs text-slate-400">Total Spent</p>
          </div>
          <div className="glass-card p-3 text-center">
            <Star size={16} className="text-amber-400 mx-auto mb-1" />
            <p className="text-xl font-bold text-white">{customer.loyaltyPoints.toLocaleString()}</p>
            <p className="text-xs text-slate-400">Points</p>
          </div>
        </div>

        {/* Loyalty Progress */}
        <div>
          <div className="flex justify-between text-xs text-slate-400 mb-2">
            <span>{customer.loyaltyPoints.toLocaleString()} pts</span>
            {nextTier && <span>Next: {nextTier.tier} at {nextTier.min.toLocaleString()} pts</span>}
          </div>
          <div className="h-2 bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-brand-500 to-amber-400 transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Recent Orders */}
        {customerOrders.length > 0 && (
          <div>
            <p className="text-sm font-semibold text-slate-300 mb-3">Recent Orders</p>
            <div className="space-y-2 max-h-40 overflow-y-auto scrollbar-thin">
              {customerOrders.slice(0, 5).map((order) => (
                <div key={order.id} className="flex items-center justify-between text-sm py-1.5 border-b border-slate-800/40 last:border-0">
                  <div>
                    <p className="font-mono text-xs text-slate-400">{order.orderNumber}</p>
                    <p className="text-xs text-slate-500">{order.items.length} items · {formatDate(order.createdAt)}</p>
                  </div>
                  <span className="font-semibold text-white">{money(order.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function AddCustomerModal({ onClose }: { onClose: () => void }) {
  const { t } = useTranslation();
  const addCustomer = useStore((s) => s.addCustomer);
  const [form, setForm] = useState({ name: '', phone: '', email: '' });

  return (
    <Modal
      isOpen
      onClose={onClose}
      title="Add Customer"
      size="sm"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button
            className="btn-primary"
            onClick={() => { if (form.name && form.phone) { addCustomer(form); onClose(); } }}
          >
            {t('common.save')}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('customers.name')}</label>
          <input className="input-field" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('customers.phone')}</label>
          <input className="input-field" value={form.phone} onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))} placeholder="+966 55 000 0000" />
        </div>
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">{t('customers.email')}</label>
          <input type="email" className="input-field" value={form.email} onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))} placeholder="optional@email.com" />
        </div>
      </div>
    </Modal>
  );
}

export function Customers() {
  const { t } = useTranslation();
  const { money } = useFmt();
  const customers = useStore((s) => s.customers);
  const [search, setSearch] = useState('');
  const [tierFilter, setTierFilter] = useState('all');
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [showAdd, setShowAdd] = useState(false);

  const filtered = useMemo(() => {
    return customers
      .filter((c) => {
        const matchSearch =
          !search ||
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.phone.includes(search) ||
          c.email?.toLowerCase().includes(search.toLowerCase());
        const matchTier = tierFilter === 'all' || c.tier === tierFilter;
        return matchSearch && matchTier;
      })
      .sort((a, b) => b.loyaltyPoints - a.loyaltyPoints);
  }, [customers, search, tierFilter]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('customers.title')}
        subtitle={`${customers.length} registered customers`}
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> Add Customer
          </button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <SearchInput value={search} onChange={setSearch} className="w-full sm:w-64" />
        <div className="flex items-center gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800/60 overflow-x-auto">
          {['all', 'platinum', 'gold', 'silver', 'bronze'].map((tier) => (
            <button
              key={tier}
              onClick={() => setTierFilter(tier)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                tierFilter === tier ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {tier === 'all' ? 'All' : `${TIER_ICONS[tier as Customer['tier']]} ${tier}`}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No customers found" icon={<Crown size={32} />} />
      ) : (
        <div className="glass-card overflow-hidden">
          <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="border-b border-slate-800/60">
                {['Customer', 'Phone', 'Tier', 'Points', 'Orders', 'Spent', 'Last Order'].map((h) => (
                  <th key={h} className="text-left py-3 px-4 text-xs font-medium text-slate-500">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {filtered.map((customer) => (
                <tr
                  key={customer.id}
                  className="hover:bg-slate-800/30 cursor-pointer transition-colors"
                  onClick={() => setSelectedCustomer(customer)}
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-400 to-amber-400 flex items-center justify-center text-sm font-bold text-white flex-shrink-0">
                        {customer.name.charAt(0)}
                      </div>
                      <div>
                        <p className="font-medium text-slate-200">{customer.name}</p>
                        {customer.email && <p className="text-xs text-slate-500 truncate max-w-32">{customer.email}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-400">{customer.phone}</td>
                  <td className="py-3 px-4">
                    <span className={cn('badge capitalize', getTierColor(customer.tier))}>
                      {TIER_ICONS[customer.tier]} {customer.tier}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-semibold text-amber-400">{customer.loyaltyPoints.toLocaleString()}</span>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{customer.totalOrders}</td>
                  <td className="py-3 px-4 font-semibold text-white">{money(customer.totalSpent)}</td>
                  <td className="py-3 px-4 text-slate-400 text-xs">
                    {customer.lastOrderAt ? formatDate(customer.lastOrderAt) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      <CustomerDetailModal customer={selectedCustomer} onClose={() => setSelectedCustomer(null)} />
      {showAdd && <AddCustomerModal onClose={() => setShowAdd(false)} />}
    </div>
  );
}
