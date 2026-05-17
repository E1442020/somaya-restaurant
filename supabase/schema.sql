-- RestoPro Database Schema
-- Run this in your Supabase SQL Editor to set up all tables

-- ─────────────────────────────────────────────
-- Branches
-- ─────────────────────────────────────────────
create table if not exists branches (
  id           uuid primary key default gen_random_uuid(),
  name         text not null,
  name_ar      text not null,
  address      text not null,
  phone        text not null,
  is_active    boolean default true,
  manager_id   uuid,
  open_time    text not null default '09:00',
  close_time   text not null default '23:00',
  created_at   timestamptz default now()
);

-- ─────────────────────────────────────────────
-- Menu Items  (modifier_groups stored as JSONB)
-- ─────────────────────────────────────────────
create table if not exists menu_items (
  id                uuid primary key default gen_random_uuid(),
  category_id       text not null default 'cat-1',
  name              text not null,
  name_ar           text not null,
  description       text default '',
  description_ar    text default '',
  price             numeric(10,2) not null default 0,
  image             text,
  is_active         boolean default true,
  is_featured       boolean default false,
  preparation_time  int default 15,
  modifier_groups   jsonb default '[]'::jsonb,
  tags              text[] default '{}',
  calories          int,
  created_at        timestamptz default now()
);

-- ─────────────────────────────────────────────
-- Customers
-- ─────────────────────────────────────────────
create table if not exists customers (
  id              uuid primary key default gen_random_uuid(),
  name            text not null,
  phone           text not null,
  email           text,
  loyalty_points  int default 0,
  total_orders    int default 0,
  total_spent     numeric(10,2) default 0,
  tier            text default 'bronze',
  created_at      timestamptz default now(),
  last_order_at   timestamptz
);

-- ─────────────────────────────────────────────
-- Coupons
-- ─────────────────────────────────────────────
create table if not exists coupons (
  id                uuid primary key default gen_random_uuid(),
  code              text unique not null,
  type              text not null,
  value             numeric(10,2) not null,
  min_order_amount  numeric(10,2) default 0,
  max_discount      numeric(10,2),
  usage_limit       int not null default 100,
  used_count        int default 0,
  is_active         boolean default true,
  expires_at        timestamptz not null,
  created_at        timestamptz default now()
);

-- ─────────────────────────────────────────────
-- Orders  (items stored as JSONB array)
-- ─────────────────────────────────────────────
create table if not exists orders (
  id               uuid primary key default gen_random_uuid(),
  order_number     text unique not null,
  branch_id        uuid references branches(id) on delete set null,
  branch_name      text not null,
  status           text not null default 'pending',
  type             text not null default 'dine-in',
  items            jsonb not null default '[]'::jsonb,
  subtotal         numeric(10,2) not null default 0,
  discount         numeric(10,2) default 0,
  tax              numeric(10,2) not null default 0,
  total            numeric(10,2) not null default 0,
  payment_method   text not null default 'cash',
  payment_status   text default 'unpaid',
  customer_name    text,
  customer_phone   text,
  table_number     text,
  notes            text,
  coupon_code      text,
  coupon_discount  numeric(10,2),
  estimated_time   int,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

-- Auto-update updated_at on orders
create or replace function update_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists orders_updated_at on orders;
create trigger orders_updated_at
  before update on orders
  for each row execute function update_updated_at();

-- ─────────────────────────────────────────────
-- Row Level Security (disabled — single-tenant)
-- ─────────────────────────────────────────────
alter table branches    disable row level security;
alter table menu_items  disable row level security;
alter table customers   disable row level security;
alter table coupons     disable row level security;
alter table orders      disable row level security;

-- ─────────────────────────────────────────────
-- Seed Data
-- ─────────────────────────────────────────────

-- Branches
insert into branches (name, name_ar, address, phone, is_active, open_time, close_time) values
  ('Downtown Branch',  'فرع وسط المدينة',  '123 King Fahd Rd, Riyadh',    '+966 11 234 5678', true,  '08:00', '24:00'),
  ('North Branch',     'الفرع الشمالي',     '456 Olaya St, Riyadh',         '+966 11 876 5432', true,  '09:00', '23:00'),
  ('Mall Branch',      'فرع المول',         'Riyadh Park Mall, Riyadh',     '+966 11 111 2222', false, '10:00', '22:00')
on conflict do nothing;

-- Menu Items
insert into menu_items (category_id, name, name_ar, description, description_ar, price, is_active, is_featured, preparation_time, modifier_groups, tags, calories)
values
  ('cat-1','Classic Burger','برجر كلاسيك',
   'Juicy beef patty with fresh vegetables','قطعة لحم بقري طازجة مع خضروات طازجة',
   35, true, true, 15,
   '[{"id":"mod-1","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"opt-1","name":"Regular","nameAr":"عادي","price":35},{"id":"opt-2","name":"Large","nameAr":"كبير","price":43}]},{"id":"mod-2","name":"Extras","nameAr":"إضافات","required":false,"multiSelect":true,"minSelect":0,"maxSelect":3,"priceType":"relative","options":[{"id":"opt-3","name":"Extra Cheese","nameAr":"جبنة إضافية","price":5},{"id":"opt-4","name":"Bacon","nameAr":"بيكون","price":8},{"id":"opt-5","name":"Avocado","nameAr":"أفوكادو","price":10}]}]'::jsonb,
   '{popular,beef}', 650),

  ('cat-1','Crispy Chicken Burger','برجر دجاج مقرمش',
   'Crispy fried chicken with coleslaw','دجاج مقلي مقرمش مع كولسلو',
   32, true, false, 12,
   '[]'::jsonb, '{chicken}', 580),

  ('cat-2','Margherita Pizza','بيتزا مارغريتا',
   'Classic tomato sauce, mozzarella, fresh basil','صلصة طماطم كلاسيكية، موزاريلا، ريحان طازج',
   55, true, true, 20,
   '[{"id":"mod-3","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"opt-6","name":"Small (25cm)","nameAr":"صغير (25سم)","price":55},{"id":"opt-7","name":"Medium (32cm)","nameAr":"وسط (32سم)","price":70},{"id":"opt-8","name":"Large (40cm)","nameAr":"كبير (40سم)","price":80}]}]'::jsonb,
   '{popular,vegetarian}', 720),

  ('cat-3','French Fries','بطاطس مقلية',
   'Crispy golden fries with seasoning','بطاطس ذهبية مقرمشة مع التوابل',
   18, true, false, 8,
   '[{"id":"mod-4","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"opt-9","name":"Regular","nameAr":"عادي","price":18},{"id":"opt-10","name":"Large","nameAr":"كبير","price":24}]}]'::jsonb,
   '{sides}', 380),

  ('cat-4','Chocolate Milkshake','ميلك شيك شوكولاتة',
   'Rich creamy chocolate milkshake','ميلك شيك شوكولاتة كريمي غني',
   22, true, false, 5,
   '[]'::jsonb, '{drinks,dessert}', 450),

  ('cat-2','BBQ Chicken Pizza','بيتزا دجاج بي بي كيو',
   'Grilled chicken, BBQ sauce, onions, peppers','دجاج مشوي، صلصة بي بي كيو، بصل، فلفل',
   65, true, true, 22,
   '[]'::jsonb, '{popular,chicken}', 850)

on conflict do nothing;

-- Customers
insert into customers (name, phone, email, loyalty_points, total_orders, total_spent, tier) values
  ('Ahmed Al-Rashid',  '+966 55 123 4567', 'ahmed@example.com',  2450, 28, 3250, 'gold'),
  ('Sara Mohamed',     '+966 55 987 6543', 'sara@example.com',   850,  12, 1420, 'silver'),
  ('Khalid Mansour',   '+966 55 444 5555', null,                 5200, 65, 8900, 'platinum'),
  ('Fatima Al-Zahraa', '+966 55 777 8888', 'fatima@example.com', 320,  5,  680,  'bronze'),
  ('Omar Abdullah',    '+966 55 555 1234', null,                 1800, 22, 2600, 'silver')
on conflict do nothing;

-- Coupons
insert into coupons (code, type, value, min_order_amount, max_discount, usage_limit, used_count, is_active, expires_at) values
  ('SAVE10',    'percentage', 10, 50, 30,   100, 42, true,  now() + interval '30 days'),
  ('WELCOME20', 'percentage', 20, 80, 50,   200, 87, true,  now() + interval '60 days'),
  ('FLAT15',    'fixed',      15, 60, null,  50, 50, false, now() - interval '1 day')
on conflict do nothing;
