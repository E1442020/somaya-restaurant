export type Language = 'en' | 'ar';

export type OrderStatus = 'pending' | 'confirmed' | 'preparing' | 'ready' | 'delivered' | 'cancelled';
export type OrderType   = 'dine-in' | 'takeaway' | 'delivery';
export type PaymentMethod = 'cash' | 'card' | 'online';
export type PaymentStatus = 'unpaid' | 'paid' | 'refunded';

export interface Branch {
  id: string;
  name: string;
  nameAr: string;
  address: string;
  phone: string;
  isActive: boolean;
  managerId?: string;
  openTime: string;
  closeTime: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  nameAr: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
}

export interface ModifierOption {
  id: string;
  name: string;
  nameAr: string;
  price: number;
}

export interface ModifierGroup {
  id: string;
  name: string;
  nameAr: string;
  required: boolean;
  multiSelect: boolean;
  minSelect: number;
  maxSelect: number;
  options: ModifierOption[];
  /**
   * 'relative' (default) — option price is added to the item's base price
   * 'absolute' — option price IS the item's unit price (e.g. size-based pricing)
   */
  priceType?: 'relative' | 'absolute';
}

export interface MenuItem {
  id: string;
  categoryId: string;
  name: string;
  nameAr: string;
  description: string;
  descriptionAr: string;
  price: number;
  image?: string;
  isActive: boolean;
  isFeatured: boolean;
  preparationTime: number;
  modifierGroups: ModifierGroup[];
  tags: string[];
  calories?: number;
}

export interface SelectedModifier {
  groupId: string;
  groupName: string;
  groupNameAr: string;
  optionId: string;
  optionName: string;
  optionNameAr: string;
  price: number;
  /** true when the group has priceType:'absolute' — price sets the unit price, not an extra */
  isAbsolute?: boolean;
}

export interface OrderItem {
  id: string;
  menuItemId: string;
  menuItemName: string;
  menuItemNameAr: string;
  quantity: number;
  unitPrice: number;
  modifiersPrice: number;  // total modifier price per unit
  totalPrice: number;      // (unitPrice + modifiersPrice) * quantity
  selectedModifiers: SelectedModifier[];
  notes?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  branchId: string;
  branchName: string;
  status: OrderStatus;
  type: OrderType;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  customerName?: string;
  customerPhone?: string;
  tableNumber?: string;
  notes?: string;
  couponCode?: string;
  couponDiscount?: number;
  createdAt: string;
  updatedAt: string;
  estimatedTime?: number;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email?: string;
  loyaltyPoints: number;
  totalOrders: number;
  totalSpent: number;
  createdAt: string;
  lastOrderAt?: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  maxDiscount?: number;
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface AnalyticsData {
  date: string;
  revenue: number;
  orders: number;
  avgOrderValue: number;
}

export interface DashboardStats {
  todayRevenue: number;
  todayOrders: number;
  activeOrders: number;
  totalCustomers: number;
  revenueChange: number;
  ordersChange: number;
  topItems: { name: string; count: number; revenue: number }[];
  revenueByDay: AnalyticsData[];
  ordersByStatus: { status: OrderStatus; count: number }[];
  revenueByType: { type: string; value: number }[];
}
