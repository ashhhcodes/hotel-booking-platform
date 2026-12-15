-- ============================================================================
-- THE AURELIA GRAND — DATABASE SCHEMA, ATOMIC BOOKING RPC & SEED DATA
-- ============================================================================

-- 1. ROOMS TABLE (40 Physical Rooms across 4 Floors)
CREATE TABLE IF NOT EXISTS rooms (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  room_number TEXT UNIQUE NOT NULL,
  floor INT NOT NULL CHECK (floor BETWEEN 1 AND 4),
  category TEXT NOT NULL,
  slug TEXT NOT NULL,
  price_per_night INT NOT NULL,
  max_guests INT NOT NULL,
  size_sqft INT NOT NULL,
  bed_type TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'maintenance')),
  description TEXT NOT NULL,
  amenities JSONB NOT NULL DEFAULT '[]'::jsonb,
  image_url TEXT NOT NULL
);

-- 2. BOOKINGS TABLE
CREATE TABLE IF NOT EXISTS bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_ref TEXT UNIQUE NOT NULL,
  room_id UUID NOT NULL REFERENCES rooms(id) ON DELETE RESTRICT,
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  check_in DATE NOT NULL,
  check_out DATE NOT NULL,
  guests_count INT NOT NULL DEFAULT 2,
  meal_plan TEXT NOT NULL DEFAULT 'room_only' CHECK (meal_plan IN ('room_only', 'breakfast', 'half_board', 'full_board')),
  addons JSONB NOT NULL DEFAULT '[]'::jsonb,
  promo_code TEXT,
  total_amount INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'checked_in', 'checked_out', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CONSTRAINT valid_date_range CHECK (check_out > check_in)
);

CREATE INDEX IF NOT EXISTS idx_bookings_room_dates ON bookings(room_id, check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_bookings_ref_email ON bookings(booking_ref, guest_email);

-- 3. RESTAURANT MENU ITEMS TABLE
CREATE TABLE IF NOT EXISTS menu_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  meal_period TEXT NOT NULL CHECK (meal_period IN ('breakfast', 'lunch', 'dinner', 'beverages')),
  course TEXT NOT NULL,
  price INT NOT NULL,
  is_veg BOOLEAN NOT NULL DEFAULT true,
  is_signature BOOLEAN NOT NULL DEFAULT false,
  is_available BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. DINING TABLE RESERVATIONS
CREATE TABLE IF NOT EXISTS table_reservations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  guest_name TEXT NOT NULL,
  guest_email TEXT NOT NULL,
  guest_phone TEXT NOT NULL,
  reservation_date DATE NOT NULL,
  meal_period TEXT NOT NULL CHECK (meal_period IN ('breakfast', 'lunch', 'dinner')),
  party_size INT NOT NULL CHECK (party_size BETWEEN 1 AND 20),
  special_requests TEXT,
  status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'seated', 'cancelled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. CONTACT & BANQUET EVENT INQUIRIES
CREATE TABLE IF NOT EXISTS inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_type TEXT NOT NULL CHECK (inquiry_type IN ('contact', 'event')),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  event_date DATE,
  guest_count INT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ============================================================================
-- ATOMIC AVAILABILITY & DOUBLE-BOOKING PREVENTION FUNCTIONS
-- ============================================================================

-- Returns total vs available rooms per tier for a date range
CREATE OR REPLACE FUNCTION get_room_availability(p_check_in DATE, p_check_out DATE)
RETURNS TABLE (
  slug TEXT,
  category TEXT,
  price_per_night INT,
  max_guests INT,
  size_sqft INT,
  bed_type TEXT,
  total_rooms BIGINT,
  available_rooms BIGINT
)
LANGUAGE sql
STABLE
AS $$
  SELECT
    r.slug,
    MAX(r.category) AS category,
    MAX(r.price_per_night) AS price_per_night,
    MAX(r.max_guests) AS max_guests,
    MAX(r.size_sqft) AS size_sqft,
    MAX(r.bed_type) AS bed_type,
    COUNT(r.id) AS total_rooms,
    COUNT(r.id) FILTER (
      WHERE r.status = 'available'
      AND NOT EXISTS (
        SELECT 1 FROM bookings b
        WHERE b.room_id = r.id
          AND b.status IN ('confirmed', 'checked_in')
          AND b.check_in < p_check_out
          AND b.check_out > p_check_in
      )
    ) AS available_rooms
  FROM rooms r
  GROUP BY r.slug
  ORDER BY MIN(r.price_per_night) ASC;
$$;

-- Atomically locks and assigns one free physical room for [p_check_in, p_check_out)
CREATE OR REPLACE FUNCTION create_hotel_booking(
  p_slug TEXT,
  p_guest_name TEXT,
  p_guest_email TEXT,
  p_guest_phone TEXT,
  p_check_in DATE,
  p_check_out DATE,
  p_guests_count INT,
  p_meal_plan TEXT,
  p_addons JSONB,
  p_promo_code TEXT,
  p_total_amount INT
)
RETURNS TABLE (
  booking_id UUID,
  booking_ref TEXT,
  room_number TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_room_id UUID;
  v_room_number TEXT;
  v_booking_id UUID;
  v_booking_ref TEXT;
BEGIN
  IF p_check_out <= p_check_in THEN
    RAISE EXCEPTION 'Check-out date must be after check-in date.';
  END IF;

  SELECT r.id, r.room_number
  INTO v_room_id, v_room_number
  FROM rooms r
  WHERE r.slug = p_slug
    AND r.status = 'available'
    AND NOT EXISTS (
      SELECT 1
      FROM bookings b
      WHERE b.room_id = r.id
        AND b.status IN ('confirmed', 'checked_in')
        AND b.check_in < p_check_out
        AND b.check_out > p_check_in
    )
  ORDER BY r.room_number ASC
  FOR UPDATE SKIP LOCKED
  LIMIT 1;

  IF v_room_id IS NULL THEN
    RAISE EXCEPTION 'No rooms available in this category for the selected dates.';
  END IF;

  LOOP
    v_booking_ref := 'AUR-' || floor(1000 + random() * 9000)::INT::TEXT;
    EXIT WHEN NOT EXISTS (SELECT 1 FROM bookings WHERE bookings.booking_ref = v_booking_ref);
  END LOOP;

  INSERT INTO bookings (
    booking_ref, room_id, guest_name, guest_email, guest_phone,
    check_in, check_out, guests_count, meal_plan, addons, promo_code, total_amount, status
  )
  VALUES (
    v_booking_ref, v_room_id, p_guest_name, lower(trim(p_guest_email)), p_guest_phone,
    p_check_in, p_check_out, p_guests_count, p_meal_plan, COALESCE(p_addons, '[]'::jsonb),
    p_promo_code, p_total_amount, 'confirmed'
  )
  RETURNING id INTO v_booking_id;

  RETURN QUERY SELECT v_booking_id, v_booking_ref, v_room_number;
END;
$$;

-- ============================================================================
-- DEMO RLS POLICIES (Open Read/Write for Demo Prototype)
-- ============================================================================
ALTER TABLE rooms ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE menu_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE table_reservations ENABLE ROW LEVEL SECURITY;
ALTER TABLE inquiries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public full access rooms" ON rooms FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access bookings" ON bookings FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access menu_items" ON menu_items FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access table_reservations" ON table_reservations FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Public full access inquiries" ON inquiries FOR ALL USING (true) WITH CHECK (true);

-- ============================================================================
-- SEED DATA: 40 NUMBERED ROOMS (101-406)
-- ============================================================================

-- Floor 1: 12 Standard Heritage Rooms (101 - 112)
INSERT INTO rooms (room_number, floor, category, slug, price_per_night, max_guests, size_sqft, bed_type, description, amenities, image_url)
SELECT
  (100 + gs)::TEXT,
  1,
  'Standard Heritage',
  'standard-heritage',
  4500,
  2,
  280,
  'Queen Heritage Bed',
  'Restored teakwood furnishings, lime-plastered walls, and quiet colonnade views crafted for restful solo or couple stays.',
  '["High-Speed Wi-Fi", "Rain Shower", "Artisanal Tea Bar", "Work Desk", "Smart TV", "In-Room Safe"]'::jsonb,
  'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=1200&q=80'
FROM generate_series(1, 12) AS gs
ON CONFLICT (room_number) DO NOTHING;

-- Floor 2: 12 Deluxe Garden Rooms (201 - 212)
INSERT INTO rooms (room_number, floor, category, slug, price_per_night, max_guests, size_sqft, bed_type, description, amenities, image_url)
SELECT
  (200 + gs)::TEXT,
  2,
  'Deluxe Garden',
  'deluxe-garden',
  6800,
  3,
  360,
  'King Bed + Window Daybed',
  'Sunlit second-floor sanctuary overlooking the frangipani courtyard with a cushioned reading alcove and brass bath fixtures.',
  '["Courtyard View", "High-Speed Wi-Fi", "Soaking Tub & Rain Shower", "Espresso Machine", "Daybed", "24h Room Service"]'::jsonb,
  'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1200&q=80'
FROM generate_series(1, 12) AS gs
ON CONFLICT (room_number) DO NOTHING;

-- Floor 3: 10 Executive Balcony Rooms (301 - 310)
INSERT INTO rooms (room_number, floor, category, slug, price_per_night, max_guests, size_sqft, bed_type, description, amenities, image_url)
SELECT
  (300 + gs)::TEXT,
  3,
  'Executive Balcony',
  'executive-balcony',
  9500,
  3,
  450,
  'King Canopy Bed',
  'Expansive third-floor residence featuring a private stone veranda, outdoor lounge seating, and complimentary evening turndown.',
  '["Private Balcony", "High-Speed Wi-Fi", "Deep Soaking Tub", "Nespresso Bar", "Lounge Seating", "Priority Dining Seating"]'::jsonb,
  'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=80'
FROM generate_series(1, 10) AS gs
ON CONFLICT (room_number) DO NOTHING;

-- Floor 4: 6 Royal Suites (401 - 406)
INSERT INTO rooms (room_number, floor, category, slug, price_per_night, max_guests, size_sqft, bed_type, description, amenities, image_url)
SELECT
  (400 + gs)::TEXT,
  4,
  'Royal Suite',
  'royal-suite',
  15000,
  4,
  720,
  'Four-Poster King + Living Salon',
  'Top-floor corner suite with separate drawing room, four-poster bed, marble spa bath, and dedicated butler service.',
  '["Separate Living Room", "Panoramic Terrace", "Dedicated Butler", "Marble Spa Bath", "Complimentary Minibar", "Airport Transfer Credit"]'::jsonb,
  'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=1200&q=80'
FROM generate_series(1, 6) AS gs
ON CONFLICT (room_number) DO NOTHING;

-- ============================================================================
-- SEED DATA: 24 RESTAURANT MENU ITEMS (BREAKFAST, LUNCH, DINNER, BEVERAGES)
-- ============================================================================
INSERT INTO menu_items (name, description, meal_period, course, price, is_veg, is_signature, is_available) VALUES
-- Breakfast (6)
('Malabar Egg Roast & Appam', 'Soft-centered fermented rice hoppers paired with slow-caramelized black pepper egg masala.', 'breakfast', 'Heritage Classics', 420, false, true, true),
('Saffron Poha & Crisp Jalebi Platter', 'Flattened rice tempered with curry leaves, roasted peanuts, pomegranate, and warm saffron jalebi.', 'breakfast', 'Heritage Classics', 340, true, true, true),
('Avocado & Whipped Paneer Sourdough', 'Charred house sourdough topped with smashed Hass avocado, spiced cottage cheese, and dukkah.', 'breakfast', 'Artisanal Bakery', 480, true, false, true),
('Truffle Mushroom Folded Omelette', 'Three free-range eggs folded with wild forest mushrooms, aged cheddar, and chives.', 'breakfast', 'Eggs & Griddle', 460, false, false, true),
('Cardamom Millet Pancakes', 'Finger-millet and oat pancakes layered with caramelized figs, toasted almonds, and wildflower honey.', 'breakfast', 'Eggs & Griddle', 390, true, false, true),
('South Indian Filter Kaapi & Idli Trio', 'Steamed heirloom rice idlis served with three stone-ground chutneys, drumstick sambar, and brass-davara filter coffee.', 'breakfast', 'Heritage Classics', 320, true, false, true),

-- Lunch (6)
('Aurelia Courtyard Thali (Vegetarian)', 'Seasonal harvest platter with Dal Bukhara, Paneer Lababdar, subz pulao, garlic naan, raita, and gulab jamun.', 'lunch', 'Thalis & Mains', 780, true, true, true),
('Aurelia Courtyard Thali (Coastal & Grill)', 'Signature tasting platter featuring Malabar prawn curry, murgh tikka, steamed red rice, appam, and dessert.', 'lunch', 'Thalis & Mains', 920, false, true, true),
('Smoked Burrata & Roasted Fig Salad', 'Heirloom tomatoes, creamy burrata, balsamic-glazed figs, arugula, and toasted pine nuts.', 'lunch', 'Small Plates', 560, true, false, true),
('Dum Pukht Subz Biryani', 'Aged basmati rice slow-sealed with saffron, baby potatoes, lotus stem, and rose-water mint raita.', 'lunch', 'Biryani & Rice', 640, true, false, true),
('Chargrilled Sea Bass & Lemon Caper Jus', 'Pan-seared local sea bass served over crushed herbed potatoes and blistered asparagus.', 'lunch', 'Mains', 980, false, false, true),
('Tandoori Broccoli & Walnut Malai', 'Charcoal-roasted florets marinated in hung yogurt, cardamom, and crushed Kashmir walnuts.', 'lunch', 'Small Plates', 520, true, false, true),

-- Dinner (6)
('24-Hour Slow-Cooked Dal Aurelia', 'Whole black urad lentils simmered overnight over charcoal with white butter, ginger, and cream.', 'dinner', 'Mains', 620, true, true, true),
('Nalli Nihari & Sheermal', 'Six-hour braised lamb shanks in aromatic potli spices accompanied by saffron-glazed baked flatbread.', 'dinner', 'Mains', 1150, false, true, true),
('Gucchi & Asparagus Risotto', 'Carnaroli rice finished with Himalayan morel mushrooms, aged parmesan, and cold-pressed olive oil.', 'dinner', 'Mains', 1050, true, false, true),
('Bhatti Ka Murgh Tikka', 'Free-range chicken morsels marinated in roasted spices and hung curd, charred in a clay oven.', 'dinner', 'Starters', 690, false, false, true),
('Paneer Khurchan & Truffle Kulcha', 'Wok-tossed cottage cheese ribbons with bell peppers served alongside black-truffle stuffed kulcha.', 'dinner', 'Mains', 680, true, false, true),
('Pan-Seared Duck Breast & Kokum Glaze', 'Crisp-skinned duck breast with sweet-tart coastal kokum reduction and sweet potato mash.', 'dinner', 'Mains', 1240, false, true, true),

-- Beverages & Desserts (6)
('Kokum & Smoked Salt Spritz', 'House-fermented coastal kokum reduction topped with sparkling botanical water and smoked sea salt.', 'beverages', 'Zero-Proof Craft', 280, true, true, true),
('Single-Estate Chikmagalur Cold Brew', '18-hour cold-steeped Arabica served over hand-carved crystal ice with orange peel.', 'beverages', 'Coffee & Tea', 260, true, false, true),
('Kashmiri Kahwa Samovar Service', 'Green tea infused with Pampore saffron strands, crushed green cardamom, cinnamon, and slivered almonds.', 'beverages', 'Coffee & Tea', 310, true, true, true),
('Alphonso Mango & Pistachio Lassi', 'Churned probiotic yogurt blended with Ratnagiri Alphonso pulp and roasted Iranian pistachios.', 'beverages', 'Zero-Proof Craft', 290, true, false, true),
('Dark Chocolate & Sea Salt Tart', '70% Idukki single-origin dark chocolate ganache in a crisp cocoa sable crust with vanilla bean gelato.', 'beverages', 'Desserts', 440, true, true, true),
('Rosewater Rasmalai Tres Leches', 'Saffron-milk soaked sponge layered with cardamom mascarpone cream and dried rose petals.', 'beverages', 'Desserts', 420, true, false, true);

-- ============================================================================
-- SEED DATA: 3 SAMPLE BOOKINGS (FOR IMMEDIATE ADMIN & LOOKUP TESTING)
-- ============================================================================
INSERT INTO bookings (booking_ref, room_id, guest_name, guest_email, guest_phone, check_in, check_out, guests_count, meal_plan, addons, promo_code, total_amount, status)
SELECT
  'AUR-1001',
  id,
  'Rohan Deshmukh',
  'rohan.demo@example.com',
  '+91 98201 11223',
  CURRENT_DATE,
  CURRENT_DATE + 3,
  2,
  'breakfast',
  '["Airport Sedan Pickup"]'::jsonb,
  'DIRECT15',
  20280,
  'checked_in'
FROM rooms WHERE room_number = '201'
ON CONFLICT (booking_ref) DO NOTHING;

INSERT INTO bookings (booking_ref, room_id, guest_name, guest_email, guest_phone, check_in, check_out, guests_count, meal_plan, addons, promo_code, total_amount, status)
SELECT
  'AUR-1002',
  id,
  'Ananya Kulkarni',
  'ananya.demo@example.com',
  '+91 98111 44556',
  CURRENT_DATE + 1,
  CURRENT_DATE + 4,
  2,
  'half_board',
  '[]'::jsonb,
  NULL,
  49200,
  'confirmed'
FROM rooms WHERE room_number = '401'
ON CONFLICT (booking_ref) DO NOTHING;

INSERT INTO bookings (booking_ref, room_id, guest_name, guest_email, guest_phone, check_in, check_out, guests_count, meal_plan, addons, promo_code, total_amount, status)
SELECT
  'AUR-1003',
  id,
  'Vikramaditya Nair',
  'vikram.demo@example.com',
  '+91 99220 77889',
  CURRENT_DATE + 2,
  CURRENT_DATE + 5,
  2,
  'room_only',
  '["60-Min Spa Session"]'::jsonb,
  'WEEKEND20',
  25300,
  'confirmed'
FROM rooms WHERE room_number = '302'
ON CONFLICT (booking_ref) DO NOTHING;