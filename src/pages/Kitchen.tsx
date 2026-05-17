import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Clock, CheckCircle2, ChefHat, RefreshCw, Zap } from 'lucide-react';
import { useStore } from '../store';
import { Order, OrderStatus } from '../types';
import { cn, formatTime } from '../lib/utils';

const KITCHEN_STATUSES: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready'];

const STATUS_CONFIG: Record<string, { labelKey: string; color: string; bg: string; next?: OrderStatus; nextKey?: string }> = {
  pending:   { labelKey: 'kitchen.statusNew',       color: 'text-amber-400',   bg: 'bg-amber-500/10 border-amber-500/30',   next: 'confirmed', nextKey: 'kitchen.confirm' },
  confirmed: { labelKey: 'kitchen.statusConfirmed',  color: 'text-blue-400',    bg: 'bg-blue-500/10 border-blue-500/30',     next: 'preparing', nextKey: 'kitchen.startCooking' },
  preparing: { labelKey: 'kitchen.statusCooking',    color: 'text-purple-400',  bg: 'bg-purple-500/10 border-purple-500/30', next: 'ready',     nextKey: 'kitchen.markReadyBtn' },
  ready:     { labelKey: 'kitchen.statusReady',      color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/30', next: 'delivered', nextKey: 'kitchen.markDelivered' },
};

function KitchenTicket({ order, onUpdate }: { order: Order; onUpdate: (id: string, status: OrderStatus) => void }) {
  const { t } = useTranslation();
  const config = STATUS_CONFIG[order.status];
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      const ms = Date.now() - new Date(order.createdAt).getTime();
      setElapsed(Math.floor(ms / 60000));
    }, 10000);
    setElapsed(Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000));
    return () => clearInterval(interval);
  }, [order.createdAt]);

  const isUrgent = elapsed > 20 && order.status !== 'ready';

  return (
    <div className={cn(
      'glass-card border-t-4 flex flex-col gap-3 p-4 animate-bounce-in transition-all',
      order.status === 'pending' ? 'border-t-amber-500' :
      order.status === 'confirmed' ? 'border-t-blue-500' :
      order.status === 'preparing' ? 'border-t-purple-500' :
      'border-t-emerald-500',
      isUrgent && 'ring-1 ring-red-500/40'
    )}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <p className="font-mono text-sm font-bold text-white">{order.orderNumber}</p>
          <p className="text-xs text-slate-400 mt-0.5">{formatTime(order.createdAt)}</p>
        </div>
        <div className="text-right">
          <span className={cn('badge', config?.bg, config?.color)}>
            {config?.labelKey ? t(config.labelKey) : ''}
          </span>
          <div className={cn('flex items-center justify-end gap-1 mt-1 text-xs', isUrgent ? 'text-red-400' : 'text-slate-400')}>
            <Clock size={11} />
            <span>{elapsed}m {isUrgent && '⚠️'}</span>
          </div>
        </div>
      </div>

      {/* Order info */}
      <div className="flex gap-2 flex-wrap">
        {order.type === 'dine-in' && order.tableNumber && (
          <span className="badge-blue text-xs">{t('kitchen.table')} {order.tableNumber}</span>
        )}
        {order.type === 'takeaway' && <span className="badge-yellow text-xs">{t('kitchen.takeaway')}</span>}
        {order.type === 'delivery' && <span className="badge-purple text-xs">{t('kitchen.delivery')}</span>}
        {order.customerName && (
          <span className="text-xs text-slate-400">{order.customerName}</span>
        )}
      </div>

      {/* Items */}
      <div className="space-y-2 flex-1">
        {order.items.map((item) => (
          <div key={item.id} className="bg-slate-800/60 rounded-lg px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-md bg-brand-500/20 text-brand-400 text-xs font-bold flex items-center justify-center flex-shrink-0">
                {item.quantity}
              </span>
              <span className="text-sm font-medium text-slate-100">{item.menuItemName}</span>
            </div>
            {(item.selectedModifiers?.length ?? 0) > 0 && (
              <p className="text-xs text-slate-500 mt-1 ml-8">
                + {item.selectedModifiers.map((m) => m.optionName).join(', ')}
              </p>
            )}
            {item.notes && (
              <p className="text-xs text-amber-400 mt-1 ml-8">📝 {item.notes}</p>
            )}
          </div>
        ))}
      </div>

      {order.notes && (
        <p className="text-xs text-amber-400 bg-amber-500/10 rounded-lg px-3 py-2 border border-amber-500/20">
          📝 {order.notes}
        </p>
      )}

      {/* Action */}
      {config?.next && (
        <button
          onClick={() => onUpdate(order.id, config.next!)}
          className={cn(
            'w-full py-2.5 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-95',
            order.status === 'preparing'
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20'
              : order.status === 'pending'
              ? 'bg-amber-500 hover:bg-amber-600 text-white shadow-lg shadow-amber-500/20'
              : 'bg-blue-500 hover:bg-blue-600 text-white shadow-lg shadow-blue-500/20'
          )}
        >
          <CheckCircle2 size={15} />
          {config.nextKey ? t(config.nextKey) : ''}
        </button>
      )}
    </div>
  );
}

export function Kitchen() {
  const { t } = useTranslation();
  const { orders, updateOrderStatus } = useStore();
  const [lastUpdate, setLastUpdate] = useState(new Date());
  const [sound, setSound] = useState(true);

  const kitchenOrders = orders.filter((o) => KITCHEN_STATUSES.includes(o.status));

  const columns = {
    pending:   kitchenOrders.filter((o) => o.status === 'pending'),
    confirmed: kitchenOrders.filter((o) => o.status === 'confirmed'),
    preparing: kitchenOrders.filter((o) => o.status === 'preparing'),
    ready:     kitchenOrders.filter((o) => o.status === 'ready'),
  };

  const handleUpdate = (id: string, status: OrderStatus) => {
    updateOrderStatus(id, status);
    setLastUpdate(new Date());
  };

  const columnConfigs = [
    { key: 'pending',   labelKey: 'kitchen.colNewOrders', color: 'text-amber-400',   count: columns.pending.length },
    { key: 'confirmed', labelKey: 'kitchen.colConfirmed', color: 'text-blue-400',    count: columns.confirmed.length },
    { key: 'preparing', labelKey: 'kitchen.colInKitchen', color: 'text-purple-400',  count: columns.preparing.length },
    { key: 'ready',     labelKey: 'kitchen.colReady',     color: 'text-emerald-400', count: columns.ready.length },
  ];

  return (
    <div className="animate-fade-in h-full">
      {/* Kitchen Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 flex items-center justify-center flex-shrink-0">
            <ChefHat size={20} className="text-brand-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">{t('kitchen.title')}</h1>
            <p className="text-slate-400 text-sm">{kitchenOrders.length} {t('kitchen.activeTickets')}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {t('kitchen.live')} · {t('kitchen.updated')} {formatTime(lastUpdate)}
          </div>
          <button
            onClick={() => setSound(!sound)}
            className={cn('px-3 py-1.5 rounded-xl text-xs font-medium border transition-all flex items-center gap-1.5', sound ? 'bg-brand-500/15 border-brand-500/30 text-brand-400' : 'bg-slate-800 border-slate-700 text-slate-400')}
          >
            <Zap size={12} /> {sound ? t('kitchen.soundOn') : t('kitchen.soundOff')}
          </button>
          <button
            onClick={() => setLastUpdate(new Date())}
            className="p-2 rounded-xl bg-slate-800/60 border border-slate-700/50 text-slate-400 hover:text-white transition-all"
          >
            <RefreshCw size={14} />
          </button>
        </div>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-5">
        {columnConfigs.map(({ key, labelKey, color, count }) => (
          <div key={key} className="glass-card p-3 text-center">
            <p className={cn('text-2xl font-bold', color)}>{count}</p>
            <p className="text-xs text-slate-400">{t(labelKey)}</p>
          </div>
        ))}
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 md:h-[calc(100vh-18rem)] md:overflow-hidden">
        {columnConfigs.map(({ key, labelKey, color, count }) => {
          const colOrders = columns[key as keyof typeof columns];
          return (
            <div key={key} className="flex flex-col gap-3 overflow-hidden min-h-0">
              {/* Column Header */}
              <div className="flex items-center justify-between px-1 flex-shrink-0">
                <div className="flex items-center gap-2">
                  <div className={cn('w-2 h-2 rounded-full', key === 'pending' ? 'bg-amber-400' : key === 'confirmed' ? 'bg-blue-400' : key === 'preparing' ? 'bg-purple-400' : 'bg-emerald-400')} />
                  <span className={cn('text-sm font-semibold', color)}>{t(labelKey)}</span>
                </div>
                {count > 0 && (
                  <span className="w-5 h-5 rounded-full bg-slate-700 text-slate-300 text-xs font-bold flex items-center justify-center">
                    {count}
                  </span>
                )}
              </div>

              {/* Tickets */}
              <div className="flex-1 overflow-y-auto min-h-0 space-y-3 scrollbar-thin pb-2">
                {colOrders.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-32 text-slate-600 border border-dashed border-slate-800 rounded-2xl">
                    <ChefHat size={24} className="mb-2 opacity-30" />
                    <p className="text-xs">{t('kitchen.noTickets')}</p>
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <KitchenTicket key={order.id} order={order} onUpdate={handleUpdate} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
