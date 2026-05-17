import { supabase } from './supabase';
import { Branch, MenuItem, Order, Customer, Coupon } from '../types';
import { uuid, generateOrderNumber } from './utils';

// ─── Mappers: Supabase snake_case → TypeScript camelCase ───────────────────

function mapBranch(r: Record<string, unknown>): Branch {
  return {
    id:         r.id as string,
    name:       r.name as string,
    nameAr:     r.name_ar as string,
    address:    r.address as string,
    phone:      r.phone as string,
    isActive:   r.is_active as boolean,
    managerId:  r.manager_id as string | undefined,
    openTime:   r.open_time as string,
    closeTime:  r.close_time as string,
    createdAt:  r.created_at as string,
  };
}

function mapMenuItem(r: Record<string, unknown>): MenuItem {
  return {
    id:               r.id as string,
    categoryId:       r.category_id as string,
    name:             r.name as string,
    nameAr:           r.name_ar as string,
    description:      (r.description as string) || '',
    descriptionAr:    (r.description_ar as string) || '',
    price:            Number(r.price),
    image:            r.image as string | undefined,
    isActive:         r.is_active as boolean,
    isFeatured:       r.is_featured as boolean,
    preparationTime:  r.preparation_time as number,
    modifierGroups:   (r.modifier_groups as MenuItem['modifierGroups']) || [],
    tags:             (r.tags as string[]) || [],
    calories:         r.calories as number | undefined,
  };
}

function mapOrder(r: Record<string, unknown>): Order {
  return {
    id:              r.id as string,
    orderNumber:     r.order_number as string,
    branchId:        r.branch_id as string,
    branchName:      r.branch_name as string,
    status:          r.status as Order['status'],
    type:            r.type as Order['type'],
    items:           (r.items as Order['items']) || [],
    subtotal:        Number(r.subtotal),
    discount:        Number(r.discount || 0),
    tax:             Number(r.tax),
    total:           Number(r.total),
    paymentMethod:   r.payment_method as Order['paymentMethod'],
    paymentStatus:   r.payment_status as Order['paymentStatus'],
    customerName:    r.customer_name as string | undefined,
    customerPhone:   r.customer_phone as string | undefined,
    tableNumber:     r.table_number as string | undefined,
    notes:           r.notes as string | undefined,
    couponCode:      r.coupon_code as string | undefined,
    couponDiscount:  r.coupon_discount != null ? Number(r.coupon_discount) : undefined,
    estimatedTime:   r.estimated_time as number | undefined,
    createdAt:       r.created_at as string,
    updatedAt:       r.updated_at as string,
  };
}

function mapCustomer(r: Record<string, unknown>): Customer {
  return {
    id:            r.id as string,
    name:          r.name as string,
    phone:         r.phone as string,
    email:         r.email as string | undefined,
    loyaltyPoints: r.loyalty_points as number,
    totalOrders:   r.total_orders as number,
    totalSpent:    Number(r.total_spent),
    tier:          r.tier as Customer['tier'],
    createdAt:     r.created_at as string,
    lastOrderAt:   r.last_order_at as string | undefined,
  };
}

function mapCoupon(r: Record<string, unknown>): Coupon {
  return {
    id:               r.id as string,
    code:             r.code as string,
    type:             r.type as Coupon['type'],
    value:            Number(r.value),
    minOrderAmount:   Number(r.min_order_amount || 0),
    maxDiscount:      r.max_discount != null ? Number(r.max_discount) : undefined,
    usageLimit:       r.usage_limit as number,
    usedCount:        r.used_count as number,
    isActive:         r.is_active as boolean,
    expiresAt:        r.expires_at as string,
    createdAt:        r.created_at as string,
  };
}

// ─── Database Service ────────────────────────────────────────────────────────

export const db = {
  branches: {
    async getAll(): Promise<Branch[]> {
      const { data, error } = await supabase
        .from('branches')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(mapBranch);
    },
    async insert(branch: Omit<Branch, 'id' | 'createdAt'>): Promise<Branch> {
      const { data, error } = await supabase
        .from('branches')
        .insert({
          name:       branch.name,
          name_ar:    branch.nameAr,
          address:    branch.address,
          phone:      branch.phone,
          is_active:  branch.isActive,
          manager_id: branch.managerId,
          open_time:  branch.openTime,
          close_time: branch.closeTime,
        })
        .select()
        .single();
      if (error) throw error;
      return mapBranch(data as Record<string, unknown>);
    },
    async update(id: string, updates: Partial<Branch>): Promise<void> {
      const row: Record<string, unknown> = {};
      if (updates.name       !== undefined) row.name       = updates.name;
      if (updates.nameAr     !== undefined) row.name_ar    = updates.nameAr;
      if (updates.address    !== undefined) row.address    = updates.address;
      if (updates.phone      !== undefined) row.phone      = updates.phone;
      if (updates.isActive   !== undefined) row.is_active  = updates.isActive;
      if (updates.managerId  !== undefined) row.manager_id = updates.managerId;
      if (updates.openTime   !== undefined) row.open_time  = updates.openTime;
      if (updates.closeTime  !== undefined) row.close_time = updates.closeTime;
      const { error } = await supabase.from('branches').update(row).eq('id', id);
      if (error) throw error;
    },
    async delete(id: string): Promise<void> {
      const { error } = await supabase.from('branches').delete().eq('id', id);
      if (error) throw error;
    },
  },

  menuItems: {
    async getAll(): Promise<MenuItem[]> {
      const { data, error } = await supabase
        .from('menu_items')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(mapMenuItem);
    },
    async insert(item: Omit<MenuItem, 'id'>): Promise<MenuItem> {
      const { data, error } = await supabase
        .from('menu_items')
        .insert({
          category_id:       item.categoryId,
          name:              item.name,
          name_ar:           item.nameAr,
          description:       item.description,
          description_ar:    item.descriptionAr,
          price:             item.price,
          image:             item.image,
          is_active:         item.isActive,
          is_featured:       item.isFeatured,
          preparation_time:  item.preparationTime,
          modifier_groups:   item.modifierGroups,
          tags:              item.tags,
          calories:          item.calories,
        })
        .select()
        .single();
      if (error) throw error;
      return mapMenuItem(data as Record<string, unknown>);
    },
    async update(id: string, updates: Partial<MenuItem>): Promise<void> {
      const row: Record<string, unknown> = {};
      if (updates.categoryId      !== undefined) row.category_id      = updates.categoryId;
      if (updates.name            !== undefined) row.name             = updates.name;
      if (updates.nameAr          !== undefined) row.name_ar          = updates.nameAr;
      if (updates.description     !== undefined) row.description      = updates.description;
      if (updates.descriptionAr   !== undefined) row.description_ar   = updates.descriptionAr;
      if (updates.price           !== undefined) row.price            = updates.price;
      if (updates.image           !== undefined) row.image            = updates.image;
      if (updates.isActive        !== undefined) row.is_active        = updates.isActive;
      if (updates.isFeatured      !== undefined) row.is_featured      = updates.isFeatured;
      if (updates.preparationTime !== undefined) row.preparation_time = updates.preparationTime;
      if (updates.modifierGroups  !== undefined) row.modifier_groups  = updates.modifierGroups;
      if (updates.tags            !== undefined) row.tags             = updates.tags;
      if (updates.calories        !== undefined) row.calories         = updates.calories;
      const { error } = await supabase.from('menu_items').update(row).eq('id', id);
      if (error) throw error;
    },
    async delete(id: string): Promise<void> {
      const { error } = await supabase.from('menu_items').delete().eq('id', id);
      if (error) throw error;
    },
  },

  orders: {
    async getAll(): Promise<Order[]> {
      const { data, error } = await supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) throw error;
      return (data || []).map(mapOrder);
    },
    async insert(order: Order): Promise<void> {
      const { error } = await supabase.from('orders').insert({
        id:              order.id,
        order_number:    order.orderNumber,
        branch_id:       order.branchId,
        branch_name:     order.branchName,
        status:          order.status,
        type:            order.type,
        items:           order.items,
        subtotal:        order.subtotal,
        discount:        order.discount,
        tax:             order.tax,
        total:           order.total,
        payment_method:  order.paymentMethod,
        payment_status:  order.paymentStatus,
        customer_name:   order.customerName,
        customer_phone:  order.customerPhone,
        table_number:    order.tableNumber,
        notes:           order.notes,
        coupon_code:     order.couponCode,
        coupon_discount: order.couponDiscount,
        estimated_time:  order.estimatedTime,
        created_at:      order.createdAt,
        updated_at:      order.updatedAt,
      });
      if (error) throw error;
    },
    async update(id: string, updates: Partial<Order>): Promise<void> {
      const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
      if (updates.status         !== undefined) row.status          = updates.status;
      if (updates.type           !== undefined) row.type            = updates.type;
      if (updates.items          !== undefined) row.items           = updates.items;
      if (updates.subtotal       !== undefined) row.subtotal        = updates.subtotal;
      if (updates.discount       !== undefined) row.discount        = updates.discount;
      if (updates.tax            !== undefined) row.tax             = updates.tax;
      if (updates.total          !== undefined) row.total           = updates.total;
      if (updates.paymentMethod  !== undefined) row.payment_method  = updates.paymentMethod;
      if (updates.paymentStatus  !== undefined) row.payment_status  = updates.paymentStatus;
      if (updates.customerName   !== undefined) row.customer_name   = updates.customerName;
      if (updates.customerPhone  !== undefined) row.customer_phone  = updates.customerPhone;
      if (updates.tableNumber    !== undefined) row.table_number    = updates.tableNumber;
      if (updates.notes          !== undefined) row.notes           = updates.notes;
      if (updates.couponCode     !== undefined) row.coupon_code     = updates.couponCode;
      if (updates.couponDiscount !== undefined) row.coupon_discount = updates.couponDiscount;
      if (updates.estimatedTime  !== undefined) row.estimated_time  = updates.estimatedTime;
      const { error } = await supabase.from('orders').update(row).eq('id', id);
      if (error) throw error;
    },
    async delete(id: string): Promise<void> {
      const { error } = await supabase.from('orders').delete().eq('id', id);
      if (error) throw error;
    },
  },

  customers: {
    async getAll(): Promise<Customer[]> {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(mapCustomer);
    },
    async insert(customer: Omit<Customer, 'id' | 'createdAt' | 'loyaltyPoints' | 'totalOrders' | 'totalSpent' | 'tier'>): Promise<Customer> {
      const { data, error } = await supabase
        .from('customers')
        .insert({ name: customer.name, phone: customer.phone, email: customer.email })
        .select()
        .single();
      if (error) throw error;
      return mapCustomer(data as Record<string, unknown>);
    },
    async update(id: string, updates: Partial<Customer>): Promise<void> {
      const row: Record<string, unknown> = {};
      if (updates.name          !== undefined) row.name           = updates.name;
      if (updates.phone         !== undefined) row.phone          = updates.phone;
      if (updates.email         !== undefined) row.email          = updates.email;
      if (updates.loyaltyPoints !== undefined) row.loyalty_points = updates.loyaltyPoints;
      if (updates.totalOrders   !== undefined) row.total_orders   = updates.totalOrders;
      if (updates.totalSpent    !== undefined) row.total_spent    = updates.totalSpent;
      if (updates.tier          !== undefined) row.tier           = updates.tier;
      if (updates.lastOrderAt   !== undefined) row.last_order_at  = updates.lastOrderAt;
      const { error } = await supabase.from('customers').update(row).eq('id', id);
      if (error) throw error;
    },
  },

  coupons: {
    async getAll(): Promise<Coupon[]> {
      const { data, error } = await supabase
        .from('coupons')
        .select('*')
        .order('created_at', { ascending: true });
      if (error) throw error;
      return (data || []).map(mapCoupon);
    },
    async insert(coupon: Omit<Coupon, 'id' | 'createdAt' | 'usedCount'>): Promise<Coupon> {
      const { data, error } = await supabase
        .from('coupons')
        .insert({
          code:              coupon.code,
          type:              coupon.type,
          value:             coupon.value,
          min_order_amount:  coupon.minOrderAmount,
          max_discount:      coupon.maxDiscount,
          usage_limit:       coupon.usageLimit,
          is_active:         coupon.isActive,
          expires_at:        coupon.expiresAt,
        })
        .select()
        .single();
      if (error) throw error;
      return mapCoupon(data as Record<string, unknown>);
    },
    async update(id: string, updates: Partial<Coupon>): Promise<void> {
      const row: Record<string, unknown> = {};
      if (updates.code            !== undefined) row.code             = updates.code;
      if (updates.type            !== undefined) row.type             = updates.type;
      if (updates.value           !== undefined) row.value            = updates.value;
      if (updates.minOrderAmount  !== undefined) row.min_order_amount = updates.minOrderAmount;
      if (updates.maxDiscount     !== undefined) row.max_discount     = updates.maxDiscount;
      if (updates.usageLimit      !== undefined) row.usage_limit      = updates.usageLimit;
      if (updates.usedCount       !== undefined) row.used_count       = updates.usedCount;
      if (updates.isActive        !== undefined) row.is_active        = updates.isActive;
      if (updates.expiresAt       !== undefined) row.expires_at       = updates.expiresAt;
      const { error } = await supabase.from('coupons').update(row).eq('id', id);
      if (error) throw error;
    },
    async delete(id: string): Promise<void> {
      const { error } = await supabase.from('coupons').delete().eq('id', id);
      if (error) throw error;
    },
  },
};

export { uuid, generateOrderNumber };
