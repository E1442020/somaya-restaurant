import { create } from 'zustand';
import { Order, MenuItem, Branch, Customer, Coupon, Language } from '../types';
import { uuid, generateOrderNumber, getLoyaltyTier } from '../lib/utils';
import { db } from '../lib/db';
import { isSupabaseConfigured } from '../lib/supabase';
import { mockOrders, mockMenuItems, mockBranches, mockCustomers, mockCoupons } from './mockData';

// Persisted UI preferences (device-local — not synced to Supabase)
function getStoredLang(): Language {
  return (localStorage.getItem('lang') as Language) || 'en';
}
function getStoredTheme(): 'dark' | 'light' {
  return (localStorage.getItem('theme') as 'dark' | 'light') || 'dark';
}
function getStoredBranchId(): string {
  return localStorage.getItem('activeBranchId') || '';
}

interface AppState {
  // Loading
  isLoaded: boolean;
  loadData: () => Promise<void>;

  // Language & Theme
  language: Language;
  setLanguage: (lang: Language) => void;
  theme: 'dark' | 'light';
  toggleTheme: () => void;

  // Settings
  currency: string;
  taxRate: number;
  restaurantName: string;
  restaurantNameAr: string;
  setCurrency: (c: string) => void;
  setTaxRate: (r: number) => void;
  setRestaurantName: (name: string) => void;
  setRestaurantNameAr: (name: string) => void;

  // Branch
  activeBranchId: string;
  setActiveBranch: (id: string) => void;
  branches: Branch[];
  addBranch: (branch: Omit<Branch, 'id' | 'createdAt'>) => void;
  updateBranch: (id: string, updates: Partial<Branch>) => void;
  deleteBranch: (id: string) => void;

  // Orders
  orders: Order[];
  addOrder: (order: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'updatedAt'>) => Order;
  updateOrderStatus: (id: string, status: Order['status']) => void;
  updateOrder: (id: string, updates: Partial<Order>) => void;
  deleteOrder: (id: string) => void;

  // Menu
  menuItems: MenuItem[];
  addMenuItem: (item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  toggleMenuItemActive: (id: string) => void;

  // Customers
  customers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt' | 'loyaltyPoints' | 'totalOrders' | 'totalSpent' | 'tier'>) => void;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  addLoyaltyPoints: (customerId: string, points: number) => void;

  // Coupons
  coupons: Coupon[];
  addCoupon: (coupon: Omit<Coupon, 'id' | 'createdAt' | 'usedCount'>) => void;
  updateCoupon: (id: string, updates: Partial<Coupon>) => void;
  deleteCoupon: (id: string) => void;
  validateCoupon: (code: string, orderAmount: number) => Coupon | null;

  // Notifications
  notifications: { id: string; message: string; type: 'success' | 'error' | 'info'; timestamp: string }[];
  addNotification: (message: string, type?: 'success' | 'error' | 'info') => void;
  removeNotification: (id: string) => void;
}

export const useStore = create<AppState>()((set, get) => ({
  isLoaded: false,

  async loadData() {
    if (!isSupabaseConfigured()) {
      // No Supabase configured — use mock data that's already in state
      set({ isLoaded: true });
      return;
    }
    try {
      const [orders, menuItems, branches, customers, coupons] = await Promise.all([
        db.orders.getAll(),
        db.menuItems.getAll(),
        db.branches.getAll(),
        db.customers.getAll(),
        db.coupons.getAll(),
      ]);

      // Validate stored branch ID against loaded branches
      const storedBranchId = getStoredBranchId();
      const activeBranchId =
        branches.find((b) => b.id === storedBranchId)?.id || branches[0]?.id || '';

      set({ orders, menuItems, branches, customers, coupons, activeBranchId, isLoaded: true });
    } catch (err) {
      console.error('[RestoPro] Supabase load failed, using mock data:', err);
      set({ isLoaded: true });
    }
  },

  // ── Language & Theme ────────────────────────────────────────────────────
  language: getStoredLang(),
  setLanguage(lang) {
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    set({ language: lang });
  },

  theme: getStoredTheme(),
  toggleTheme() {
    set((s) => {
      const next = s.theme === 'dark' ? 'light' : 'dark';
      localStorage.setItem('theme', next);
      document.documentElement.classList.toggle('dark', next === 'dark');
      return { theme: next };
    });
  },

  // ── Settings ────────────────────────────────────────────────────────────
  currency: localStorage.getItem('currency') || 'EGP',
  taxRate: Number(localStorage.getItem('taxRate') || 14),
  restaurantName: localStorage.getItem('restaurantName') || 'RestoPro Restaurant',
  restaurantNameAr: localStorage.getItem('restaurantNameAr') || 'مطعم ريستوبرو',
  setCurrency(c) { localStorage.setItem('currency', c); set({ currency: c }); },
  setTaxRate(r) { localStorage.setItem('taxRate', String(r)); set({ taxRate: r }); },
  setRestaurantName(name) { localStorage.setItem('restaurantName', name); set({ restaurantName: name }); },
  setRestaurantNameAr(name) { localStorage.setItem('restaurantNameAr', name); set({ restaurantNameAr: name }); },

  // ── Branches ─────────────────────────────────────────────────────────────
  activeBranchId: getStoredBranchId() || mockBranches[0]?.id || '',
  setActiveBranch(id) {
    localStorage.setItem('activeBranchId', id);
    set({ activeBranchId: id });
  },

  branches: mockBranches,
  addBranch(branch) {
    const newBranch: Branch = { ...branch, id: uuid(), createdAt: new Date().toISOString() };
    set((s) => ({ branches: [...s.branches, newBranch] }));
    if (isSupabaseConfigured()) {
      db.branches.insert(branch).then((saved) => {
        // Replace optimistic entry with server-assigned ID
        set((s) => ({
          branches: s.branches.map((b) => (b.id === newBranch.id ? saved : b)),
        }));
      }).catch(() => {
        get().addNotification('Failed to save branch', 'error');
        set((s) => ({ branches: s.branches.filter((b) => b.id !== newBranch.id) }));
      });
    }
  },
  updateBranch(id, updates) {
    set((s) => ({ branches: s.branches.map((b) => (b.id === id ? { ...b, ...updates } : b)) }));
    if (isSupabaseConfigured()) {
      db.branches.update(id, updates).catch(() => get().addNotification('Failed to update branch', 'error'));
    }
  },
  deleteBranch(id) {
    const prev = get().branches;
    set((s) => ({ branches: s.branches.filter((b) => b.id !== id) }));
    if (isSupabaseConfigured()) {
      db.branches.delete(id).catch(() => {
        get().addNotification('Failed to delete branch', 'error');
        set({ branches: prev });
      });
    }
  },

  // ── Orders ───────────────────────────────────────────────────────────────
  orders: mockOrders,
  addOrder(orderData) {
    const order: Order = {
      ...orderData,
      id: uuid(),
      orderNumber: generateOrderNumber(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    set((s) => ({ orders: [order, ...s.orders] }));
    get().addNotification(`New order ${order.orderNumber} received!`, 'info');
    if (isSupabaseConfigured()) {
      db.orders.insert(order).catch(() => get().addNotification('Failed to save order', 'error'));
    }
    return order;
  },
  updateOrderStatus(id, status) {
    const updates = { status, updatedAt: new Date().toISOString() };
    set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...updates } : o)) }));
    if (isSupabaseConfigured()) {
      db.orders.update(id, updates).catch(() => get().addNotification('Failed to update order', 'error'));
    }
  },
  updateOrder(id, updates) {
    const patch = { ...updates, updatedAt: new Date().toISOString() };
    set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, ...patch } : o)) }));
    if (isSupabaseConfigured()) {
      db.orders.update(id, patch).catch(() => get().addNotification('Failed to update order', 'error'));
    }
  },
  deleteOrder(id) {
    const prev = get().orders;
    set((s) => ({ orders: s.orders.filter((o) => o.id !== id) }));
    if (isSupabaseConfigured()) {
      db.orders.delete(id).catch(() => {
        get().addNotification('Failed to delete order', 'error');
        set({ orders: prev });
      });
    }
  },

  // ── Menu Items ────────────────────────────────────────────────────────────
  menuItems: mockMenuItems,
  addMenuItem(item) {
    const newItem: MenuItem = { ...item, id: uuid() };
    set((s) => ({ menuItems: [...s.menuItems, newItem] }));
    if (isSupabaseConfigured()) {
      db.menuItems.insert(item).then((saved) => {
        set((s) => ({ menuItems: s.menuItems.map((m) => (m.id === newItem.id ? saved : m)) }));
      }).catch(() => {
        get().addNotification('Failed to save menu item', 'error');
        set((s) => ({ menuItems: s.menuItems.filter((m) => m.id !== newItem.id) }));
      });
    }
  },
  updateMenuItem(id, updates) {
    set((s) => ({ menuItems: s.menuItems.map((m) => (m.id === id ? { ...m, ...updates } : m)) }));
    if (isSupabaseConfigured()) {
      db.menuItems.update(id, updates).catch(() => get().addNotification('Failed to update menu item', 'error'));
    }
  },
  deleteMenuItem(id) {
    const prev = get().menuItems;
    set((s) => ({ menuItems: s.menuItems.filter((m) => m.id !== id) }));
    if (isSupabaseConfigured()) {
      db.menuItems.delete(id).catch(() => {
        get().addNotification('Failed to delete menu item', 'error');
        set({ menuItems: prev });
      });
    }
  },
  toggleMenuItemActive(id) {
    const item = get().menuItems.find((m) => m.id === id);
    if (!item) return;
    const updates = { isActive: !item.isActive };
    set((s) => ({ menuItems: s.menuItems.map((m) => (m.id === id ? { ...m, ...updates } : m)) }));
    if (isSupabaseConfigured()) {
      db.menuItems.update(id, updates).catch(() => get().addNotification('Failed to update menu item', 'error'));
    }
  },

  // ── Customers ─────────────────────────────────────────────────────────────
  customers: mockCustomers,
  addCustomer(customer) {
    const newCustomer: Customer = {
      ...customer,
      id: uuid(),
      createdAt: new Date().toISOString(),
      loyaltyPoints: 0,
      totalOrders: 0,
      totalSpent: 0,
      tier: 'bronze',
    };
    set((s) => ({ customers: [...s.customers, newCustomer] }));
    if (isSupabaseConfigured()) {
      db.customers.insert(customer).then((saved) => {
        set((s) => ({ customers: s.customers.map((c) => (c.id === newCustomer.id ? saved : c)) }));
      }).catch(() => {
        get().addNotification('Failed to save customer', 'error');
        set((s) => ({ customers: s.customers.filter((c) => c.id !== newCustomer.id) }));
      });
    }
  },
  updateCustomer(id, updates) {
    set((s) => ({ customers: s.customers.map((c) => (c.id === id ? { ...c, ...updates } : c)) }));
    if (isSupabaseConfigured()) {
      db.customers.update(id, updates).catch(() => get().addNotification('Failed to update customer', 'error'));
    }
  },
  addLoyaltyPoints(customerId, points) {
    set((s) => ({
      customers: s.customers.map((c) => {
        if (c.id !== customerId) return c;
        const newPoints = c.loyaltyPoints + points;
        const updates = { loyaltyPoints: newPoints, tier: getLoyaltyTier(newPoints) };
        if (isSupabaseConfigured()) {
          db.customers.update(customerId, updates).catch(() => {});
        }
        return { ...c, ...updates };
      }),
    }));
  },

  // ── Coupons ───────────────────────────────────────────────────────────────
  coupons: mockCoupons,
  addCoupon(coupon) {
    const newCoupon: Coupon = {
      ...coupon,
      id: uuid(),
      createdAt: new Date().toISOString(),
      usedCount: 0,
    };
    set((s) => ({ coupons: [...s.coupons, newCoupon] }));
    if (isSupabaseConfigured()) {
      db.coupons.insert(coupon).then((saved) => {
        set((s) => ({ coupons: s.coupons.map((c) => (c.id === newCoupon.id ? saved : c)) }));
      }).catch(() => {
        get().addNotification('Failed to save coupon', 'error');
        set((s) => ({ coupons: s.coupons.filter((c) => c.id !== newCoupon.id) }));
      });
    }
  },
  updateCoupon(id, updates) {
    set((s) => ({ coupons: s.coupons.map((c) => (c.id === id ? { ...c, ...updates } : c)) }));
    if (isSupabaseConfigured()) {
      db.coupons.update(id, updates).catch(() => get().addNotification('Failed to update coupon', 'error'));
    }
  },
  deleteCoupon(id) {
    const prev = get().coupons;
    set((s) => ({ coupons: s.coupons.filter((c) => c.id !== id) }));
    if (isSupabaseConfigured()) {
      db.coupons.delete(id).catch(() => {
        get().addNotification('Failed to delete coupon', 'error');
        set({ coupons: prev });
      });
    }
  },
  validateCoupon(code, orderAmount) {
    const coupon = get().coupons.find(
      (c) =>
        c.code.toUpperCase() === code.toUpperCase() &&
        c.isActive &&
        c.usedCount < c.usageLimit &&
        new Date(c.expiresAt) > new Date() &&
        orderAmount >= c.minOrderAmount
    );
    return coupon || null;
  },

  // ── Notifications ─────────────────────────────────────────────────────────
  notifications: [],
  addNotification(message, type = 'info') {
    set((s) => ({
      notifications: [
        ...s.notifications,
        { id: uuid(), message, type, timestamp: new Date().toISOString() },
      ].slice(-5),
    }));
  },
  removeNotification(id) {
    set((s) => ({ notifications: s.notifications.filter((n) => n.id !== id) }));
  },
}));
