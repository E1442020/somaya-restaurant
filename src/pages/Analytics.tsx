import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, ShoppingBag, Users, DollarSign, Star } from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from 'recharts';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { StatCard } from '../components/ui/StatCard';
import { cn } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';

const COLORS = ['#f97316', '#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444'];

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b', confirmed: '#3b82f6', preparing: '#8b5cf6',
  ready: '#10b981', delivered: '#64748b', cancelled: '#ef4444',
};

function Tooltip_({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string; color: string }[]; label?: string }) {
  const { money } = useFmt();
  if (!active || !payload?.length) return null;
  return (
    <div className="glass-card p-3 shadow-xl text-xs min-w-[120px]">
      <p className="text-slate-400 mb-2 font-medium">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span className="text-slate-400">{p.name}</span>
          </span>
          <span className="font-semibold text-white">
            {p.value > 100 && p.name.toLowerCase().includes('rev') ? money(p.value) : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

const PERIODS = ['today', 'week', 'month', 'year'] as const;
type Period = typeof PERIODS[number];

export function Analytics() {
  const { t } = useTranslation();
  const { money } = useFmt();
  const { orders, customers } = useStore();
  const [period, setPeriod] = useState<Period>('week');

  const data = useMemo(() => {
    const now = new Date();
    const daysMap: Record<Period, number> = { today: 1, week: 7, month: 30, year: 365 };
    const days = daysMap[period];

    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const periodOrders = orders.filter((o) => new Date(o.createdAt) >= startDate);

    // Revenue by day (cap at 30 points for year view)
    const pointCount = period === 'year' ? 12 : Math.min(days, 30);
    const revenueByDay = Array.from({ length: pointCount }, (_, i) => {
      const d = new Date(startDate);
      if (period === 'year') {
        d.setMonth(d.getMonth() + i);
      } else {
        d.setDate(d.getDate() + i);
      }
      const next = new Date(d);
      if (period === 'year') next.setMonth(next.getMonth() + 1);
      else next.setDate(next.getDate() + 1);

      const dayOrders = periodOrders.filter((o) => {
        const od = new Date(o.createdAt);
        return od >= d && od < next;
      });
      const revenue = dayOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
      return {
        date: period === 'today'
          ? d.toLocaleTimeString('en-US', { hour: '2-digit' })
          : period === 'year'
          ? d.toLocaleDateString('en-US', { month: 'short' })
          : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        revenue: Math.round(revenue),
        orders: dayOrders.length,
      };
    });

    // Totals
    const totalRevenue = periodOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
    const totalOrders = periodOrders.length;
    const avgOrder = totalOrders ? totalRevenue / totalOrders : 0;

    // By type
    const byType: Record<string, number> = {};
    periodOrders.forEach((o) => { byType[o.type] = (byType[o.type] || 0) + o.total; });
    const revenueByType = Object.entries(byType).map(([type, value]) => ({
      type: type === 'dine-in' ? t('orders.dineIn') : type === 'takeaway' ? t('orders.takeaway') : t('orders.delivery'),
      value: Math.round(value),
    }));

    // By branch
    const byBranch: Record<string, { name: string; revenue: number; orders: number }> = {};
    periodOrders.forEach((o) => {
      if (!byBranch[o.branchId]) byBranch[o.branchId] = { name: o.branchName, revenue: 0, orders: 0 };
      byBranch[o.branchId].revenue += o.total;
      byBranch[o.branchId].orders += 1;
    });
    const revenueByBranch = Object.values(byBranch)
      .sort((a, b) => b.revenue - a.revenue)
      .map((b) => ({ ...b, revenue: Math.round(b.revenue) }));

    // Orders by status
    const byStatus: Record<string, number> = {};
    periodOrders.forEach((o) => { byStatus[o.status] = (byStatus[o.status] || 0) + 1; });
    const ordersByStatus = Object.entries(byStatus).map(([status, count]) => ({ status, count }));

    // Peak hours
    const hourCounts: Record<number, number> = {};
    periodOrders.forEach((o) => {
      const h = new Date(o.createdAt).getHours();
      hourCounts[h] = (hourCounts[h] || 0) + 1;
    });
    const peakHours = Array.from({ length: 24 }, (_, h) => ({
      hour: `${h.toString().padStart(2, '0')}:00`,
      orders: hourCounts[h] || 0,
    }));

    // Top items
    const itemCounts: Record<string, { name: string; count: number; revenue: number }> = {};
    periodOrders.forEach((o) => {
      o.items.forEach((item) => {
        if (!itemCounts[item.menuItemId])
          itemCounts[item.menuItemId] = { name: item.menuItemName, count: 0, revenue: 0 };
        itemCounts[item.menuItemId].count += item.quantity;
        itemCounts[item.menuItemId].revenue += item.totalPrice;
      });
    });
    const topItems = Object.values(itemCounts).sort((a, b) => b.count - a.count).slice(0, 8);

    return { totalRevenue, totalOrders, avgOrder, revenueByDay, revenueByType, revenueByBranch, ordersByStatus, peakHours, topItems };
  }, [orders, period, t]);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('analytics.title')}
        actions={
          <div className="flex items-center gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800/60">
            {PERIODS.map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all',
                  period === p ? 'bg-brand-500 text-white' : 'text-slate-400 hover:text-slate-200'
                )}
              >
                {t(`analytics.${p}`)}
              </button>
            ))}
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
        <StatCard title={t('analytics.revenue')} value={money(data.totalRevenue)} icon={<DollarSign size={18} />} iconColor="text-brand-400" />
        <StatCard title={t('analytics.orders')} value={data.totalOrders} icon={<ShoppingBag size={18} />} iconColor="text-blue-400" />
        <StatCard title={t('analytics.avgOrder')} value={money(data.avgOrder)} icon={<TrendingUp size={18} />} iconColor="text-emerald-400" />
        <StatCard title={t('analytics.customers')} value={customers.length} icon={<Users size={18} />} iconColor="text-purple-400" />
      </div>

      {/* Revenue Trend */}
      <div className="glass-card p-5 mb-4">
        <h2 className="text-sm font-semibold text-slate-300 mb-4">{t('analytics.revenueTrend')}</h2>
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={data.revenueByDay} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
            <defs>
              <linearGradient id="gradRev" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f97316" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#f97316" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gradOrd" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
            <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} width={55} />
            <Tooltip content={<Tooltip_ />} />
            <Area type="monotone" dataKey="revenue" name={t('analytics.revenue')} stroke="#f97316" strokeWidth={2} fill="url(#gradRev)" />
            <Area type="monotone" dataKey="orders" name={t('analytics.orders')} stroke="#3b82f6" strokeWidth={2} fill="url(#gradOrd)" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Row 2: Type pie + Status bar + Branch bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Revenue by Type */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">{t('dashboard.revenueByType')}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <PieChart>
              <Pie data={data.revenueByType} dataKey="value" nameKey="type" cx="50%" cy="45%" outerRadius={70} innerRadius={35} paddingAngle={3}>
                {data.revenueByType.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
              </Pie>
              <Tooltip content={<Tooltip_ />} />
              <Legend iconType="circle" iconSize={8} formatter={(v) => <span style={{ color: '#94a3b8', fontSize: 11 }}>{v}</span>} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Orders by Status */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">{t('dashboard.ordersByStatus')}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.ordersByStatus} margin={{ top: 5, right: 5, left: -20, bottom: 5 }}>
              <XAxis dataKey="status" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <Tooltip content={<Tooltip_ />} />
              <Bar dataKey="count" name={t('analytics.orders')} radius={[4, 4, 0, 0]}>
                {data.ordersByStatus.map((entry, i) => (
                  <Cell key={i} fill={STATUS_COLORS[entry.status] || '#64748b'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Branch Performance */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">{t('analytics.topBranches')}</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.revenueByBranch} layout="vertical" margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <XAxis type="number" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} width={80} />
              <Tooltip content={<Tooltip_ />} />
              <Bar dataKey="revenue" name={t('analytics.revenue')} fill="#f97316" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Row 3: Top Items + Peak Hours */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Top Items */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4 flex items-center gap-2">
            <Star size={14} className="text-amber-400" />
            {t('dashboard.topItems')}
          </h2>
          <div className="space-y-3">
            {data.topItems.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-6">{t('common.noData')}</p>
            ) : data.topItems.map((item, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-lg bg-slate-800/80 flex items-center justify-center text-xs font-bold text-slate-400 flex-shrink-0">
                  {index + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">{item.name}</p>
                  <div className="flex items-center gap-2 mt-0.5">
                    <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full bg-brand-500"
                        style={{ width: `${(item.count / (data.topItems[0]?.count || 1)) * 100}%` }}
                      />
                    </div>
                    <span className="text-xs text-slate-400 flex-shrink-0">{item.count} {t('dashboard.sold')}</span>
                  </div>
                </div>
                <span className="text-sm font-semibold text-brand-400 flex-shrink-0">{money(item.revenue)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Peak Hours */}
        <div className="glass-card p-5">
          <h2 className="text-sm font-semibold text-slate-300 mb-4">{t('analytics.peakHours')}</h2>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={data.peakHours} margin={{ top: 5, right: 5, left: 5, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="hour" tick={{ fontSize: 9, fill: '#64748b' }} axisLine={false} tickLine={false} interval={3} />
              <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} width={28} />
              <Tooltip content={<Tooltip_ />} />
              <Line type="monotone" dataKey="orders" name={t('analytics.orders')} stroke="#8b5cf6" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
