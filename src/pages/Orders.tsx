import { useState, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Plus, Eye, ChevronDown, Printer, XCircle, CheckCircle2,
  ArrowLeft, Trash2, Edit2, Minus, AlertCircle, UserPlus, User,
} from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import {
  Order, OrderStatus, OrderType, PaymentMethod,
  MenuItem, ModifierGroup, SelectedModifier, OrderItem, Customer,
} from '../types';
import { cn, getStatusColor, timeAgo, uuid } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';
import { getMenuItemDisplayPrice } from './Menu';

// ─── Cart types ────────────────────────────────────────────────────────────

interface CartEntry {
  cartId: string;
  menuItem: MenuItem;
  /** Effective per-unit price: absolute size price OR item.price */
  effectiveUnitPrice: number;
  quantity: number;
  /** All selected modifiers — absolute ones have isAbsolute:true */
  selectedModifiers: SelectedModifier[];
  notes: string;
}

// ─── Price calculation helpers ─────────────────────────────────────────────

/** Given the item and a set of groupId→optionId[] selections, compute prices */
function calcItemPrices(
  item: MenuItem,
  selections: Map<string, string[]>
): { effectiveBase: number; extrasTotal: number } {
  let effectiveBase = item.price;
  let extrasTotal = 0;

  for (const group of item.modifierGroups) {
    const sel = selections.get(group.id) || [];
    if (group.priceType === 'absolute') {
      // Single-select only; use first selection as the item's unit price
      if (sel.length > 0) {
        const opt = group.options.find((o) => o.id === sel[0]);
        if (opt) effectiveBase = opt.price;
      }
    } else {
      for (const optId of sel) {
        const opt = group.options.find((o) => o.id === optId);
        if (opt) extrasTotal += opt.price;
      }
    }
  }

  return { effectiveBase, extrasTotal };
}

// ─── Tier badge ───────────────────────────────────────────────────────────

function TierBadge({ tier }: { tier: Customer['tier'] }) {
  const styles = {
    bronze:   'bg-amber-900/40 text-amber-400 border-amber-700/40',
    silver:   'bg-slate-700/60 text-slate-300 border-slate-600/40',
    gold:     'bg-yellow-900/40 text-yellow-400 border-yellow-700/40',
    platinum: 'bg-sky-900/40 text-sky-300 border-sky-700/40',
  };
  return (
    <span className={cn('text-[10px] px-1.5 py-0.5 rounded-full border capitalize font-semibold', styles[tier])}>
      {tier}
    </span>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn('badge capitalize', getStatusColor(status))}>{status}</span>;
}

// ─── Item Config Panel ─────────────────────────────────────────────────────

function ItemConfigPanel({
  item,
  initial,
  onAdd,
  onBack,
}: {
  item: MenuItem;
  initial?: { modifiers: SelectedModifier[]; notes: string; qty: number };
  onAdd: (entry: Omit<CartEntry, 'cartId'>) => void;
  onBack: () => void;
}) {
  const { money } = useFmt();
  const [qty, setQty] = useState(initial?.qty || 1);
  const [notes, setNotes] = useState(initial?.notes || '');
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // groupId → optionId[]
  const [selections, setSelections] = useState<Map<string, string[]>>(() => {
    const map = new Map<string, string[]>();
    if (initial?.modifiers.length) {
      for (const m of initial.modifiers) {
        if (!map.has(m.groupId)) map.set(m.groupId, []);
        map.get(m.groupId)!.push(m.optionId);
      }
    } else {
      // Pre-select first option of each required single-select group
      for (const g of item.modifierGroups) {
        if (g.required && !g.multiSelect && g.options.length > 0) {
          map.set(g.id, [g.options[0].id]);
        }
      }
    }
    return map;
  });

  function toggleOption(group: ModifierGroup, optionId: string) {
    setSelections((prev) => {
      const map = new Map(prev);
      if (group.multiSelect) {
        const cur = map.get(group.id) || [];
        if (cur.includes(optionId)) {
          map.set(group.id, cur.filter((id) => id !== optionId));
        } else if (cur.length < group.maxSelect) {
          map.set(group.id, [...cur, optionId]);
        }
      } else {
        map.set(group.id, [optionId]);
      }
      return map;
    });
  }

  function getMissingRequired(): ModifierGroup[] {
    return item.modifierGroups.filter((g) => {
      if (!g.required) return false;
      const sel = selections.get(g.id) || [];
      return sel.length < (g.minSelect || 1);
    });
  }

  function isValid() {
    return getMissingRequired().length === 0;
  }

  const { effectiveBase, extrasTotal } = calcItemPrices(item, selections);
  const lineTotal = (effectiveBase + extrasTotal) * qty;

  function handleAdd() {
    setSubmitAttempted(true);
    if (!isValid()) return;

    const mods: SelectedModifier[] = [];
    for (const group of item.modifierGroups) {
      for (const optId of selections.get(group.id) || []) {
        const opt = group.options.find((o) => o.id === optId);
        if (opt) {
          mods.push({
            groupId: group.id, groupName: group.name, groupNameAr: group.nameAr,
            optionId: opt.id, optionName: opt.name, optionNameAr: opt.nameAr,
            price: opt.price,
            isAbsolute: group.priceType === 'absolute',
          });
        }
      }
    }

    onAdd({
      menuItem: item,
      effectiveUnitPrice: effectiveBase,
      quantity: qty,
      selectedModifiers: mods,
      notes,
    });
  }

  const missing = submitAttempted ? getMissingRequired() : [];
  const hasAbsoluteGroup = item.modifierGroups.some((g) => g.priceType === 'absolute');

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={onBack}
          className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors"
        >
          <ArrowLeft size={16} />
        </button>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-slate-100 truncate">{item.name}</p>
          <p className="text-xs text-slate-500">
            {hasAbsoluteGroup ? 'Select a size to set the price' : `Base: ${money(item.price)}`}
          </p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 scrollbar-thin pr-1">
        {item.modifierGroups.map((group) => {
          const sel = selections.get(group.id) || [];
          const isAbsolute = group.priceType === 'absolute';
          const isMissing = missing.some((g) => g.id === group.id);

          return (
            <div key={group.id}>
              <div className="flex items-center gap-2 mb-2">
                <span className={cn('text-xs font-semibold', isMissing ? 'text-red-400' : 'text-slate-300')}>
                  {group.name}
                </span>
                {group.required && (
                  <span className={cn(
                    'text-[10px] px-1.5 py-0.5 rounded-full',
                    isMissing
                      ? 'bg-red-500/20 text-red-400'
                      : 'bg-brand-500/20 text-brand-400'
                  )}>
                    Required
                  </span>
                )}
                {isAbsolute && (
                  <span className="text-[10px] text-brand-400/60 ml-auto">sets price</span>
                )}
                {group.multiSelect && !isAbsolute && (
                  <span className="text-[10px] text-slate-500 ml-auto">
                    {sel.length}/{group.maxSelect} selected
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                {group.options.map((opt) => {
                  const active = sel.includes(opt.id);
                  const disabled =
                    group.multiSelect && !active && sel.length >= group.maxSelect;
                  return (
                    <button
                      key={opt.id}
                      onClick={() => !disabled && toggleOption(group, opt.id)}
                      disabled={disabled}
                      className={cn(
                        'w-full flex items-center justify-between px-3 py-2.5 rounded-xl border text-sm transition-all',
                        active
                          ? 'bg-brand-500/15 border-brand-500/50 text-brand-300'
                          : disabled
                          ? 'bg-slate-800/20 border-slate-800/40 text-slate-600 cursor-not-allowed'
                          : isMissing
                          ? 'bg-slate-800/40 border-red-500/20 text-slate-300 hover:border-red-400/40'
                          : 'bg-slate-800/40 border-slate-700/40 text-slate-300 hover:border-slate-600/60'
                      )}
                    >
                      <div className="flex items-center gap-2">
                        <div className={cn(
                          'flex items-center justify-center flex-shrink-0',
                          'w-4 h-4 border-2 transition-colors',
                          group.multiSelect ? 'rounded-md' : 'rounded-full',
                          active ? 'border-brand-500 bg-brand-500' : 'border-slate-600'
                        )}>
                          {active && (
                            <div className={cn(
                              'bg-white',
                              group.multiSelect ? 'w-2 h-2 rounded-sm' : 'w-1.5 h-1.5 rounded-full'
                            )} />
                          )}
                        </div>
                        <span>{opt.name}</span>
                      </div>

                      {/* Price label */}
                      <span className={cn('text-xs font-medium', active ? 'text-brand-400' : 'text-slate-400')}>
                        {isAbsolute
                          ? money(opt.price)           // full price for this size
                          : opt.price > 0
                          ? `+${money(opt.price)}`     // extra cost
                          : <span className="text-slate-600">free</span>
                        }
                      </span>
                    </button>
                  );
                })}
              </div>

              {isMissing && (
                <p className="flex items-center gap-1 text-[11px] text-red-400 mt-1.5">
                  <AlertCircle size={10} /> Please select an option for "{group.name}"
                </p>
              )}
            </div>
          );
        })}

        {/* Notes */}
        <div>
          <label className="text-xs font-medium text-slate-400 mb-1.5 block">Special instructions</label>
          <textarea
            className="input-field resize-none text-sm"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="e.g. No onions, extra spicy…"
          />
        </div>
      </div>

      {/* Footer */}
      <div className="pt-4 border-t border-slate-800/60 mt-4">
        {/* Price breakdown */}
        <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
          <div className="space-y-0.5">
            {hasAbsoluteGroup && effectiveBase !== item.price && (
              <p>Size: <span className="text-slate-300">{money(effectiveBase)}</span></p>
            )}
            {extrasTotal > 0 && (
              <p>Extras: <span className="text-slate-300">+{money(extrasTotal)}</span></p>
            )}
          </div>
          <div className="text-right">
            <p className="text-base font-bold text-brand-400">{money(lineTotal)}</p>
            {qty > 1 && (
              <p className="text-[10px] text-slate-600">{money(effectiveBase + extrasTotal)} × {qty}</p>
            )}
          </div>
        </div>

        {/* Qty */}
        <div className="flex items-center gap-3 mb-3">
          <button
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            className="w-8 h-8 rounded-xl bg-slate-800 text-slate-200 hover:bg-slate-700 flex items-center justify-center transition-colors"
          >
            <Minus size={14} />
          </button>
          <span className="w-8 text-center font-bold text-white">{qty}</span>
          <button
            onClick={() => setQty((q) => q + 1)}
            className="w-8 h-8 rounded-xl bg-brand-500 text-white hover:bg-brand-600 flex items-center justify-center transition-colors"
          >
            <Plus size={14} />
          </button>
        </div>

        <button
          onClick={handleAdd}
          className="btn-primary w-full"
        >
          <CheckCircle2 size={14} />
          {initial ? 'Update Item' : 'Add to Order'}
        </button>
      </div>
    </div>
  );
}

// ─── Order Form Modal (create + edit) ─────────────────────────────────────

function OrderFormModal({
  mode,
  existingOrder,
  onClose,
}: {
  mode: 'create' | 'edit';
  existingOrder?: Order;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { money } = useFmt();
  const {
    menuItems, branches, activeBranchId, taxRate,
    addOrder, updateOrder, addNotification, validateCoupon,
    customers, addCustomer,
  } = useStore();

  // ── Order info ──────────────────────────────────────────────────────────
  const [type, setType] = useState<OrderType>(existingOrder?.type || 'dine-in');
  const [payment, setPayment] = useState<PaymentMethod>(existingOrder?.paymentMethod || 'cash');
  const [tableNumber, setTableNumber] = useState(existingOrder?.tableNumber || '');
  const [tableError, setTableError] = useState('');
  const [orderNotes, setOrderNotes] = useState(existingOrder?.notes || '');
  const [couponInput, setCouponInput] = useState(existingOrder?.couponCode || '');
  const [appliedCoupon, setAppliedCoupon] = useState<{ code: string; discount: number } | null>(
    existingOrder?.couponCode && existingOrder.couponDiscount != null
      ? { code: existingOrder.couponCode, discount: existingOrder.couponDiscount }
      : null
  );
  const [submitAttempted, setSubmitAttempted] = useState(false);

  // ── Customer picker ─────────────────────────────────────────────────────
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(() => {
    if (!existingOrder?.customerPhone) return null;
    return customers.find((c) => c.phone === existingOrder.customerPhone) ?? null;
  });
  const [customerSearch, setCustomerSearch] = useState(
    existingOrder?.customerName && !customers.find((c) => c.phone === existingOrder.customerPhone)
      ? existingOrder.customerName
      : ''
  );
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNewForm, setShowNewForm] = useState(false);
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustErrors, setNewCustErrors] = useState<{ name?: string; phone?: string }>({});
  const searchRef = useRef<HTMLInputElement>(null);

  const customerMatches = useMemo(() => {
    if (!customerSearch.trim()) return [];
    const q = customerSearch.toLowerCase();
    return customers.filter(
      (c) => c.name.toLowerCase().includes(q) || c.phone.includes(q)
    ).slice(0, 5);
  }, [customers, customerSearch]);

  function selectCustomer(c: Customer) {
    setSelectedCustomer(c);
    setCustomerSearch('');
    setShowDropdown(false);
    setShowNewForm(false);
  }

  function deselectCustomer() {
    setSelectedCustomer(null);
    setCustomerSearch('');
    setTimeout(() => searchRef.current?.focus(), 50);
  }

  async function handleCreateCustomer() {
    const errs: { name?: string; phone?: string } = {};
    if (!newCustName.trim()) errs.name = 'Name is required';
    if (!newCustPhone.trim()) errs.phone = 'Phone is required';
    setNewCustErrors(errs);
    if (Object.keys(errs).length) return;

    addCustomer({ name: newCustName.trim(), phone: newCustPhone.trim() });
    // find newly added customer (will be at end of array after state update in next tick)
    setTimeout(() => {
      const created = useStore.getState().customers.find((c) => c.phone === newCustPhone.trim());
      if (created) selectCustomer(created);
    }, 50);
    setShowNewForm(false);
    setNewCustName('');
    setNewCustPhone('');
    addNotification('Customer added!', 'success');
  }

  // Derived name/phone from selected customer or free text
  const effectiveCustomerName  = selectedCustomer?.name  ?? (showNewForm ? '' : customerSearch);
  const effectiveCustomerPhone = selectedCustomer?.phone ?? '';

  // ── Cart ────────────────────────────────────────────────────────────────
  const [cart, setCart] = useState<CartEntry[]>(() => {
    if (!existingOrder) return [];
    return existingOrder.items.map((item) => {
      const menuItem = menuItems.find((m) => m.id === item.menuItemId) || {
        id: item.menuItemId, name: item.menuItemName, nameAr: item.menuItemNameAr,
        price: item.unitPrice, categoryId: '', description: '', descriptionAr: '',
        isActive: true, isFeatured: false, preparationTime: 0, modifierGroups: [], tags: [],
      };
      return {
        cartId: item.id,
        menuItem,
        effectiveUnitPrice: item.unitPrice,
        quantity: item.quantity,
        selectedModifiers: item.selectedModifiers,
        notes: item.notes || '',
      };
    });
  });

  // ── Right-panel state ───────────────────────────────────────────────────
  const [configuringItem, setConfiguringItem] = useState<MenuItem | null>(null);
  const [editingCartId, setEditingCartId] = useState<string | null>(null);
  const [itemSearch, setItemSearch] = useState('');

  const branch = branches.find((b) => b.id === activeBranchId) || branches[0];
  const activeItems = menuItems.filter((m) => m.isActive);
  const filteredItems = useMemo(() => {
    if (!itemSearch) return activeItems;
    const q = itemSearch.toLowerCase();
    return activeItems.filter(
      (m) => m.name.toLowerCase().includes(q) || m.nameAr.includes(q)
    );
  }, [activeItems, itemSearch]);

  // ── Totals ──────────────────────────────────────────────────────────────
  const cartTotals = useMemo(() => {
    const subtotal = cart.reduce((sum, e) => {
      const extras = e.selectedModifiers
        .filter((m) => !m.isAbsolute)
        .reduce((s, m) => s + m.price, 0);
      return sum + (e.effectiveUnitPrice + extras) * e.quantity;
    }, 0);
    const discountAmt = appliedCoupon?.discount || 0;
    const taxable = Math.max(0, subtotal - discountAmt);
    const tax = Math.round(taxable * (taxRate / 100) * 100) / 100;
    const total = taxable + tax;
    return { subtotal, discountAmt, tax, total };
  }, [cart, appliedCoupon, taxRate]);

  // ── Cart actions ────────────────────────────────────────────────────────
  function handleItemClick(item: MenuItem) {
    if (item.modifierGroups.length > 0) {
      setConfiguringItem(item);
      setEditingCartId(null);
    } else {
      const existing = cart.find(
        (e) => e.menuItem.id === item.id && e.selectedModifiers.length === 0
      );
      if (existing) {
        setCart((prev) =>
          prev.map((e) =>
            e.cartId === existing.cartId ? { ...e, quantity: e.quantity + 1 } : e
          )
        );
      } else {
        setCart((prev) => [...prev, {
          cartId: uuid(), menuItem: item,
          effectiveUnitPrice: item.price,
          quantity: 1, selectedModifiers: [], notes: '',
        }]);
      }
    }
  }

  function handleEditCartEntry(entry: CartEntry) {
    setConfiguringItem(entry.menuItem);
    setEditingCartId(entry.cartId);
  }

  function handleAddFromPanel(entry: Omit<CartEntry, 'cartId'>) {
    if (editingCartId) {
      setCart((prev) =>
        prev.map((e) =>
          e.cartId === editingCartId
            ? { ...e, ...entry }
            : e
        )
      );
    } else {
      setCart((prev) => [...prev, { ...entry, cartId: uuid() }]);
    }
    setConfiguringItem(null);
    setEditingCartId(null);
  }

  function removeFromCart(cartId: string) {
    setCart((prev) => prev.filter((e) => e.cartId !== cartId));
  }

  function updateCartQty(cartId: string, delta: number) {
    setCart((prev) =>
      prev.map((e) =>
        e.cartId === cartId ? { ...e, quantity: Math.max(1, e.quantity + delta) } : e
      )
    );
  }

  // ── Coupon ──────────────────────────────────────────────────────────────
  function applyCoupon() {
    if (!couponInput.trim()) return;
    const coupon = validateCoupon(couponInput.trim(), cartTotals.subtotal);
    if (!coupon) {
      addNotification('Invalid or expired coupon code', 'error');
      return;
    }
    let discount =
      coupon.type === 'percentage'
        ? (cartTotals.subtotal * coupon.value) / 100
        : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);
    discount = Math.round(discount * 100) / 100;
    setAppliedCoupon({ code: coupon.code, discount });
    addNotification(`Coupon applied — ${money(discount)} off!`, 'success');
  }

  function removeCoupon() {
    setAppliedCoupon(null);
    setCouponInput('');
  }

  // ── Submit ──────────────────────────────────────────────────────────────
  function handleSubmit() {
    setSubmitAttempted(true);

    let valid = true;
    if (type === 'dine-in' && !tableNumber.trim()) {
      setTableError('Table number is required for dine-in');
      valid = false;
    } else {
      setTableError('');
    }
    if (cart.length === 0) {
      addNotification('Please add at least one item', 'error');
      valid = false;
    }
    if (!valid) return;

    const items: OrderItem[] = cart.map((entry) => {
      const modifiersPrice = entry.selectedModifiers
        .filter((m) => !m.isAbsolute)
        .reduce((s, m) => s + m.price, 0);
      return {
        id: entry.cartId,
        menuItemId: entry.menuItem.id,
        menuItemName: entry.menuItem.name,
        menuItemNameAr: entry.menuItem.nameAr,
        quantity: entry.quantity,
        unitPrice: entry.effectiveUnitPrice,
        modifiersPrice,
        totalPrice: (entry.effectiveUnitPrice + modifiersPrice) * entry.quantity,
        selectedModifiers: entry.selectedModifiers,
        notes: entry.notes || undefined,
      };
    });

    const { subtotal, discountAmt, tax, total } = cartTotals;
    const payload = {
      type, items, subtotal,
      discount: discountAmt, tax, total,
      paymentMethod: payment,
      customerName: effectiveCustomerName || undefined,
      customerPhone: effectiveCustomerPhone || undefined,
      tableNumber: type === 'dine-in' ? tableNumber || undefined : undefined,
      notes: orderNotes || undefined,
      couponCode: appliedCoupon?.code,
      couponDiscount: appliedCoupon?.discount,
    };

    if (mode === 'create') {
      addOrder({ ...payload, branchId: branch.id, branchName: branch.name, status: 'pending', paymentStatus: 'unpaid' });
      addNotification('Order created!', 'success');
    } else if (existingOrder) {
      updateOrder(existingOrder.id, payload);
      addNotification('Order updated!', 'success');
    }
    onClose();
  }

  const editingEntry = editingCartId ? cart.find((e) => e.cartId === editingCartId) : null;
  const cartEmpty = submitAttempted && cart.length === 0;

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={mode === 'create' ? t('orders.newOrder') : `Edit Order ${existingOrder?.orderNumber}`}
      size="xl"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn-primary" onClick={handleSubmit} disabled={cart.length === 0}>
            <CheckCircle2 size={14} />
            {mode === 'create'
              ? `Create Order (${money(cartTotals.total)})`
              : `Save Changes (${money(cartTotals.total)})`}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 min-h-[480px]">
        {/* ── Left: details + cart ─────────────────────────── */}
        <div className="flex flex-col gap-4">
          {/* Order type */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-2 block">{t('orders.type')}</label>
            <div className="flex gap-2">
              {(['dine-in', 'takeaway', 'delivery'] as OrderType[]).map((tp) => (
                <button
                  key={tp}
                  onClick={() => setType(tp)}
                  className={cn(
                    'flex-1 py-2 rounded-xl text-xs font-semibold border transition-all capitalize',
                    type === tp
                      ? 'bg-brand-500/15 border-brand-500/50 text-brand-400'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-slate-200'
                  )}
                >
                  {tp === 'dine-in' ? 'Dine-in' : tp === 'takeaway' ? 'Takeaway' : 'Delivery'}
                </button>
              ))}
            </div>
          </div>

          {/* Customer picker */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Customer</label>

            {selectedCustomer ? (
              /* Selected customer card */
              <div className="flex items-center gap-3 bg-brand-500/10 border border-brand-500/30 rounded-xl px-3 py-2.5">
                <div className="w-8 h-8 rounded-full bg-brand-500/20 flex items-center justify-center flex-shrink-0">
                  <User size={14} className="text-brand-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-semibold text-slate-100">{selectedCustomer.name}</span>
                    <TierBadge tier={selectedCustomer.tier} />
                  </div>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-slate-400">
                    <span>{selectedCustomer.phone}</span>
                    <span>⭐ {selectedCustomer.loyaltyPoints.toLocaleString()} pts</span>
                  </div>
                </div>
                <button
                  onClick={deselectCustomer}
                  className="p-1 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-400/10 transition-colors flex-shrink-0"
                  title="Remove customer"
                >
                  <XCircle size={14} />
                </button>
              </div>
            ) : showNewForm ? (
              /* Inline new-customer form */
              <div className="border border-slate-700/60 rounded-xl p-3 space-y-2.5 bg-slate-800/30">
                <p className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                  <UserPlus size={12} /> New Customer
                </p>
                <div>
                  <input
                    className={cn('input-field text-sm', newCustErrors.name && 'border-red-500/50')}
                    value={newCustName}
                    onChange={(e) => { setNewCustName(e.target.value); setNewCustErrors((p) => ({ ...p, name: '' })); }}
                    placeholder="Full name *"
                    autoFocus
                  />
                  {newCustErrors.name && (
                    <p className="flex items-center gap-1 text-[11px] text-red-400 mt-1">
                      <AlertCircle size={10} /> {newCustErrors.name}
                    </p>
                  )}
                </div>
                <div>
                  <input
                    className={cn('input-field text-sm', newCustErrors.phone && 'border-red-500/50')}
                    value={newCustPhone}
                    onChange={(e) => { setNewCustPhone(e.target.value); setNewCustErrors((p) => ({ ...p, phone: '' })); }}
                    placeholder="Phone *"
                    onKeyDown={(e) => e.key === 'Enter' && handleCreateCustomer()}
                  />
                  {newCustErrors.phone && (
                    <p className="flex items-center gap-1 text-[11px] text-red-400 mt-1">
                      <AlertCircle size={10} /> {newCustErrors.phone}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handleCreateCustomer}
                    className="btn-primary flex-1 text-xs py-1.5"
                  >
                    <CheckCircle2 size={12} /> Save Customer
                  </button>
                  <button
                    onClick={() => { setShowNewForm(false); setNewCustErrors({}); }}
                    className="btn-secondary text-xs py-1.5 px-3"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              /* Search input + dropdown */
              <div className="relative">
                <input
                  ref={searchRef}
                  className="input-field pr-9 text-sm"
                  value={customerSearch}
                  onChange={(e) => { setCustomerSearch(e.target.value); setShowDropdown(true); }}
                  onFocus={() => customerSearch && setShowDropdown(true)}
                  onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
                  placeholder="Search by name or phone…"
                />
                <button
                  onMouseDown={(e) => { e.preventDefault(); setShowNewForm(true); setCustomerSearch(''); setShowDropdown(false); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded-lg text-slate-400 hover:text-brand-400 transition-colors"
                  title="New customer"
                >
                  <UserPlus size={14} />
                </button>

                {showDropdown && customerMatches.length > 0 && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700/60 rounded-xl shadow-xl overflow-hidden">
                    {customerMatches.map((c) => (
                      <button
                        key={c.id}
                        onMouseDown={(e) => { e.preventDefault(); selectCustomer(c); }}
                        className="w-full flex items-center gap-3 px-3 py-2.5 hover:bg-slate-800/80 transition-colors text-left"
                      >
                        <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center flex-shrink-0">
                          <User size={12} className="text-slate-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-sm font-medium text-slate-200">{c.name}</span>
                            <TierBadge tier={c.tier} />
                          </div>
                          <span className="text-xs text-slate-500">{c.phone}</span>
                        </div>
                        <span className="text-[10px] text-slate-500 flex-shrink-0">
                          ⭐ {c.loyaltyPoints.toLocaleString()}
                        </span>
                      </button>
                    ))}
                    <button
                      onMouseDown={(e) => { e.preventDefault(); setShowNewForm(true); setCustomerSearch(''); setShowDropdown(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-800/80 transition-colors text-left border-t border-slate-800/60"
                    >
                      <UserPlus size={12} className="text-brand-400 flex-shrink-0" />
                      <span className="text-xs text-brand-400 font-medium">Create new customer</span>
                    </button>
                  </div>
                )}

                {showDropdown && customerSearch.trim() && customerMatches.length === 0 && (
                  <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700/60 rounded-xl shadow-xl overflow-hidden">
                    <button
                      onMouseDown={(e) => { e.preventDefault(); setShowNewForm(true); setNewCustName(customerSearch); setCustomerSearch(''); setShowDropdown(false); }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 hover:bg-slate-800/80 transition-colors text-left"
                    >
                      <UserPlus size={12} className="text-brand-400 flex-shrink-0" />
                      <span className="text-xs text-brand-400 font-medium">
                        Create "{customerSearch}" as new customer
                      </span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {type === 'dine-in' && (
            <div>
              <label className={cn(
                'text-xs font-medium mb-1.5 block',
                tableError ? 'text-red-400' : 'text-slate-400'
              )}>
                Table Number <span className="text-red-400">*</span>
              </label>
              <input
                className={cn('input-field', tableError && 'border-red-500/50')}
                value={tableNumber}
                onChange={(e) => { setTableNumber(e.target.value); if (e.target.value.trim()) setTableError(''); }}
                placeholder="e.g. T-05"
              />
              {tableError && (
                <p className="flex items-center gap-1 text-[11px] text-red-400 mt-1.5">
                  <AlertCircle size={10} /> {tableError}
                </p>
              )}
            </div>
          )}

          {/* Payment */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-2 block">{t('orders.payment')}</label>
            <div className="flex gap-2">
              {(['cash', 'card', 'online'] as PaymentMethod[]).map((m) => (
                <button
                  key={m}
                  onClick={() => setPayment(m)}
                  className={cn(
                    'flex-1 py-2 rounded-xl text-xs font-semibold border transition-all capitalize',
                    payment === m
                      ? 'bg-brand-500/15 border-brand-500/50 text-brand-400'
                      : 'bg-slate-800/50 border-slate-700/50 text-slate-400 hover:text-slate-200'
                  )}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Order notes */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Order Notes</label>
            <textarea className="input-field resize-none" rows={2} value={orderNotes} onChange={(e) => setOrderNotes(e.target.value)} placeholder="Special instructions…" />
          </div>

          {/* Coupon */}
          <div>
            <label className="text-xs font-medium text-slate-400 mb-1.5 block">Coupon Code</label>
            {appliedCoupon ? (
              <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-3 py-2">
                <CheckCircle2 size={14} className="text-emerald-400 flex-shrink-0" />
                <span className="text-sm font-medium text-emerald-300 flex-1">
                  {appliedCoupon.code} — {money(appliedCoupon.discount)} off
                </span>
                <button onClick={removeCoupon} className="text-slate-500 hover:text-red-400 transition-colors">
                  <XCircle size={14} />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  className="input-field flex-1"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="SAVE10"
                  onKeyDown={(e) => e.key === 'Enter' && applyCoupon()}
                />
                <button
                  onClick={applyCoupon}
                  disabled={!couponInput.trim() || cart.length === 0}
                  className="btn-secondary disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Apply
                </button>
              </div>
            )}
          </div>

          {/* Cart */}
          <div className="flex-1 min-h-0">
            <p className={cn(
              'text-xs font-semibold mb-2',
              cartEmpty ? 'text-red-400' : 'text-slate-400'
            )}>
              Cart ({cart.length} item{cart.length !== 1 ? 's' : ''})
              {cartEmpty && ' — add at least one item'}
            </p>
            {cart.length === 0 ? (
              <div className={cn(
                'text-center py-6 text-xs border border-dashed rounded-xl',
                cartEmpty
                  ? 'text-red-400/60 border-red-500/30'
                  : 'text-slate-600 border-slate-800/60'
              )}>
                Select items from the menu →
              </div>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto scrollbar-thin pr-1">
                {cart.map((entry) => {
                  const extras = entry.selectedModifiers
                    .filter((m) => !m.isAbsolute)
                    .reduce((s, m) => s + m.price, 0);
                  const lineTotal = (entry.effectiveUnitPrice + extras) * entry.quantity;
                  // Size name if absolute
                  const sizeMod = entry.selectedModifiers.find((m) => m.isAbsolute);
                  return (
                    <div key={entry.cartId} className="bg-slate-800/40 rounded-xl p-3 flex items-start gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-slate-200 truncate">
                          {entry.menuItem.name}
                          {sizeMod && (
                            <span className="text-slate-500 font-normal"> · {sizeMod.optionName}</span>
                          )}
                        </p>
                        {entry.selectedModifiers.filter((m) => !m.isAbsolute).length > 0 && (
                          <p className="text-xs text-slate-500 mt-0.5 truncate">
                            +{entry.selectedModifiers.filter((m) => !m.isAbsolute).map((m) => m.optionName).join(', ')}
                          </p>
                        )}
                        {entry.notes && (
                          <p className="text-xs text-amber-400/80 mt-0.5 truncate">📝 {entry.notes}</p>
                        )}
                        <p className="text-xs font-semibold text-brand-400 mt-1">{money(lineTotal)}</p>
                      </div>
                      <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                        <div className="flex items-center gap-1">
                          <button
                            onClick={() => updateCartQty(entry.cartId, -1)}
                            className="w-5 h-5 rounded bg-slate-700 text-slate-300 hover:bg-slate-600 flex items-center justify-center"
                          >
                            <Minus size={10} />
                          </button>
                          <span className="w-5 text-center text-xs font-bold text-white">{entry.quantity}</span>
                          <button
                            onClick={() => updateCartQty(entry.cartId, 1)}
                            className="w-5 h-5 rounded bg-slate-700 text-slate-300 hover:bg-slate-600 flex items-center justify-center"
                          >
                            <Plus size={10} />
                          </button>
                        </div>
                        <div className="flex items-center gap-0.5">
                          {entry.menuItem.modifierGroups.length > 0 && (
                            <button
                              onClick={() => handleEditCartEntry(entry)}
                              className="p-1 rounded text-slate-500 hover:text-blue-400 transition-colors"
                              title="Edit options"
                            >
                              <Edit2 size={11} />
                            </button>
                          )}
                          <button
                            onClick={() => removeFromCart(entry.cartId)}
                            className="p-1 rounded text-slate-500 hover:text-red-400 transition-colors"
                          >
                            <Trash2 size={11} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Totals */}
          {cart.length > 0 && (
            <div className="bg-slate-800/50 rounded-xl p-3 space-y-1.5 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Subtotal</span><span>{money(cartTotals.subtotal)}</span>
              </div>
              {appliedCoupon && (
                <div className="flex justify-between text-emerald-400">
                  <span>Discount ({appliedCoupon.code})</span>
                  <span>−{money(appliedCoupon.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-400">
                <span>Tax ({taxRate}%)</span><span>{money(cartTotals.tax)}</span>
              </div>
              <div className="flex justify-between font-bold text-sm pt-1.5 border-t border-slate-700/60">
                <span className="text-white">Total</span>
                <span className="text-brand-400">{money(cartTotals.total)}</span>
              </div>
            </div>
          )}
        </div>

        {/* ── Right: menu grid or item config ──────────────── */}
        <div className="flex flex-col h-full">
          {configuringItem ? (
            <ItemConfigPanel
              item={configuringItem}
              initial={
                editingEntry
                  ? {
                      modifiers: editingEntry.selectedModifiers,
                      notes: editingEntry.notes,
                      qty: editingEntry.quantity,
                    }
                  : undefined
              }
              onAdd={handleAddFromPanel}
              onBack={() => { setConfiguringItem(null); setEditingCartId(null); }}
            />
          ) : (
            <>
              <label className="text-xs font-medium text-slate-400 mb-2 block">Menu</label>
              <SearchInput value={itemSearch} onChange={setItemSearch} className="mb-3" />
              <div className="flex-1 overflow-y-auto space-y-2 scrollbar-thin pr-1">
                {filteredItems.length === 0 ? (
                  <div className="text-center py-8 text-slate-600 text-xs">No items found</div>
                ) : (
                  filteredItems.map((item) => {
                    const inCart = cart.filter((e) => e.menuItem.id === item.id);
                    const totalQty = inCart.reduce((s, e) => s + e.quantity, 0);
                    const { prefix, price } = getMenuItemDisplayPrice(item);
                    return (
                      <button
                        key={item.id}
                        onClick={() => handleItemClick(item)}
                        className={cn(
                          'w-full flex items-center gap-3 p-3 rounded-xl border transition-all text-left',
                          totalQty > 0
                            ? 'bg-brand-500/10 border-brand-500/40'
                            : 'bg-slate-800/40 border-slate-700/40 hover:border-slate-600/60'
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg bg-slate-700/80 flex items-center justify-center text-slate-400 flex-shrink-0 text-sm">
                          🍽️
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate">{item.name}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-xs text-brand-400 font-semibold">
                              {prefix && <span className="text-slate-500 font-normal text-[10px]">{prefix}</span>}
                              {money(price)}
                            </span>
                            {item.modifierGroups.length > 0 && (
                              <span className="text-[10px] text-slate-500">
                                {item.modifierGroups.some((g) => g.priceType === 'absolute')
                                  ? 'choose size'
                                  : `${item.modifierGroups.length} option${item.modifierGroups.length > 1 ? 's' : ''}`}
                              </span>
                            )}
                          </div>
                        </div>
                        {totalQty > 0 && (
                          <span className="w-6 h-6 rounded-full bg-brand-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {totalQty}
                          </span>
                        )}
                      </button>
                    );
                  })
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </Modal>
  );
}

// ─── Order Detail Modal ────────────────────────────────────────────────────

const STATUS_STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'ready', 'delivered'];

function OrderDetailModal({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { t } = useTranslation();
  const { money } = useFmt();
  const updateOrderStatus = useStore((s) => s.updateOrderStatus);

  if (!order) return null;
  const currentStep = STATUS_STEPS.indexOf(order.status);
  const nextStatus =
    order.status !== 'delivered' && order.status !== 'cancelled'
      ? STATUS_STEPS[currentStep + 1]
      : null;

  return (
    <Modal
      isOpen={!!order}
      onClose={onClose}
      title={`${t('orders.orderNumber')}${order.orderNumber}`}
      size="lg"
      footer={
        <div className="flex items-center gap-3 w-full justify-between">
          <button className="btn-secondary gap-2">
            <Printer size={14} /> {t('orders.printReceipt')}
          </button>
          {nextStatus && (
            <button
              className="btn-primary"
              onClick={() => { updateOrderStatus(order.id, nextStatus); onClose(); }}
            >
              <CheckCircle2 size={14} />
              Move to {nextStatus.charAt(0).toUpperCase() + nextStatus.slice(1)}
            </button>
          )}
        </div>
      }
    >
      <div className="space-y-5">
        {/* Status steps */}
        <div className="flex items-center gap-1">
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex items-center flex-1">
              <div className={cn(
                'flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold flex-shrink-0 transition-all',
                i < currentStep ? 'bg-brand-500 text-white' :
                i === currentStep ? 'bg-brand-500 text-white ring-2 ring-brand-400/40' :
                'bg-slate-800 text-slate-500'
              )}>
                {i < currentStep ? <CheckCircle2 size={12} /> : i + 1}
              </div>
              {i < STATUS_STEPS.length - 1 && (
                <div className={cn('flex-1 h-0.5 mx-1', i < currentStep ? 'bg-brand-500' : 'bg-slate-800')} />
              )}
            </div>
          ))}
        </div>
        <div className="flex gap-1 text-[10px] text-slate-500">
          {STATUS_STEPS.map((step) => (
            <div key={step} className="flex-1 capitalize text-center">{step}</div>
          ))}
        </div>

        {/* Info grid */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { label: 'Customer', value: order.customerName || '—' },
            { label: 'Phone',    value: order.customerPhone || '—' },
            { label: 'Type',     value: order.type },
            { label: 'Table',    value: order.tableNumber || '—' },
            { label: 'Payment',  value: `${order.paymentMethod} · ${order.paymentStatus}` },
            { label: 'Branch',   value: order.branchName },
          ].map(({ label, value }) => (
            <div key={label} className="bg-slate-800/50 rounded-xl p-3">
              <p className="text-xs text-slate-500 mb-1">{label}</p>
              <p className="text-sm font-medium text-slate-200 capitalize">{value}</p>
            </div>
          ))}
        </div>

        {/* Items */}
        <div>
          <p className="text-sm font-semibold text-slate-300 mb-3">{t('orders.items')}</p>
          <div className="space-y-2">
            {order.items.map((item) => {
              const sizeMod = item.selectedModifiers.find((m) => m.isAbsolute);
              const extras = item.selectedModifiers.filter((m) => !m.isAbsolute);
              return (
                <div key={item.id} className="flex items-start justify-between gap-3 py-2 border-b border-slate-800/40 last:border-0">
                  <div className="flex-1">
                    <p className="text-sm text-slate-200 font-medium">
                      {item.quantity}× {item.menuItemName}
                      {sizeMod && <span className="text-slate-400 font-normal"> ({sizeMod.optionName})</span>}
                    </p>
                    {extras.length > 0 && (
                      <p className="text-xs text-slate-500 mt-0.5">
                        +{extras.map((m) => m.optionName).join(', ')}
                        {item.modifiersPrice > 0 && (
                          <span className="text-slate-600"> (+{money(item.modifiersPrice * item.quantity)})</span>
                        )}
                      </p>
                    )}
                    {item.notes && <p className="text-xs text-amber-400 mt-0.5">📝 {item.notes}</p>}
                  </div>
                  <span className="text-sm font-semibold text-white">{money(item.totalPrice)}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Totals */}
        <div className="bg-slate-800/50 rounded-xl p-4 space-y-2">
          {[
            { label: t('orders.subtotal'), value: money(order.subtotal) },
            ...(order.discount > 0
              ? [{ label: `${t('orders.discount')} (${order.couponCode || ''})`, value: `−${money(order.discount)}` }]
              : []),
            { label: `${t('orders.tax')} (15%)`, value: money(order.tax) },
          ].map(({ label, value }) => (
            <div key={label} className="flex justify-between text-sm">
              <span className="text-slate-400">{label}</span>
              <span className="text-slate-200">{value}</span>
            </div>
          ))}
          <div className="flex justify-between text-base font-bold pt-2 border-t border-slate-700/60">
            <span className="text-white">{t('orders.grandTotal')}</span>
            <span className="text-brand-400">{money(order.total)}</span>
          </div>
        </div>
      </div>
    </Modal>
  );
}

// ─── Orders Page ─────────────────────────────────────────────────────────────

const ALL_STATUSES = ['all', 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

export function Orders() {
  const { t } = useTranslation();
  const { money } = useFmt();
  const { orders, updateOrderStatus } = useStore();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [editingOrder, setEditingOrder] = useState<Order | null>(null);
  const [showNewOrder, setShowNewOrder] = useState(false);
  const [cancelTarget, setCancelTarget] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      const matchSearch =
        !search ||
        o.orderNumber.toLowerCase().includes(search.toLowerCase()) ||
        o.customerName?.toLowerCase().includes(search.toLowerCase()) ||
        o.customerPhone?.includes(search);
      const matchStatus = statusFilter === 'all' || o.status === statusFilter;
      const matchType   = typeFilter === 'all'   || o.type   === typeFilter;
      return matchSearch && matchStatus && matchType;
    });
  }, [orders, search, statusFilter, typeFilter]);

  const canEdit = (o: Order) => !['delivered', 'cancelled'].includes(o.status);

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('orders.title')}
        subtitle={`${orders.length} total orders`}
        actions={
          <button className="btn-primary" onClick={() => setShowNewOrder(true)}>
            <Plus size={16} /> {t('orders.newOrder')}
          </button>
        }
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <SearchInput value={search} onChange={setSearch} className="w-full sm:w-64" />

        <div className="flex items-center gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800/60 overflow-x-auto">
          {ALL_STATUSES.map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize whitespace-nowrap',
                statusFilter === s ? 'bg-brand-500 text-white shadow-sm' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-900/60 rounded-xl border border-slate-800/60">
          {['all', 'dine-in', 'takeaway', 'delivery'].map((tp) => (
            <button
              key={tp}
              onClick={() => setTypeFilter(tp)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium transition-all capitalize',
                typeFilter === tp ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-slate-200'
              )}
            >
              {tp}
            </button>
          ))}
        </div>
      </div>

      {/* Orders list */}
      {filtered.length === 0 ? (
        <EmptyState title="No orders found" description="Try adjusting your filters" />
      ) : (
        <div className="space-y-2">
          {filtered.map((order) => (
            <div key={order.id} className="glass-card-hover overflow-hidden">
              <div
                className="flex items-center gap-4 p-4 cursor-pointer"
                onClick={() => setExpandedId(expandedId === order.id ? null : order.id)}
              >
                <div className="flex-shrink-0">
                  <p className="font-mono text-xs text-slate-400">{order.orderNumber}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{timeAgo(order.createdAt)}</p>
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 truncate">
                    {order.customerName || 'Guest'}
                  </p>
                  <p className="text-xs text-slate-500">{order.items.length} items · {order.branchName}</p>
                </div>

                <div className="hidden sm:flex items-center gap-1.5">
                  {order.type === 'dine-in'  && <span className="badge-blue">🍽️ Dine-in {order.tableNumber}</span>}
                  {order.type === 'takeaway' && <span className="badge-yellow">📦 Takeaway</span>}
                  {order.type === 'delivery' && <span className="badge-purple">🚚 Delivery</span>}
                </div>

                <OrderStatusBadge status={order.status} />

                <div className="text-right flex-shrink-0">
                  <p className="text-sm font-bold text-white">{money(order.total)}</p>
                  <p className={cn('text-xs', order.paymentStatus === 'paid' ? 'text-emerald-400' : 'text-amber-400')}>
                    {order.paymentStatus}
                  </p>
                </div>

                <div className="flex items-center gap-1 flex-shrink-0" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 transition-colors"
                    onClick={() => setSelectedOrder(order)}
                    title="View details"
                  >
                    <Eye size={14} />
                  </button>
                  {canEdit(order) && (
                    <button
                      className="p-1.5 rounded-lg text-slate-400 hover:text-amber-400 hover:bg-amber-400/10 transition-colors"
                      onClick={() => setEditingOrder(order)}
                      title="Edit order"
                    >
                      <Edit2 size={14} />
                    </button>
                  )}
                  {canEdit(order) && (
                    <button
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                      onClick={() => setCancelTarget(order.id)}
                      title="Cancel order"
                    >
                      <XCircle size={14} />
                    </button>
                  )}
                  <ChevronDown
                    size={14}
                    className={cn('text-slate-500 transition-transform', expandedId === order.id && 'rotate-180')}
                  />
                </div>
              </div>

              {expandedId === order.id && (
                <div className="border-t border-slate-800/60 px-4 py-3 flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-slate-500">Quick update:</span>
                  {STATUS_STEPS.filter((s) => s !== order.status).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateOrderStatus(order.id, s)}
                      className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-medium transition-all capitalize border border-slate-700/50"
                    >
                      → {s}
                    </button>
                  ))}
                  {canEdit(order) && (
                    <button
                      onClick={() => setCancelTarget(order.id)}
                      className="px-3 py-1 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-all border border-red-500/30"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {showNewOrder && (
        <OrderFormModal mode="create" onClose={() => setShowNewOrder(false)} />
      )}
      {editingOrder && (
        <OrderFormModal
          mode="edit"
          existingOrder={editingOrder}
          onClose={() => setEditingOrder(null)}
        />
      )}
      <OrderDetailModal order={selectedOrder} onClose={() => setSelectedOrder(null)} />
      <ConfirmDialog
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        onConfirm={() => {
          if (cancelTarget) { updateOrderStatus(cancelTarget, 'cancelled'); setCancelTarget(null); }
        }}
        title="Cancel Order"
        message="Are you sure you want to cancel this order?"
      />
    </div>
  );
}
