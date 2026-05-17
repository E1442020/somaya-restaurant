import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Plus, Edit2, Trash2, Star, ToggleLeft, ToggleRight,
  UtensilsCrossed, Clock, Flame, ChevronDown, ChevronUp, AlertCircle,
  DollarSign, PlusCircle,
} from 'lucide-react';
import { useStore } from '../store';
import { PageHeader } from '../components/ui/PageHeader';
import { SearchInput } from '../components/ui/SearchInput';
import { Modal } from '../components/ui/Modal';
import { ConfirmDialog } from '../components/ui/ConfirmDialog';
import { EmptyState } from '../components/ui/EmptyState';
import { MenuItem, Category, ModifierGroup, ModifierOption } from '../types';
import { cn, uuid } from '../lib/utils';
import { useFmt } from '../hooks/useFmt';

export const CATEGORIES: Category[] = [
  { id: 'cat-1', name: 'Grills',       nameAr: 'مشويات',         icon: '🥩', sortOrder: 1, isActive: true },
  { id: 'cat-2', name: 'Appetizers',   nameAr: 'مقبلات',         icon: '🫕', sortOrder: 2, isActive: true },
  { id: 'cat-3', name: 'Main Dishes',  nameAr: 'أطباق رئيسية',   icon: '🍲', sortOrder: 3, isActive: true },
  { id: 'cat-4', name: 'Drinks',       nameAr: 'مشروبات',         icon: '🥤', sortOrder: 4, isActive: true },
  { id: 'cat-5', name: 'Desserts',     nameAr: 'حلويات',          icon: '🍮', sortOrder: 5, isActive: true },
];

// Returns the lowest price to display for a menu item card
export function getMenuItemDisplayPrice(item: MenuItem): { prefix: string; price: number } {
  const absGroup = item.modifierGroups.find((g) => g.priceType === 'absolute');
  if (absGroup && absGroup.options.length > 0) {
    const min = Math.min(...absGroup.options.map((o) => o.price));
    return { prefix: 'from ', price: min };
  }
  return { prefix: '', price: item.price };
}

// ─── Form validation types ────────────────────────────────────────────────

interface FormErrors {
  name?: string;
  price?: string;
  groups?: Record<string, string>;
}

// ─── MenuItemForm ─────────────────────────────────────────────────────────

function MenuItemForm({
  item,
  onClose,
  onSave,
}: {
  item?: MenuItem;
  onClose: () => void;
  onSave: (data: Omit<MenuItem, 'id'>) => void;
}) {
  const { t } = useTranslation();
  const { money } = useFmt();
  const [form, setForm] = useState<Omit<MenuItem, 'id'>>({
    categoryId:       item?.categoryId || CATEGORIES[0].id,
    name:             item?.name || '',
    nameAr:           item?.nameAr || '',
    description:      item?.description || '',
    descriptionAr:    item?.descriptionAr || '',
    price:            item?.price || 0,
    isActive:         item?.isActive ?? true,
    isFeatured:       item?.isFeatured ?? false,
    preparationTime:  item?.preparationTime || 15,
    modifierGroups:   item?.modifierGroups || [],
    tags:             item?.tags || [],
    calories:         item?.calories,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [showModifiers, setShowModifiers] = useState(!!item?.modifierGroups?.length);

  // ── Validation ─────────────────────────────────────────────────────────
  function validate(): FormErrors {
    const errs: FormErrors = {};

    if (!form.name.trim()) {
      errs.name = 'Item name is required';
    }

    const hasAbsoluteGroup = form.modifierGroups.some((g) => g.priceType === 'absolute');
    if (!hasAbsoluteGroup && (form.price <= 0 || isNaN(form.price))) {
      errs.price = 'Price must be greater than 0';
    }

    const groupErrors: Record<string, string> = {};
    for (const g of form.modifierGroups) {
      if (!g.name.trim()) {
        groupErrors[g.id] = 'Group name is required';
      } else if (g.options.length === 0) {
        groupErrors[g.id] = 'Add at least one option';
      } else {
        const emptyOption = g.options.find((o) => !o.name.trim());
        if (emptyOption) groupErrors[g.id] = 'All option names are required';

        if (g.priceType === 'absolute') {
          const zeroPrice = g.options.find((o) => o.price <= 0);
          if (zeroPrice) groupErrors[g.id] = 'All option prices must be greater than 0';
        }
      }
    }
    if (Object.keys(groupErrors).length) errs.groups = groupErrors;

    return errs;
  }

  function handleSave() {
    const errs = validate();
    if (Object.keys(errs).length > 0 || Object.keys(errs.groups || {}).length > 0) {
      setErrors(errs);
      setShowModifiers(true);
      return;
    }
    onSave(form);
  }

  function clearError(field: keyof FormErrors) {
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  }

  function clearGroupError(groupId: string) {
    setErrors((prev) => {
      const groups = { ...prev.groups };
      delete groups[groupId];
      return { ...prev, groups };
    });
  }

  // ── Modifier group helpers ─────────────────────────────────────────────
  function addModifierGroup() {
    const group: ModifierGroup = {
      id: uuid(), name: '', nameAr: '',
      required: false, multiSelect: false,
      minSelect: 0, maxSelect: 1,
      options: [],
      priceType: 'relative',
    };
    setForm((f) => ({ ...f, modifierGroups: [...f.modifierGroups, group] }));
    setShowModifiers(true);
  }

  function updateGroup(groupId: string, updates: Partial<ModifierGroup>) {
    setForm((f) => ({
      ...f,
      modifierGroups: f.modifierGroups.map((g) => (g.id === groupId ? { ...g, ...updates } : g)),
    }));
    clearGroupError(groupId);
  }

  function removeGroup(groupId: string) {
    setForm((f) => ({ ...f, modifierGroups: f.modifierGroups.filter((g) => g.id !== groupId) }));
    clearGroupError(groupId);
  }

  function addOption(groupId: string) {
    const option: ModifierOption = { id: uuid(), name: '', nameAr: '', price: 0 };
    setForm((f) => ({
      ...f,
      modifierGroups: f.modifierGroups.map((g) =>
        g.id === groupId ? { ...g, options: [...g.options, option] } : g
      ),
    }));
  }

  function updateOption(groupId: string, optionId: string, updates: Partial<ModifierOption>) {
    setForm((f) => ({
      ...f,
      modifierGroups: f.modifierGroups.map((g) =>
        g.id === groupId
          ? { ...g, options: g.options.map((o) => (o.id === optionId ? { ...o, ...updates } : o)) }
          : g
      ),
    }));
    clearGroupError(groupId);
  }

  function removeOption(groupId: string, optionId: string) {
    setForm((f) => ({
      ...f,
      modifierGroups: f.modifierGroups.map((g) =>
        g.id === groupId ? { ...g, options: g.options.filter((o) => o.id !== optionId) } : g
      ),
    }));
  }

  const hasAbsoluteGroup = form.modifierGroups.some((g) => g.priceType === 'absolute');

  const Field = ({
    label, error, hint, children,
  }: { label: string; error?: string; hint?: string; children: React.ReactNode }) => (
    <div>
      <label className="text-xs font-medium text-slate-400 mb-1.5 block">{label}</label>
      {children}
      {hint && !error && <p className="text-[10px] text-slate-500 mt-1">{hint}</p>}
      {error && (
        <p className="flex items-center gap-1 text-[11px] text-red-400 mt-1">
          <AlertCircle size={10} /> {error}
        </p>
      )}
    </div>
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={item ? 'Edit Menu Item' : t('menu.addItem')}
      size="xl"
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>{t('common.cancel')}</button>
          <button className="btn-primary" onClick={handleSave}>
            {t('common.save')}
          </button>
        </>
      }
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* ── Left: Basic Info ─────────────────────────── */}
        <div className="space-y-4">
          <Field label={`${t('menu.name')} *`} error={errors.name}>
            <input
              className={cn('input-field', errors.name && 'border-red-500/60 focus:border-red-400')}
              value={form.name}
              onChange={(e) => { setForm((f) => ({ ...f, name: e.target.value })); clearError('name'); }}
              placeholder="e.g. Classic Burger"
            />
          </Field>

          <Field label={t('menu.nameAr')}>
            <input
              className="input-field text-right"
              dir="rtl"
              value={form.nameAr}
              onChange={(e) => setForm((f) => ({ ...f, nameAr: e.target.value }))}
              placeholder="مثال: برجر كلاسيك"
            />
          </Field>

          <Field label={t('menu.description')}>
            <textarea
              className="input-field resize-none"
              rows={2}
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
            />
          </Field>

          <Field label={t('menu.descriptionAr')}>
            <textarea
              className="input-field resize-none text-right"
              dir="rtl"
              rows={2}
              value={form.descriptionAr}
              onChange={(e) => setForm((f) => ({ ...f, descriptionAr: e.target.value }))}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label={`${t('menu.price')} (SAR) *`}
              error={errors.price}
              hint={hasAbsoluteGroup ? 'Fallback — actual price set by sizes below' : undefined}
            >
              <input
                type="number"
                min="0"
                step="0.5"
                className={cn('input-field', errors.price && 'border-red-500/60 focus:border-red-400')}
                value={form.price || ''}
                onChange={(e) => {
                  setForm((f) => ({ ...f, price: parseFloat(e.target.value) || 0 }));
                  clearError('price');
                }}
                placeholder="0.00"
              />
            </Field>

            <Field label={t('menu.prepTime')}>
              <input
                type="number"
                min="1"
                className="input-field"
                value={form.preparationTime}
                onChange={(e) => setForm((f) => ({ ...f, preparationTime: parseInt(e.target.value) || 10 }))}
              />
            </Field>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Field label={t('menu.category')}>
              <select
                className="input-field"
                value={form.categoryId}
                onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value }))}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                ))}
              </select>
            </Field>

            <Field label={t('menu.calories')}>
              <input
                type="number"
                min="0"
                className="input-field"
                value={form.calories || ''}
                onChange={(e) => setForm((f) => ({ ...f, calories: parseInt(e.target.value) || undefined }))}
                placeholder="Optional"
              />
            </Field>
          </div>

          <div className="flex items-center gap-4">
            {[
              { label: t('menu.active'),   field: 'isActive',   color: 'bg-brand-500' },
              { label: t('menu.featured'), field: 'isFeatured', color: 'bg-amber-500' },
            ].map(({ label, field, color }) => (
              <label key={field} className="flex items-center gap-2 cursor-pointer">
                <button
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, [field]: !f[field as keyof typeof f] }))}
                  className={cn(
                    'relative w-10 h-5 rounded-full transition-colors',
                    form[field as keyof typeof form] ? color : 'bg-slate-700'
                  )}
                >
                  <span className={cn(
                    'absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform',
                    form[field as keyof typeof form] && 'translate-x-5'
                  )} />
                </button>
                <span className="text-sm text-slate-300">{label}</span>
              </label>
            ))}
          </div>

          {/* Price preview */}
          {hasAbsoluteGroup && (
            <div className="bg-brand-500/10 border border-brand-500/20 rounded-xl px-3 py-2 flex items-center gap-2">
              <DollarSign size={13} className="text-brand-400 flex-shrink-0" />
              <p className="text-xs text-brand-300">
                Price set per size option.{' '}
                {(() => {
                  const abs = form.modifierGroups.find((g) => g.priceType === 'absolute');
                  const prices = abs?.options.map((o) => o.price).filter((p) => p > 0) || [];
                  if (prices.length === 0) return null;
                  const min = Math.min(...prices);
                  const max = Math.max(...prices);
                  return min === max
                    ? `All sizes: ${money(min)}`
                    : `Range: ${money(min)} — ${money(max)}`;
                })()}
              </p>
            </div>
          )}
        </div>

        {/* ── Right: Modifier Groups ────────────────────── */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <button
              className="flex items-center gap-2 text-sm font-medium text-slate-300"
              onClick={() => setShowModifiers(!showModifiers)}
            >
              {t('menu.modifiers')} ({form.modifierGroups.length})
              {showModifiers ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
            </button>
            <button className="btn-secondary text-xs py-1.5 px-3" onClick={addModifierGroup}>
              <Plus size={12} /> {t('menu.addModifier')}
            </button>
          </div>

          {showModifiers && (
            <div className="space-y-3 max-h-[26rem] overflow-y-auto scrollbar-thin pr-1">
              {form.modifierGroups.length === 0 && (
                <button
                  onClick={addModifierGroup}
                  className="w-full border border-dashed border-slate-700/60 rounded-xl py-6 flex flex-col items-center gap-2 text-slate-600 hover:text-slate-400 hover:border-slate-600/60 transition-colors"
                >
                  <PlusCircle size={20} />
                  <span className="text-xs">Add size, extras, or options</span>
                </button>
              )}

              {form.modifierGroups.map((group) => {
                const groupErr = errors.groups?.[group.id];
                const isAbsolute = group.priceType === 'absolute';
                return (
                  <div
                    key={group.id}
                    className={cn(
                      'rounded-xl p-3 space-y-3 border',
                      groupErr
                        ? 'bg-red-500/5 border-red-500/30'
                        : 'bg-slate-800/60 border-slate-700/40'
                    )}
                  >
                    {/* Group header */}
                    <div className="flex items-center gap-2">
                      <input
                        className={cn('input-field flex-1 py-1.5 text-xs', groupErr && !group.name && 'border-red-500/60')}
                        placeholder="Group name (EN) *"
                        value={group.name}
                        onChange={(e) => updateGroup(group.id, { name: e.target.value })}
                      />
                      <input
                        className="input-field flex-1 py-1.5 text-xs text-right"
                        dir="rtl"
                        placeholder="اسم المجموعة"
                        value={group.nameAr}
                        onChange={(e) => updateGroup(group.id, { nameAr: e.target.value })}
                      />
                      <button
                        onClick={() => removeGroup(group.id)}
                        className="text-red-400 hover:text-red-300 p-1 flex-shrink-0"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>

                    {/* Checkboxes + price type */}
                    <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-400">
                        <input
                          type="checkbox"
                          checked={group.required}
                          onChange={(e) => updateGroup(group.id, { required: e.target.checked })}
                          className="accent-brand-500"
                        />
                        {t('menu.required')}
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer text-slate-400">
                        <input
                          type="checkbox"
                          checked={group.multiSelect}
                          onChange={(e) => updateGroup(group.id, {
                            multiSelect: e.target.checked,
                            // absolute groups must be single-select
                            priceType: e.target.checked ? 'relative' : group.priceType,
                          })}
                          className="accent-brand-500"
                        />
                        {t('menu.multiSelect')}
                      </label>

                      {/* Price type toggle — only for single-select groups */}
                      {!group.multiSelect && (
                        <div className="flex items-center gap-1 ml-auto">
                          <button
                            onClick={() => updateGroup(group.id, { priceType: 'relative' })}
                            className={cn(
                              'px-2 py-0.5 rounded-lg border text-[10px] font-medium transition-all',
                              !isAbsolute
                                ? 'bg-slate-600/80 border-slate-500/60 text-slate-200'
                                : 'bg-transparent border-slate-700/40 text-slate-500 hover:text-slate-300'
                            )}
                          >
                            +SAR extra
                          </button>
                          <button
                            onClick={() => updateGroup(group.id, { priceType: 'absolute' })}
                            className={cn(
                              'px-2 py-0.5 rounded-lg border text-[10px] font-medium transition-all',
                              isAbsolute
                                ? 'bg-brand-500/20 border-brand-500/50 text-brand-300'
                                : 'bg-transparent border-slate-700/40 text-slate-500 hover:text-slate-300'
                            )}
                          >
                            SAR fixed
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Hint */}
                    {isAbsolute && (
                      <p className="text-[10px] text-brand-400/70 -mt-1">
                        Each option sets the full item price (e.g. sizes with their own prices)
                      </p>
                    )}

                    {/* Options */}
                    <div className="space-y-2">
                      {group.options.map((option) => (
                        <div key={option.id} className="flex items-center gap-2">
                          <input
                            className="input-field flex-1 py-1 text-xs"
                            placeholder="Option name (EN) *"
                            value={option.name}
                            onChange={(e) => updateOption(group.id, option.id, { name: e.target.value })}
                          />
                          <input
                            className="input-field w-20 py-1 text-xs flex-shrink-0"
                            placeholder={isAbsolute ? 'SAR *' : '+SAR'}
                            type="number"
                            min="0"
                            step="0.5"
                            value={option.price || ''}
                            onChange={(e) => updateOption(group.id, option.id, { price: parseFloat(e.target.value) || 0 })}
                          />
                          <button
                            onClick={() => removeOption(group.id, option.id)}
                            className="text-red-400 hover:text-red-300 flex-shrink-0"
                          >
                            <Trash2 size={12} />
                          </button>
                        </div>
                      ))}
                      <button
                        className="text-xs text-brand-400 hover:text-brand-300 flex items-center gap-1 transition-colors"
                        onClick={() => addOption(group.id)}
                      >
                        <Plus size={12} /> Add option
                      </button>
                    </div>

                    {/* Group error */}
                    {groupErr && (
                      <p className="flex items-center gap-1 text-[11px] text-red-400">
                        <AlertCircle size={10} /> {groupErr}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}

// ─── Menu Page ────────────────────────────────────────────────────────────

export function Menu() {
  const { t } = useTranslation();
  const { money } = useFmt();
  const { menuItems, addMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemActive } = useStore();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [editItem, setEditItem] = useState<MenuItem | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return menuItems.filter((m) => {
      const matchSearch = !search ||
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.nameAr.includes(search);
      const matchCat = categoryFilter === 'all' || m.categoryId === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [menuItems, search, categoryFilter]);

  const handleSave = (data: Omit<MenuItem, 'id'>) => {
    if (editItem) {
      updateMenuItem(editItem.id, data);
    } else {
      addMenuItem(data);
    }
    setEditItem(null);
    setShowAdd(false);
  };

  return (
    <div className="animate-fade-in">
      <PageHeader
        title={t('menu.title')}
        subtitle={`${menuItems.length} items · ${menuItems.filter((m) => m.isActive).length} active`}
        actions={
          <button className="btn-primary" onClick={() => setShowAdd(true)}>
            <Plus size={16} /> {t('menu.addItem')}
          </button>
        }
      />

      {/* Category Filter */}
      <div className="flex items-center gap-3 mb-5 overflow-x-auto pb-1 scrollbar-thin">
        <SearchInput value={search} onChange={setSearch} className="w-56 flex-shrink-0" />
        <div className="flex items-center gap-1.5 flex-shrink-0">
          <button
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border',
              categoryFilter === 'all'
                ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200'
            )}
          >
            All ({menuItems.length})
          </button>
          {CATEGORIES.map((cat) => {
            const count = menuItems.filter((m) => m.categoryId === cat.id).length;
            return (
              <button
                key={cat.id}
                onClick={() => setCategoryFilter(cat.id)}
                className={cn(
                  'px-3 py-1.5 rounded-xl text-xs font-medium transition-all border whitespace-nowrap',
                  categoryFilter === cat.id
                    ? 'bg-brand-500/15 border-brand-500/40 text-brand-400'
                    : 'bg-slate-800/60 border-slate-700/50 text-slate-400 hover:text-slate-200'
                )}
              >
                {cat.icon} {cat.name} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <EmptyState title="No menu items found" icon={<UtensilsCrossed size={32} />} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
          {filtered.map((item) => {
            const cat = CATEGORIES.find((c) => c.id === item.categoryId);
            const { prefix, price } = getMenuItemDisplayPrice(item);
            const hasAbsoluteSizes = item.modifierGroups.some((g) => g.priceType === 'absolute');
            return (
              <div
                key={item.id}
                className={cn(
                  'glass-card p-4 flex flex-col gap-3 transition-all duration-200',
                  !item.isActive && 'opacity-60'
                )}
              >
                {/* Top */}
                <div className="flex items-start justify-between">
                  <div className="w-10 h-10 rounded-xl bg-slate-800/80 flex items-center justify-center text-xl">
                    {cat?.icon || '🍽️'}
                  </div>
                  <div className="flex items-center gap-1">
                    {item.isFeatured && <Star size={12} className="text-amber-400 fill-amber-400" />}
                    <button
                      onClick={() => toggleMenuItemActive(item.id)}
                      className={cn(
                        'transition-colors',
                        item.isActive
                          ? 'text-emerald-400 hover:text-emerald-300'
                          : 'text-slate-600 hover:text-slate-400'
                      )}
                    >
                      {item.isActive ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
                    </button>
                  </div>
                </div>

                {/* Info */}
                <div className="flex-1">
                  <p className="font-semibold text-slate-100">{item.name}</p>
                  <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">{item.description}</p>
                  <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock size={11} /> {item.preparationTime}m
                    </span>
                    {item.calories && (
                      <span className="flex items-center gap-1">
                        <Flame size={11} className="text-orange-400" /> {item.calories} cal
                      </span>
                    )}
                    {item.modifierGroups.length > 0 && (
                      <span className={cn(hasAbsoluteSizes && 'text-brand-400/70')}>
                        {item.modifierGroups.length} modifier{item.modifierGroups.length > 1 ? 's' : ''}
                        {hasAbsoluteSizes && ' · sized'}
                      </span>
                    )}
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between pt-2 border-t border-slate-800/60">
                  <div>
                    {prefix && (
                      <span className="text-[10px] text-slate-500 block leading-none mb-0.5">{prefix}</span>
                    )}
                    <span className="text-lg font-bold text-brand-400">{money(price)}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditItem(item)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-blue-400 hover:bg-blue-400/10 transition-colors"
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      onClick={() => setDeleteTarget(item.id)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-400/10 transition-colors"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {(showAdd || editItem) && (
        <MenuItemForm
          item={editItem || undefined}
          onClose={() => { setShowAdd(false); setEditItem(null); }}
          onSave={handleSave}
        />
      )}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => { if (deleteTarget) deleteMenuItem(deleteTarget); setDeleteTarget(null); }}
        title="Delete Menu Item"
        message="Are you sure you want to delete this menu item? This action cannot be undone."
      />
    </div>
  );
}
