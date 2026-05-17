import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { TrendingUp, ShoppingBag, Users, Clock, ArrowRight, Star, ChefHat, CheckCircle2 } from 'lucide-react';
import { useStore } from '../store';
import { StatCard } from '../components/ui/StatCard';
import { PageHeader } from '../components/ui/PageHeader';
import { getStatusColor, timeAgo } from '../lib/utils';
import { cn } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';
import { useNavigate } from 'react-router-dom';

export function Dashboard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { money } = useFmt();
  const orders = useStore((s) => s.orders);
  const customers = useStore((s) => s.customers);

  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const todayOrders = orders.filter((o) => new Date(o.createdAt) >= today);
    const todayRevenue = todayOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);
    const activeOrders = orders.filter((o) => ['pending', 'confirmed', 'preparing'].includes(o.status));

    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayOrders = orders.filter((o) => {
      const d = new Date(o.createdAt);
      return d >= yesterday && d < today;
    });
    const yesterdayRevenue = yesterdayOrders.filter((o) => o.paymentStatus === 'paid').reduce((s, o) => s + o.total, 0);

    const revenueChange = yesterdayRevenue
      ? Math.round(((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100) : 0;
    const ordersChange = yesterdayOrders.length
      ? Math.round(((todayOrders.length - yesterdayOrders.length) / yesterdayOrders.length) * 100) : 0;

    // Top items (all time)
    const itemCounts: Record<string, { name: string; count: number; revenue: number }> = {};
    orders.forEach((o) => {
      o.items.forEach((item) => {
        if (!itemCounts[item.menuItemId])
          itemCounts[item.menuItemId] = { name: item.menuItemName, count: 0, revenue: 0 };
        itemCounts[item.menuItemId].count += item.quantity;
        itemCounts[item.menuItemId].revenue += item.totalPrice;
      });
    });
    const topItems = Object.values(itemCounts).sort((a, b) => b.count - a.count).slice(0, 5);

    return { todayRevenue, todayOrders: todayOrders.length, activeOrders, revenueChange, ordersChange, topItems };
  }, [orders]);

  const recentOrders = orders.slice(0, 8);

  const STATUS_DOT: Record<string, string> = {
    pending:   'bg-amber-400',
    confirmed: 'bg-blue-400',
    preparing: 'bg-purple-400',
    ready:     'bg-emerald-400',
  };

  return (
    <div className="animate-fade-in">
      <PageHeader title={t('dashboard.title')} subtitle={t('dashboard.subtitle')} />

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          title={t('dashboard.todayRevenue')}
          value={money(stats.todayRevenue)}
          change={stats.revenueChange}
          changeLabel={t('dashboard.vsYesterday')}
          icon={<TrendingUp size={18} />}
          iconColor="text-brand-400"
        />
        <StatCard
          title={t('dashboard.todayOrders')}
          value={stats.todayOrders}
          change={stats.ordersChange}
          changeLabel={t('dashboard.vsYesterday')}
          icon={<ShoppingBag size={18} />}
          iconColor="text-blue-400"
        />
        <StatCard
          title={t('dashboard.activeOrders')}
          value={stats.activeOrders.length}
          icon={<Clock size={18} />}
          iconColor="text-amber-400"
        />
        <StatCard
          title={t('dashboard.totalCustomers')}
          value={customers.length}
          icon={<Users size={18} />}
          iconColor="text-purple-400"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Active Orders */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <ChefHat size={15} className="text-amber-400" />
              {t('dashboard.activeOrders')}
            </h2>
            <button
              onClick={() => navigate('/kitchen')}
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
            >
              {t('common.viewAll')} <ArrowRight size={12} />
            </button>
          </div>
          {stats.activeOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-32 text-slate-600">
              <CheckCircle2 size={28} className="mb-2 opacity-30" />
              <p className="text-xs">{t('common.noData')}</p>
            </div>
          ) : (
            <div className="space-y-2">
              {stats.activeOrders.slice(0, 6).map((order) => (
                <div key={order.id} className="flex items-center gap-3 py-2 border-b border-slate-800/40 last:border-0">
                  <span className={cn('w-2 h-2 rounded-full flex-shrink-0', STATUS_DOT[order.status] || 'bg-slate-500')} />
                  <span className="font-mono text-xs text-slate-400 flex-shrink-0">{order.orderNumber}</span>
                  <span className="text-xs text-slate-300 flex-1 truncate">{order.customerName || '—'}</span>
                  <span className={cn('badge text-[10px]', getStatusColor(order.status))}>
                    {t(`orders.${order.status}`)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Top Items */}
        <div className="xl:col-span-2 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-300 flex items-center gap-2">
              <Star size={14} className="text-amber-400" />
              {t('dashboard.topItems')}
            </h2>
            <button
              onClick={() => navigate('/analytics')}
              className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
            >
              {t('common.viewAll')} <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-3">
            {stats.topItems.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-8">{t('common.noData')}</p>
            ) : stats.topItems.map((item, index) => (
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
                        style={{ width: `${(item.count / (stats.topItems[0]?.count || 1)) * 100}%` }}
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
      </div>

      {/* Recent Orders */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-300">{t('dashboard.recentOrders')}</h2>
          <button
            onClick={() => navigate('/orders')}
            className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
          >
            {t('common.viewAll')} <ArrowRight size={12} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm min-w-[480px]">
            <thead>
              <tr className="border-b border-slate-800/60">
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500 ps-0">{t('orders.orderNumber')}</th>
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500 hidden sm:table-cell">{t('orders.customer')}</th>
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500 hidden md:table-cell">{t('orders.type')}</th>
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500">{t('orders.status')}</th>
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500">{t('orders.total')}</th>
                <th className="text-start py-2 px-3 text-xs font-medium text-slate-500 pe-0 hidden sm:table-cell">{t('orders.time')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/40">
              {recentOrders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-2.5 px-3 ps-0">
                    <span className="font-mono text-xs text-slate-400">{order.orderNumber}</span>
                  </td>
                  <td className="py-2.5 px-3 hidden sm:table-cell">
                    <span className="text-slate-200">{order.customerName || '—'}</span>
                  </td>
                  <td className="py-2.5 px-3 hidden md:table-cell">
                    <span className="badge-blue text-xs">
                      {order.type === 'dine-in' ? t('orders.dineIn') : order.type === 'takeaway' ? t('orders.takeaway') : t('orders.delivery')}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className={cn('badge', getStatusColor(order.status))}>
                      {t(`orders.${order.status}`)}
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-semibold text-white">{money(order.total)}</span>
                  </td>
                  <td className="py-2.5 px-3 pe-0 text-slate-400 text-xs hidden sm:table-cell">
                    {timeAgo(order.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
