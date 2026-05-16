-- =====================================================
-- Schema cho app "Đồ Đạc Của Tôi"
-- Chạy file này trong Supabase SQL Editor
-- =====================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- =====================================================
-- Bảng locations (phòng / khu vực)
-- =====================================================
CREATE TABLE IF NOT EXISTS locations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  emoji TEXT NOT NULL DEFAULT '📦',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- =====================================================
-- Bảng items (đồ vật)
-- =====================================================
CREATE TABLE IF NOT EXISTS items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL,
  description TEXT,
  location_id UUID REFERENCES locations(id) ON DELETE SET NULL,
  location_note TEXT,       -- vị trí cụ thể trong phòng
  image_url TEXT,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger tự cập nhật updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER items_updated_at
  BEFORE UPDATE ON items
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- =====================================================
-- Index để search nhanh hơn
-- =====================================================
CREATE INDEX IF NOT EXISTS items_name_idx ON items USING GIN (to_tsvector('simple', name));
CREATE INDEX IF NOT EXISTS items_location_id_idx ON items (location_id);
CREATE INDEX IF NOT EXISTS items_updated_at_idx ON items (updated_at DESC);

-- =====================================================
-- Row Level Security (nếu dùng Auth)
-- Bỏ qua nếu app chỉ dùng anon key
-- =====================================================
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE items ENABLE ROW LEVEL SECURITY;

-- Cho phép anon đọc/ghi (single user app)
CREATE POLICY "Allow all for anon" ON locations FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "Allow all for anon" ON items FOR ALL TO anon USING (true) WITH CHECK (true);

-- =====================================================
-- Dữ liệu mặc định: các phòng phổ biến
-- =====================================================
INSERT INTO locations (name, emoji) VALUES
  ('Phòng ngủ', '🛏️'),
  ('Phòng khách', '🛋️'),
  ('Bếp', '🍳'),
  ('Nhà kho', '📦'),
  ('Phòng làm việc', '💻'),
  ('Nhà tắm', '🚿'),
  ('Garage', '🚗'),
  ('Tủ quần áo', '👔'),
  ('Ban công', '🌿'),
  ('Phòng ăn', '🍽️')
ON CONFLICT DO NOTHING;
