import { ReactNode } from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '../../lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  change?: number;
  changeLabel?: string;
  icon: ReactNode;
  iconColor?: string;
  suffix?: string;
}

export function StatCard({ title, value, change, changeLabel, icon, iconColor = 'text-brand-400', suffix }: StatCardProps) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <div className="stat-card group hover:border-slate-700/60 transition-all duration-200">
      <div className="flex items-start justify-between">
        <div className={cn('p-2.5 rounded-xl bg-slate-800/80 ring-1 ring-slate-700/50', iconColor)}>
          {icon}
        </div>
        {change !== undefined && (
          <div
            className={cn(
              'flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg',
              isPositive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
            )}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {Math.abs(change)}%
          </div>
        )}
      </div>
      <div>
        <p className="text-2xl font-bold text-white tracking-tight">
          {value}
          {suffix && <span className="text-sm font-normal text-slate-400 ml-1">{suffix}</span>}
        </p>
        <p className="text-sm text-slate-400">{title}</p>
      </div>
      {changeLabel && (
        <p className="text-xs text-slate-500">{changeLabel}</p>
      )}
    </div>
  );
}
