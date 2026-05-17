-- ─────────────────────────────────────────────────────────────────────────────
-- RestoPro — Arabic Restaurant Seed Data (Cairo, Egypt — EGP)
-- Run AFTER schema.sql in the Supabase SQL Editor
-- ─────────────────────────────────────────────────────────────────────────────

-- Clear existing data (FK-safe order)
delete from orders;
delete from coupons;
delete from customers;
delete from menu_items;
delete from branches;

-- ─────────────────────────────────────────────────────────────────────────────
-- Branches — 3 Cairo locations
-- ─────────────────────────────────────────────────────────────────────────────
insert into branches (name, name_ar, address, phone, is_active, open_time, close_time) values
  ('Maadi Branch',      'فرع المعادي',      '15 شارع 9، المعادي، القاهرة',        '+20 2 2525 1111', true,  '10:00', '01:00'),
  ('Nasr City Branch',  'فرع مدينة نصر',    '42 شارع عباس العقاد، مدينة نصر، القاهرة', '+20 2 2260 2222', true,  '10:00', '01:00'),
  ('Zamalek Branch',   'فرع الزمالك',      '7 شارع البرازيل، الزمالك، القاهرة',  '+20 2 2735 3333', true,  '11:00', '00:00');

-- ─────────────────────────────────────────────────────────────────────────────
-- Menu Items — Arabic cuisine categories
-- cat-1: Grills (مشويات)
-- cat-2: Appetizers (مقبلات)
-- cat-3: Main Dishes (أطباق رئيسية)
-- cat-4: Drinks (مشروبات)
-- cat-5: Desserts (حلويات)
-- ─────────────────────────────────────────────────────────────────────────────
insert into menu_items (category_id, name, name_ar, description, description_ar, price, is_active, is_featured, preparation_time, modifier_groups, tags, calories)
values

-- ── Grills (cat-1) ──────────────────────────────────────────────────────────
  ('cat-1', 'Mixed Grill Platter', 'مشاوي مشكلة',
   'A generous platter of grilled chicken, kofta, and lamb chops served with bread and salads',
   'طبق سخي من الدجاج المشوي والكفتة وضلوع الغنم مع الخبز والسلطات',
   189, true, true, 30,
   '[{"id":"mg-1","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-1","name":"For 1 Person","nameAr":"للشخص الواحد","price":189},{"id":"mo-2","name":"For 2 Persons","nameAr":"للشخصين","price":339},{"id":"mo-3","name":"Family (4 Persons)","nameAr":"عيلة (4 أشخاص)","price":599}]}]'::jsonb,
   '{popular,grills,featured}', 1200),

  ('cat-1', 'Grilled Chicken', 'دجاج مشوي',
   'Half chicken marinated in aromatic spices and grilled to perfection',
   'نص دجاجة متبلة بالبهارات العطرية ومشوية بشكل مثالي',
   95, true, true, 25,
   '[{"id":"mg-2","name":"Cut","nameAr":"التقطيع","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-4","name":"Half Chicken","nameAr":"نص دجاجة","price":95},{"id":"mo-5","name":"Whole Chicken","nameAr":"دجاجة كاملة","price":175}]},{"id":"mg-3","name":"Extras","nameAr":"إضافات","required":false,"multiSelect":true,"minSelect":0,"maxSelect":3,"priceType":"relative","options":[{"id":"mo-6","name":"Extra Bread","nameAr":"خبز إضافي","price":10},{"id":"mo-7","name":"Side Salad","nameAr":"سلطة جانبية","price":25},{"id":"mo-8","name":"Garlic Sauce","nameAr":"صوص ثوم","price":15}]}]'::jsonb,
   '{popular,grills,chicken}', 650),

  ('cat-1', 'Kofta', 'كفتة',
   'Minced beef and lamb seasoned with onions, herbs and spices, grilled on skewers',
   'لحم بقري وضأن مفروم متبل بالبصل والأعشاب والبهارات ومشوي على الأسياخ',
   75, true, false, 20,
   '[{"id":"mg-4","name":"Quantity","nameAr":"الكمية","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-9","name":"2 Skewers","nameAr":"2 أسياخ","price":75},{"id":"mo-10","name":"4 Skewers","nameAr":"4 أسياخ","price":139}]}]'::jsonb,
   '{grills,beef}', 480),

  ('cat-1', 'Lamb Chops', 'ضلوع خروف',
   'Tender lamb chops marinated in garlic and herbs, grilled over charcoal',
   'ضلوع خروف طرية متبلة بالثوم والأعشاب ومشوية على الفحم',
   149, true, false, 35,
   '[]'::jsonb,
   '{grills,lamb}', 780),

  ('cat-1', 'Chicken Tawook', 'دجاج توق',
   'Marinated chicken cubes grilled on skewers with bell peppers and onions',
   'مكعبات دجاج متبلة مشوية على الأسياخ مع الفلفل والبصل',
   85, true, true, 20,
   '[{"id":"mg-5","name":"Quantity","nameAr":"الكمية","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-11","name":"2 Skewers","nameAr":"2 أسياخ","price":85},{"id":"mo-12","name":"4 Skewers","nameAr":"4 أسياخ","price":159}]}]'::jsonb,
   '{popular,grills,chicken}', 420),

-- ── Appetizers (cat-2) ──────────────────────────────────────────────────────
  ('cat-2', 'Hummus', 'حمص',
   'Creamy chickpea dip with tahini, lemon and olive oil, served with pita bread',
   'حمص كريمي بالطحينة والليمون وزيت الزيتون، يقدم مع خبز البيتا',
   35, true, true, 5,
   '[{"id":"mg-6","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-13","name":"Regular","nameAr":"عادي","price":35},{"id":"mo-14","name":"Large","nameAr":"كبير","price":55}]},{"id":"mg-7","name":"Topping","nameAr":"الإضافة","required":false,"multiSelect":false,"minSelect":0,"maxSelect":1,"priceType":"relative","options":[{"id":"mo-15","name":"With Meat","nameAr":"باللحمة","price":25},{"id":"mo-16","name":"With Pine Nuts","nameAr":"بالصنوبر","price":15}]}]'::jsonb,
   '{appetizers,vegetarian,popular}', 280),

  ('cat-2', 'Fattoush Salad', 'سلطة فتوش',
   'Fresh vegetables with crispy fried bread, sumac and lemon dressing',
   'خضروات طازجة مع خبز مقلي مقرمش وتتبيلة السماق والليمون',
   42, true, false, 5,
   '[]'::jsonb,
   '{appetizers,vegetarian,salad}', 180),

  ('cat-2', 'Tabouleh', 'تبولة',
   'Classic Lebanese parsley salad with bulgur wheat, tomatoes and mint',
   'سلطة البقدونس اللبنانية الكلاسيكية مع البرغل والطماطم والنعناع',
   38, true, false, 5,
   '[]'::jsonb,
   '{appetizers,vegetarian}', 140),

  ('cat-2', 'Kibbeh', 'كبة',
   'Crispy fried shells of bulgur and minced lamb stuffed with seasoned meat and pine nuts',
   'قشرة مقرمشة من البرغل وفريكة اللحم محشوة باللحم المتبل والصنوبر',
   55, true, false, 15,
   '[{"id":"mg-8","name":"Quantity","nameAr":"الكمية","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-17","name":"3 Pieces","nameAr":"3 قطع","price":55},{"id":"mo-18","name":"6 Pieces","nameAr":"6 قطع","price":99}]}]'::jsonb,
   '{appetizers}', 390),

  ('cat-2', 'Bread Basket', 'سلة خبز',
   'Freshly baked Egyptian flat bread with za''atar and olive oil',
   'خبز مصري مخبوز طازجاً مع الزعتر وزيت الزيتون',
   20, true, false, 5,
   '[]'::jsonb,
   '{appetizers,vegetarian}', 160),

-- ── Main Dishes (cat-3) ─────────────────────────────────────────────────────
  ('cat-3', 'Koshari', 'كشري',
   'Egypt''s national dish: rice, lentils, macaroni with tomato sauce and crispy onions',
   'طبق مصر الوطني: أرز وعدس ومكرونة مع صلصة الطماطم والبصل المقرمش',
   45, true, true, 10,
   '[{"id":"mg-9","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-19","name":"Regular","nameAr":"عادي","price":45},{"id":"mo-20","name":"Large","nameAr":"كبير","price":65}]},{"id":"mg-10","name":"Extras","nameAr":"إضافات","required":false,"multiSelect":true,"minSelect":0,"maxSelect":2,"priceType":"relative","options":[{"id":"mo-21","name":"Extra Sauce","nameAr":"صوص إضافي","price":5},{"id":"mo-22","name":"Extra Onions","nameAr":"بصل إضافي","price":5}]}]'::jsonb,
   '{popular,mains,vegetarian,egyptian}', 620),

  ('cat-3', 'Molokhia with Rabbit', 'ملوخية بالأرانب',
   'Traditional Egyptian molokhia soup cooked with tender rabbit pieces, served with rice',
   'شوربة الملوخية المصرية التقليدية مطبوخة مع قطع الأرانب الطرية، تقدم مع الأرز',
   110, true, true, 40,
   '[{"id":"mg-11","name":"Protein","nameAr":"البروتين","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-23","name":"With Rabbit","nameAr":"بالأرانب","price":110},{"id":"mo-24","name":"With Chicken","nameAr":"بالدجاج","price":85}]}]'::jsonb,
   '{popular,mains,egyptian,featured}', 480),

  ('cat-3', 'Stuffed Pigeon', 'حمام محشي',
   'Whole pigeon stuffed with seasoned rice and herbs, oven-roasted until golden',
   'حمامة كاملة محشوة بالأرز المتبل والأعشاب، محمرة في الفرن حتى الذهبية',
   129, true, false, 45,
   '[{"id":"mg-12","name":"Stuffing","nameAr":"الحشوة","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-25","name":"Rice Stuffed","nameAr":"محشي أرز","price":129},{"id":"mo-26","name":"Freekeh Stuffed","nameAr":"محشي فريك","price":139}]}]'::jsonb,
   '{mains,egyptian}', 520),

  ('cat-3', 'Hawawshi', 'حواوشي',
   'Crispy bread stuffed with spiced minced meat, peppers and onions',
   'خبز مقرمش محشو بالفراخ أو اللحمة المفرومة المتبلة مع الفلفل والبصل',
   65, true, true, 15,
   '[{"id":"mg-13","name":"Filling","nameAr":"الحشوة","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-27","name":"Beef","nameAr":"لحمة","price":65},{"id":"mo-28","name":"Chicken","nameAr":"فراخ","price":60}]}]'::jsonb,
   '{popular,mains,egyptian,street-food}', 580),

  ('cat-3', 'Fatta', 'فتة',
   'Layers of bread, rice and tender beef in a rich garlic tomato broth, topped with nuts',
   'طبقات من الخبز والأرز والفراخ في مرق الطماطم بالثوم الغني، مزينة بالمكسرات',
   95, true, false, 30,
   '[]'::jsonb,
   '{mains,egyptian}', 750),

-- ── Drinks (cat-4) ──────────────────────────────────────────────────────────
  ('cat-4', 'Fresh Juice', 'عصير طازج',
   'Freshly squeezed seasonal fruits',
   'عصائر الفواكه الموسمية المعصورة طازجاً',
   30, true, false, 5,
   '[{"id":"mg-14","name":"Flavor","nameAr":"النوع","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-29","name":"Mango","nameAr":"مانجو","price":35},{"id":"mo-30","name":"Orange","nameAr":"برتقال","price":25},{"id":"mo-31","name":"Guava","nameAr":"جوافة","price":30},{"id":"mo-32","name":"Strawberry","nameAr":"فراولة","price":40}]}]'::jsonb,
   '{drinks,popular}', 150),

  ('cat-4', 'Ayran', 'عيران',
   'Cold salted yogurt drink — the perfect companion for grills',
   'مشروب الزبادي المثلج بالملح — الرفيق المثالي للمشويات',
   20, true, false, 2,
   '[]'::jsonb,
   '{drinks}', 90),

  ('cat-4', 'Karkade', 'كركدية',
   'Chilled hibiscus flower drink, mildly sweet and refreshing',
   'مشروب زهرة الكركدية المثلج، خفيف الحلاوة ومنعش',
   25, true, true, 2,
   '[{"id":"mg-15","name":"Temperature","nameAr":"الحرارة","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-33","name":"Cold","nameAr":"بارد","price":25},{"id":"mo-34","name":"Hot","nameAr":"ساخن","price":20}]}]'::jsonb,
   '{drinks,popular,egyptian}', 40),

  ('cat-4', 'Soft Drinks', 'مشروبات غازية',
   'Pepsi, 7Up, Mirinda or Sprite',
   'بيبسي، سفن أب، ميرندا أو سبرايت',
   20, true, false, 2,
   '[{"id":"mg-16","name":"Brand","nameAr":"النوع","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-35","name":"Pepsi","nameAr":"بيبسي","price":20},{"id":"mo-36","name":"7Up","nameAr":"سفن أب","price":20},{"id":"mo-37","name":"Mirinda","nameAr":"ميرندا","price":20},{"id":"mo-38","name":"Sprite","nameAr":"سبرايت","price":20}]}]'::jsonb,
   '{drinks}', 140),

  ('cat-4', 'Water', 'مياه',
   'Still or sparkling mineral water',
   'مياه معدنية عادية أو غازية',
   10, true, false, 1,
   '[]'::jsonb,
   '{drinks}', 0),

-- ── Desserts (cat-5) ────────────────────────────────────────────────────────
  ('cat-5', 'Om Ali', 'أم علي',
   'Egypt''s beloved bread pudding baked with puff pastry, cream, nuts and raisins',
   'حلوى مصر المحبوبة مخبوزة بالعجين المورق والكريمة والمكسرات والزبيب',
   55, true, true, 15,
   '[{"id":"mg-17","name":"Size","nameAr":"الحجم","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-39","name":"Individual","nameAr":"فردي","price":55},{"id":"mo-40","name":"Sharing","nameAr":"للمشاركة","price":95}]}]'::jsonb,
   '{desserts,popular,egyptian}', 520),

  ('cat-5', 'Kunafa', 'كنافة',
   'Classic Middle Eastern pastry soaked in sweet syrup with cream or cheese filling',
   'حلوى شرق أوسطية كلاسيكية مغموسة في القطر مع حشوة القشطة أو الجبنة',
   60, true, true, 10,
   '[{"id":"mg-18","name":"Filling","nameAr":"الحشوة","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-41","name":"Cream (Qeshta)","nameAr":"بالقشطة","price":60},{"id":"mo-42","name":"Cheese","nameAr":"بالجبنة","price":65}]}]'::jsonb,
   '{desserts,popular}', 480),

  ('cat-5', 'Basbousa', 'بسبوسة',
   'Semolina cake soaked in rose water syrup, garnished with almonds',
   'كيكة السميد مغموسة في شراب ماء الورد ومزينة باللوز',
   40, true, false, 5,
   '[]'::jsonb,
   '{desserts,vegetarian}', 350),

  ('cat-5', 'Baklava', 'بقلاوة',
   'Layered filo pastry filled with pistachios and walnuts in honey syrup',
   'عجينة الفيلو متعددة الطبقات محشوة بالفستق والجوز في شراب العسل',
   65, true, false, 5,
   '[{"id":"mg-19","name":"Quantity","nameAr":"الكمية","required":true,"multiSelect":false,"minSelect":1,"maxSelect":1,"priceType":"absolute","options":[{"id":"mo-43","name":"6 Pieces","nameAr":"6 قطع","price":65},{"id":"mo-44","name":"12 Pieces","nameAr":"12 قطعة","price":115}]}]'::jsonb,
   '{desserts}', 420)

on conflict do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
-- Customers — 10 Egyptian customers
-- ─────────────────────────────────────────────────────────────────────────────
insert into customers (name, phone, email, loyalty_points, total_orders, total_spent, tier) values
  ('أحمد محمود',      '+20 100 123 4567', 'ahmed.mahmoud@gmail.com',   4200, 48, 9800,  'platinum'),
  ('سارة علي',        '+20 101 234 5678', 'sara.ali@gmail.com',         1800, 22, 4200,  'gold'),
  ('محمد عبد الله',   '+20 102 345 6789', null,                         650,  9,  1850,  'silver'),
  ('فاطمة حسن',      '+20 103 456 7890', 'fatma.hassan@outlook.com',   320,  4,  780,   'bronze'),
  ('عمر إبراهيم',     '+20 104 567 8901', null,                         2900, 35, 6500,  'gold'),
  ('نور الشريف',      '+20 105 678 9012', 'nour.sherif@yahoo.com',      5600, 67, 14200, 'platinum'),
  ('كريم وليد',       '+20 106 789 0123', null,                         480,  6,  1100,  'silver'),
  ('هند مصطفى',      '+20 107 890 1234', 'hend.mostafa@gmail.com',     1200, 15, 2900,  'silver'),
  ('يوسف طارق',      '+20 108 901 2345', null,                         90,   2,  350,   'bronze'),
  ('منى رضا',        '+20 109 012 3456', 'mona.rida@gmail.com',        3400, 41, 8100,  'gold')
on conflict do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
-- Coupons — 5 Arabic restaurant promotions
-- ─────────────────────────────────────────────────────────────────────────────
insert into coupons (code, type, value, min_order_amount, max_discount, usage_limit, used_count, is_active, expires_at) values
  ('RAMADAN30', 'percentage', 30, 150, 80,  300, 127, true,  now() + interval '45 days'),
  ('WELCOME15', 'percentage', 15, 80,  50,  200, 43,  true,  now() + interval '60 days'),
  ('MAADI20',   'percentage', 20, 100, 60,  100, 88,  true,  now() + interval '30 days'),
  ('FLAT50',    'fixed',      50, 200, null, 50, 50,  false, now() - interval '2 days'),
  ('VIP25',     'percentage', 25, 250, 100, 150, 19,  true,  now() + interval '90 days')
on conflict do nothing;

-- ─────────────────────────────────────────────────────────────────────────────
-- Orders — ~45 orders spanning last 30 days using PL/pgSQL DO block
-- ─────────────────────────────────────────────────────────────────────────────
do $$
declare
  -- Branch IDs
  b_maadi    uuid;
  b_nasr     uuid;
  b_zamalek  uuid;

  -- Menu item IDs (by name lookup)
  m_mixed    uuid;  -- Mixed Grill Platter
  m_chicken  uuid;  -- Grilled Chicken
  m_kofta    uuid;  -- Kofta
  m_tawook   uuid;  -- Chicken Tawook
  m_lamb     uuid;  -- Lamb Chops
  m_hummus   uuid;  -- Hummus
  m_fattoush uuid;  -- Fattoush Salad
  m_kibbeh   uuid;  -- Kibbeh
  m_koshari  uuid;  -- Koshari
  m_molokh   uuid;  -- Molokhia with Rabbit
  m_pigeon   uuid;  -- Stuffed Pigeon
  m_hawaw    uuid;  -- Hawawshi
  m_fatta    uuid;  -- Fatta
  m_juice    uuid;  -- Fresh Juice
  m_ayran    uuid;  -- Ayran
  m_karkade  uuid;  -- Karkade
  m_soda     uuid;  -- Soft Drinks
  m_water    uuid;  -- Water
  m_omali    uuid;  -- Om Ali
  m_kunafa   uuid;  -- Kunafa
  m_basb     uuid;  -- Basbousa

  subtotal numeric;
  tax      numeric;
  total    numeric;
  disc     numeric;

begin
  -- ── Resolve branch IDs ─────────────────────────────────────────────────
  select id into b_maadi   from branches where name = 'Maadi Branch'     limit 1;
  select id into b_nasr    from branches where name = 'Nasr City Branch'  limit 1;
  select id into b_zamalek from branches where name = 'Zamalek Branch'    limit 1;

  -- ── Resolve menu item IDs ───────────────────────────────────────────────
  select id into m_mixed   from menu_items where name = 'Mixed Grill Platter'    limit 1;
  select id into m_chicken from menu_items where name = 'Grilled Chicken'        limit 1;
  select id into m_kofta   from menu_items where name = 'Kofta'                  limit 1;
  select id into m_tawook  from menu_items where name = 'Chicken Tawook'         limit 1;
  select id into m_lamb    from menu_items where name = 'Lamb Chops'             limit 1;
  select id into m_hummus  from menu_items where name = 'Hummus'                 limit 1;
  select id into m_fattoush from menu_items where name = 'Fattoush Salad'        limit 1;
  select id into m_kibbeh  from menu_items where name = 'Kibbeh'                 limit 1;
  select id into m_koshari from menu_items where name = 'Koshari'                limit 1;
  select id into m_molokh  from menu_items where name = 'Molokhia with Rabbit'   limit 1;
  select id into m_pigeon  from menu_items where name = 'Stuffed Pigeon'         limit 1;
  select id into m_hawaw   from menu_items where name = 'Hawawshi'               limit 1;
  select id into m_fatta   from menu_items where name = 'Fatta'                  limit 1;
  select id into m_juice   from menu_items where name = 'Fresh Juice'            limit 1;
  select id into m_ayran   from menu_items where name = 'Ayran'                  limit 1;
  select id into m_karkade from menu_items where name = 'Karkade'                limit 1;
  select id into m_soda    from menu_items where name = 'Soft Drinks'            limit 1;
  select id into m_water   from menu_items where name = 'Water'                  limit 1;
  select id into m_omali   from menu_items where name = 'Om Ali'                 limit 1;
  select id into m_kunafa  from menu_items where name = 'Kunafa'                 limit 1;
  select id into m_basb    from menu_items where name = 'Basbousa'               limit 1;

  -- ────────────────────────────────────────────────────────────────────────
  -- Helper: build a single order-item JSONB object
  -- ────────────────────────────────────────────────────────────────────────

  -- ── DELIVERED orders (past 30 days) ─────────────────────────────────────

  -- Order 1 — 30 days ago, Maadi, dine-in
  subtotal := 189 + 35 + 20;  disc := 0;  tax := round((subtotal - disc) * 0.14, 2);  total := subtotal - disc + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0001', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter',  'menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',189,'totalPrice',189,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',               'menuItemNameAr','حمص',          'quantity',1,'unitPrice',35, 'totalPrice',35, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_water,   'menuItemName','Water',                'menuItemNameAr','مياه',          'quantity',2,'unitPrice',10, 'totalPrice',20, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'أحمد محمود', '+20 100 123 4567', '5',
    now() - interval '30 days', now() - interval '30 days');

  -- Order 2 — 28 days ago, Nasr City, takeaway
  subtotal := 95 + 38 + 25 + 20;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0002', b_nasr, 'Nasr City Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_chicken, 'menuItemName','Grilled Chicken',  'menuItemNameAr','دجاج مشوي', 'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',   'menuItemNameAr','سلطة فتوش', 'quantity',1,'unitPrice',38,'totalPrice',38,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',          'menuItemNameAr','كركدية',    'quantity',1,'unitPrice',25,'totalPrice',25,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',      'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'سارة علي', '+20 101 234 5678',
    now() - interval '28 days', now() - interval '28 days');

  -- Order 3 — 27 days ago, Zamalek, delivery
  subtotal := 65 + 60 + 20 + 10;  disc := 13;  tax := round((subtotal - disc) * 0.14, 2);  total := subtotal - disc + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0003', b_zamalek, 'Zamalek Branch', 'delivered', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_hawaw,   'menuItemName','Hawawshi',     'menuItemNameAr','حواوشي', 'quantity',1,'unitPrice',65,'totalPrice',65,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',       'menuItemNameAr','كنافة',  'quantity',1,'unitPrice',60,'totalPrice',60,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',  'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_water,   'menuItemName','Water',        'menuItemNameAr','مياه',   'quantity',1,'unitPrice',10,'totalPrice',10,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'محمد عبد الله', '+20 102 345 6789', 'WELCOME15', 13,
    now() - interval '27 days', now() - interval '27 days');

  -- Order 4 — 25 days ago, Maadi, dine-in, larger table
  subtotal := 339 + 42 + 38 + 55 + 40 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0004', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter',  'menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',339,'totalPrice',339,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','for 2 persons'),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',       'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',       'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',38, 'totalPrice',38, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',               'menuItemNameAr','كبة',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',              'menuItemNameAr','كركدية',       'quantity',2,'unitPrice',20, 'totalPrice',40, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',               'menuItemNameAr','أم علي',       'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'نور الشريف', '+20 105 678 9012', '12',
    now() - interval '25 days', now() - interval '25 days');

  -- Order 5 — 23 days ago, Nasr City, takeaway
  subtotal := 85 + 35 + 20 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0005', b_nasr, 'Nasr City Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_tawook,  'menuItemName','Chicken Tawook',  'menuItemNameAr','دجاج توق',  'quantity',1,'unitPrice',85,'totalPrice',85,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',           'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_ayran,   'menuItemName','Ayran',            'menuItemNameAr','عيران',      'quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',      'menuItemNameAr','عصير طازج',  'quantity',1,'unitPrice',40,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'عمر إبراهيم', '+20 104 567 8901',
    now() - interval '23 days', now() - interval '23 days');

  -- Order 6 — 21 days ago, Zamalek, dine-in
  subtotal := 110 + 55 + 65 + 25;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0006', b_zamalek, 'Zamalek Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_molokh,  'menuItemName','Molokhia with Rabbit', 'menuItemNameAr','ملوخية بالأرانب', 'quantity',1,'unitPrice',110,'totalPrice',110,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fatta,   'menuItemName','Fatta',                'menuItemNameAr','فتة',             'quantity',1,'unitPrice',95, 'totalPrice',95, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',               'menuItemNameAr','كنافة',           'quantity',1,'unitPrice',65, 'totalPrice',65, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','with cheese'),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',              'menuItemNameAr','كركدية',          'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'هند مصطفى', '+20 107 890 1234', '3',
    now() - interval '21 days', now() - interval '21 days');

  -- Order 7 — 20 days ago, Maadi, delivery, cancelled
  subtotal := 45 + 20 + 20;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0007', b_maadi, 'Maadi Branch', 'cancelled', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',       'menuItemNameAr','كشري',          'quantity',1,'unitPrice',45,'totalPrice',45,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',   'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_water,   'menuItemName','Water',         'menuItemNameAr','مياه',          'quantity',2,'unitPrice',10,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'unpaid', 'فاطمة حسن', '+20 103 456 7890',
    now() - interval '20 days', now() - interval '20 days');

  -- Order 8 — 18 days ago, Nasr City, dine-in
  subtotal := 189 + 55 + 42 + 40 + 40 + 55;  disc := 56.7;  tax := round((subtotal - 56.7) * 0.14, 2);  total := subtotal - 56.7 + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0008', b_nasr, 'Nasr City Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter', 'menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',189,'totalPrice',189,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',              'menuItemNameAr','كبة',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',      'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',         'menuItemNameAr','عصير طازج',   'quantity',2,'unitPrice',35, 'totalPrice',70, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','mango'),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',              'menuItemNameAr','أم علي',      'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, 56.7, tax, total, 'card', 'paid', 'أحمد محمود', '+20 100 123 4567', '8', 'RAMADAN30', 56.7,
    now() - interval '18 days', now() - interval '18 days');

  -- Order 9 — 17 days ago, Zamalek, takeaway
  subtotal := 129 + 35 + 25 + 60;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0009', b_zamalek, 'Zamalek Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_pigeon,  'menuItemName','Stuffed Pigeon', 'menuItemNameAr','حمام محشي', 'quantity',1,'unitPrice',129,'totalPrice',129,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','freekeh'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',         'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35, 'totalPrice',35, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',        'menuItemNameAr','كركدية',    'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',         'menuItemNameAr','كنافة',     'quantity',1,'unitPrice',60, 'totalPrice',60, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'منى رضا', '+20 109 012 3456',
    now() - interval '17 days', now() - interval '17 days');

  -- Order 10 — 15 days ago, Maadi, dine-in
  subtotal := 95 + 75 + 42 + 20 + 20 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0010', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_chicken, 'menuItemName','Grilled Chicken', 'menuItemNameAr','دجاج مشوي', 'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kofta,   'menuItemName','Kofta',           'menuItemNameAr','كفتة',      'quantity',1,'unitPrice',75,'totalPrice',75,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',  'menuItemNameAr','سلطة فتوش', 'quantity',1,'unitPrice',42,'totalPrice',42,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_ayran,   'menuItemName','Ayran',           'menuItemNameAr','عيران',     'quantity',2,'unitPrice',20,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_basb,    'menuItemName','Basbousa',        'menuItemNameAr','بسبوسة',   'quantity',1,'unitPrice',40,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'عمر إبراهيم', '+20 104 567 8901', '2',
    now() - interval '15 days', now() - interval '15 days');

  -- Order 11 — 14 days ago, Nasr City, delivery
  subtotal := 65 + 45 + 20;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0011', b_nasr, 'Nasr City Branch', 'delivered', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_hawaw,   'menuItemName','Hawawshi',  'menuItemNameAr','حواوشي', 'quantity',1,'unitPrice',65,'totalPrice',65,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',   'menuItemNameAr','كشري',   'quantity',1,'unitPrice',45,'totalPrice',45,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','large'),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks','menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'كريم وليد', '+20 106 789 0123',
    now() - interval '14 days', now() - interval '14 days');

  -- Order 12 — 12 days ago, Zamalek, dine-in
  subtotal := 339 + 38 + 55 + 65 + 50 + 80;  disc := 101.8;  tax := round((subtotal - 101.8) * 0.14, 2);  total := subtotal - 101.8 + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0012', b_zamalek, 'Zamalek Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter', 'menuItemNameAr','مشاوي مشكلة','quantity',1,'unitPrice',339,'totalPrice',339,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','for 2'),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',      'menuItemNameAr','سلطة فتوش', 'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',              'menuItemNameAr','كبة',        'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','6 pieces'),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',              'menuItemNameAr','كنافة',     'quantity',1,'unitPrice',65, 'totalPrice',65, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',         'menuItemNameAr','عصير طازج', 'quantity',2,'unitPrice',40, 'totalPrice',80, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','strawberry')
    ),
    subtotal, 101.8, tax, total, 'card', 'paid', 'نور الشريف', '+20 105 678 9012', '15', 'RAMADAN30', 101.8,
    now() - interval '12 days', now() - interval '12 days');

  -- Order 13 — 11 days ago, Maadi, takeaway
  subtotal := 149 + 35 + 25 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0013', b_maadi, 'Maadi Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_lamb,    'menuItemName','Lamb Chops',  'menuItemNameAr','ضلوع خروف', 'quantity',1,'unitPrice',149,'totalPrice',149,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',      'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35, 'totalPrice',35, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','with pine'),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',     'menuItemNameAr','كركدية',    'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice', 'menuItemNameAr','عصير طازج', 'quantity',1,'unitPrice',40, 'totalPrice',40, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','mango')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'منى رضا', '+20 109 012 3456',
    now() - interval '11 days', now() - interval '11 days');

  -- Order 14 — 10 days ago, Nasr City, dine-in
  subtotal := 110 + 95 + 42 + 25 + 20 + 55;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0014', b_nasr, 'Nasr City Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_molokh,  'menuItemName','Molokhia with Rabbit','menuItemNameAr','ملوخية بالأرانب', 'quantity',1,'unitPrice',110,'totalPrice',110,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fatta,   'menuItemName','Fatta',               'menuItemNameAr','فتة',             'quantity',1,'unitPrice',95, 'totalPrice',95, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',      'menuItemNameAr','سلطة فتوش',       'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',             'menuItemNameAr','كركدية',          'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','hot'),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',         'menuItemNameAr','مشروبات غازية',   'quantity',1,'unitPrice',20, 'totalPrice',20, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',              'menuItemNameAr','أم علي',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','sharing')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'سارة علي', '+20 101 234 5678', '7',
    now() - interval '10 days', now() - interval '10 days');

  -- Order 15 — 9 days ago, Zamalek, delivery
  subtotal := 85 + 35 + 20 + 20;  disc := 16;  tax := round((subtotal - 16) * 0.14, 2);  total := subtotal - 16 + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0015', b_zamalek, 'Zamalek Branch', 'delivered', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_tawook,  'menuItemName','Chicken Tawook', 'menuItemNameAr','دجاج توق',      'quantity',1,'unitPrice',85,'totalPrice',85,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','4 skewers'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',         'menuItemNameAr','حمص',            'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_ayran,   'menuItemName','Ayran',          'menuItemNameAr','عيران',          'quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_water,   'menuItemName','Water',          'menuItemNameAr','مياه',           'quantity',2,'unitPrice',10,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, 16, tax, total, 'cash', 'paid', 'يوسف طارق', '+20 108 901 2345', 'WELCOME15', 16,
    now() - interval '9 days', now() - interval '9 days');

  -- Order 16 — 8 days ago, Maadi, dine-in
  subtotal := 599 + 42 + 38 + 55 + 60 + 80 + 40 + 80;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0016', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter','menuItemNameAr','مشاوي مشكلة','quantity',1,'unitPrice',599,'totalPrice',599,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','family 4 persons'),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',     'menuItemNameAr','سلطة فتوش',  'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',     'menuItemNameAr','سلطة فتوش',  'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',             'menuItemNameAr','كبة',        'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',             'menuItemNameAr','كنافة',      'quantity',1,'unitPrice',60, 'totalPrice',60, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',        'menuItemNameAr','عصير طازج',  'quantity',2,'unitPrice',40, 'totalPrice',80, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_basb,    'menuItemName','Basbousa',           'menuItemNameAr','بسبوسة',    'quantity',2,'unitPrice',40, 'totalPrice',80, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'أحمد محمود', '+20 100 123 4567', '20',
    now() - interval '8 days', now() - interval '8 days');

  -- Order 17 — 7 days ago, Nasr City, delivery, cancelled
  subtotal := 95 + 20;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0017', b_nasr, 'Nasr City Branch', 'cancelled', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_chicken, 'menuItemName','Grilled Chicken','menuItemNameAr','دجاج مشوي', 'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',   'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'unpaid', 'محمد عبد الله', '+20 102 345 6789',
    now() - interval '7 days', now() - interval '7 days');

  -- Order 18 — 6 days ago, Zamalek, dine-in
  subtotal := 75 + 55 + 35 + 25;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0018', b_zamalek, 'Zamalek Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_kofta,   'menuItemName','Kofta',         'menuItemNameAr','كفتة',      'quantity',1,'unitPrice',75,'totalPrice',75,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','4 skewers'),
      jsonb_build_object('menuItemId',m_fatta,   'menuItemName','Fatta',         'menuItemNameAr','فتة',       'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',        'menuItemNameAr','حمص',       'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',       'menuItemNameAr','كركدية',   'quantity',1,'unitPrice',25,'totalPrice',25,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'هند مصطفى', '+20 107 890 1234', '4',
    now() - interval '6 days', now() - interval '6 days');

  -- Order 19 — 5 days ago, Maadi, takeaway
  subtotal := 65 + 45 + 40 + 20;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0019', b_maadi, 'Maadi Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_hawaw,   'menuItemName','Hawawshi',    'menuItemNameAr','حواوشي',   'quantity',1,'unitPrice',65,'totalPrice',65,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','chicken'),
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',     'menuItemNameAr','كشري',     'quantity',1,'unitPrice',45,'totalPrice',45,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice', 'menuItemNameAr','عصير طازج','quantity',1,'unitPrice',40,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','guava'),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks', 'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'عمر إبراهيم', '+20 104 567 8901',
    now() - interval '5 days', now() - interval '5 days');

  -- Order 20 — 4 days ago, Nasr City, dine-in
  subtotal := 189 + 149 + 42 + 55 + 40 + 55 + 60;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0020', b_nasr, 'Nasr City Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter','menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',189,'totalPrice',189,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_lamb,    'menuItemName','Lamb Chops',         'menuItemNameAr','ضلوع خروف',   'quantity',1,'unitPrice',149,'totalPrice',149,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',     'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',             'menuItemNameAr','كبة',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',        'menuItemNameAr','عصير طازج',   'quantity',2,'unitPrice',40, 'totalPrice',80, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',             'menuItemNameAr','أم علي',      'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',             'menuItemNameAr','كنافة',       'quantity',1,'unitPrice',60, 'totalPrice',60, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'نور الشريف', '+20 105 678 9012', '10',
    now() - interval '4 days', now() - interval '4 days');

  -- Order 21 — 3 days ago, Zamalek, delivery
  subtotal := 110 + 45 + 25 + 40;  disc := 27.5;  tax := round((subtotal - 27.5) * 0.14, 2);  total := subtotal - 27.5 + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0021', b_zamalek, 'Zamalek Branch', 'delivered', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_molokh,  'menuItemName','Molokhia with Rabbit','menuItemNameAr','ملوخية بالأرانب', 'quantity',1,'unitPrice',110,'totalPrice',110,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',             'menuItemNameAr','كشري',            'quantity',1,'unitPrice',45, 'totalPrice',45, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',             'menuItemNameAr','كركدية',         'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','cold'),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',         'menuItemNameAr','عصير طازج',      'quantity',1,'unitPrice',40, 'totalPrice',40, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','orange')
    ),
    subtotal, 27.5, tax, total, 'cash', 'paid', 'سارة علي', '+20 101 234 5678', 'MAADI20', 27.5,
    now() - interval '3 days', now() - interval '3 days');

  -- Order 22 — 2 days ago, Maadi, dine-in
  subtotal := 85 + 65 + 35 + 25 + 55;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0022', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_tawook,  'menuItemName','Chicken Tawook', 'menuItemNameAr','دجاج توق',   'quantity',1,'unitPrice',85,'totalPrice',85,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hawaw,   'menuItemName','Hawawshi',       'menuItemNameAr','حواوشي',     'quantity',1,'unitPrice',65,'totalPrice',65,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','beef'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',         'menuItemNameAr','حمص',         'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','with meat'),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',        'menuItemNameAr','كركدية',     'quantity',1,'unitPrice',25,'totalPrice',25,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',         'menuItemNameAr','أم علي',     'quantity',1,'unitPrice',55,'totalPrice',55,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'أحمد محمود', '+20 100 123 4567', '1',
    now() - interval '2 days', now() - interval '2 days');

  -- Order 23 — yesterday, Nasr City, takeaway
  subtotal := 95 + 42 + 25 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0023', b_nasr, 'Nasr City Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_chicken, 'menuItemName','Grilled Chicken', 'menuItemNameAr','دجاج مشوي', 'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','whole'),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',  'menuItemNameAr','سلطة فتوش', 'quantity',1,'unitPrice',42,'totalPrice',42,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_ayran,   'menuItemName','Ayran',           'menuItemNameAr','عيران',     'quantity',1,'unitPrice',25,'totalPrice',25,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',     'menuItemNameAr','عصير طازج', 'quantity',1,'unitPrice',40,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','mango')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'منى رضا', '+20 109 012 3456',
    now() - interval '1 day', now() - interval '1 day');

  -- Order 24 — yesterday, Zamalek, dine-in
  subtotal := 129 + 35 + 55 + 25 + 65;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0024', b_zamalek, 'Zamalek Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_pigeon,  'menuItemName','Stuffed Pigeon','menuItemNameAr','حمام محشي', 'quantity',1,'unitPrice',129,'totalPrice',129,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','rice'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',        'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35, 'totalPrice',35, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fatta,   'menuItemName','Fatta',         'menuItemNameAr','فتة',        'quantity',1,'unitPrice',95, 'totalPrice',95, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',       'menuItemNameAr','كركدية',    'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',        'menuItemNameAr','كنافة',     'quantity',1,'unitPrice',65, 'totalPrice',65, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','cheese')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'هند مصطفى', '+20 107 890 1234', '6',
    now() - interval '1 day', now() - interval '1 day');

  -- ── TODAY'S orders — mix of paid + active ─────────────────────────────

  -- Order 25 — today, Maadi, dine-in, paid/delivered
  subtotal := 189 + 42 + 25 + 55;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0025', b_maadi, 'Maadi Branch', 'delivered', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter','menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',189,'totalPrice',189,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',     'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',            'menuItemNameAr','كركدية',      'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',             'menuItemNameAr','أم علي',      'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'paid', 'نور الشريف', '+20 105 678 9012', '9',
    now() - interval '3 hours', now() - interval '2 hours');

  -- Order 26 — today, Nasr City, takeaway, delivered
  subtotal := 95 + 35 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0026', b_nasr, 'Nasr City Branch', 'delivered', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_chicken, 'menuItemName','Grilled Chicken','menuItemNameAr','دجاج مشوي', 'quantity',1,'unitPrice',95,'totalPrice',95,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','half'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',         'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',    'menuItemNameAr','عصير طازج', 'quantity',1,'unitPrice',40,'totalPrice',40,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','orange')
    ),
    subtotal, disc, tax, total, 'cash', 'paid', 'عمر إبراهيم', '+20 104 567 8901',
    now() - interval '2 hours', now() - interval '1 hour');

  -- Order 27 — today, Zamalek, delivery, ready to deliver
  subtotal := 110 + 45 + 25 + 55;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0027', b_zamalek, 'Zamalek Branch', 'ready', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_molokh,  'menuItemName','Molokhia with Rabbit','menuItemNameAr','ملوخية بالأرانب', 'quantity',1,'unitPrice',110,'totalPrice',110,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','chicken'),
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',             'menuItemNameAr','كشري',            'quantity',1,'unitPrice',45, 'totalPrice',45, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',             'menuItemNameAr','كركدية',          'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','cold'),
      jsonb_build_object('menuItemId',m_omali,   'menuItemName','Om Ali',              'menuItemNameAr','أم علي',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'cash', 'unpaid', 'سارة علي', '+20 101 234 5678',
    now() - interval '90 minutes', now() - interval '30 minutes');

  -- Order 28 — today, Maadi, dine-in, preparing in kitchen
  subtotal := 85 + 75 + 35 + 20 + 60;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, created_at, updated_at)
  values ('ORD-0028', b_maadi, 'Maadi Branch', 'preparing', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_tawook,  'menuItemName','Chicken Tawook','menuItemNameAr','دجاج توق', 'quantity',1,'unitPrice',85,'totalPrice',85,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','4 skewers'),
      jsonb_build_object('menuItemId',m_kofta,   'menuItemName','Kofta',         'menuItemNameAr','كفتة',     'quantity',1,'unitPrice',75,'totalPrice',75,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','2 skewers'),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',        'menuItemNameAr','حمص',       'quantity',1,'unitPrice',35,'totalPrice',35,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','large'),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks',   'menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','pepsi'),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',        'menuItemNameAr','كنافة',    'quantity',1,'unitPrice',60,'totalPrice',60,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','cream')
    ),
    subtotal, disc, tax, total, 'card', 'unpaid', 'أحمد محمود', '+20 100 123 4567', '3',
    now() - interval '45 minutes', now() - interval '20 minutes');

  -- Order 29 — today, Nasr City, dine-in, confirmed
  subtotal := 189 + 42 + 55 + 40 + 40;  disc := 56.7;  tax := round((subtotal - 56.7) * 0.14, 2);  total := subtotal - 56.7 + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, table_number, coupon_code, coupon_discount, created_at, updated_at)
  values ('ORD-0029', b_nasr, 'Nasr City Branch', 'confirmed', 'dine-in',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_mixed,   'menuItemName','Mixed Grill Platter','menuItemNameAr','مشاوي مشكلة', 'quantity',1,'unitPrice',189,'totalPrice',189,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','for 1'),
      jsonb_build_object('menuItemId',m_fattoush,'menuItemName','Fattoush Salad',     'menuItemNameAr','سلطة فتوش',   'quantity',1,'unitPrice',42, 'totalPrice',42, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_kibbeh,  'menuItemName','Kibbeh',             'menuItemNameAr','كبة',          'quantity',1,'unitPrice',55, 'totalPrice',55, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','3 pieces'),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice',        'menuItemNameAr','عصير طازج',   'quantity',2,'unitPrice',40, 'totalPrice',80, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','strawberry')
    ),
    subtotal, 56.7, tax, total, 'card', 'unpaid', 'نور الشريف', '+20 105 678 9012', '14', 'RAMADAN30', 56.7,
    now() - interval '25 minutes', now() - interval '15 minutes');

  -- Order 30 — today, Zamalek, delivery, pending
  subtotal := 65 + 45 + 20 + 40;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0030', b_zamalek, 'Zamalek Branch', 'pending', 'delivery',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_hawaw,   'menuItemName','Hawawshi',   'menuItemNameAr','حواوشي',   'quantity',2,'unitPrice',65,'totalPrice',130,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','one beef one chicken'),
      jsonb_build_object('menuItemId',m_koshari, 'menuItemName','Koshari',    'menuItemNameAr','كشري',     'quantity',1,'unitPrice',45,'totalPrice',45, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_soda,    'menuItemName','Soft Drinks','menuItemNameAr','مشروبات غازية','quantity',1,'unitPrice',20,'totalPrice',20,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','7up'),
      jsonb_build_object('menuItemId',m_juice,   'menuItemName','Fresh Juice','menuItemNameAr','عصير طازج','quantity',1,'unitPrice',40,'totalPrice',40, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','mango')
    ),
    170, disc, tax, 170 + tax, 'cash', 'unpaid', 'كريم وليد', '+20 106 789 0123',
    now() - interval '10 minutes', now() - interval '10 minutes');

  -- Order 31 — today, Maadi, takeaway, pending
  subtotal := 149 + 35 + 65 + 25;  disc := 0;  tax := round(subtotal * 0.14, 2);  total := subtotal + tax;
  insert into orders (order_number, branch_id, branch_name, status, type, items, subtotal, discount, tax, total, payment_method, payment_status, customer_name, customer_phone, created_at, updated_at)
  values ('ORD-0031', b_maadi, 'Maadi Branch', 'pending', 'takeaway',
    jsonb_build_array(
      jsonb_build_object('menuItemId',m_lamb,    'menuItemName','Lamb Chops',  'menuItemNameAr','ضلوع خروف', 'quantity',1,'unitPrice',149,'totalPrice',149,'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_hummus,  'menuItemName','Hummus',      'menuItemNameAr','حمص',        'quantity',1,'unitPrice',35, 'totalPrice',35, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','large'),
      jsonb_build_object('menuItemId',m_kunafa,  'menuItemName','Kunafa',      'menuItemNameAr','كنافة',     'quantity',1,'unitPrice',65, 'totalPrice',65, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes',''),
      jsonb_build_object('menuItemId',m_karkade, 'menuItemName','Karkade',     'menuItemNameAr','كركدية',    'quantity',1,'unitPrice',25, 'totalPrice',25, 'selectedModifiers','[]'::jsonb,'modifiersPrice',0,'notes','')
    ),
    subtotal, disc, tax, total, 'card', 'unpaid', 'منى رضا', '+20 109 012 3456',
    now() - interval '5 minutes', now() - interval '5 minutes');

end;
$$;
