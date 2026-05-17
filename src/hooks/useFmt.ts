import { useStore } from '../store';
import { formatCurrency } from '../lib/utils';

export function useFmt() {
  const currency = useStore((s) => s.currency);
  return {
    money: (amount: number) => formatCurrency(amount, currency),
  };
}
