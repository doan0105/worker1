-- =====================================================
-- Tạo Storage bucket cho ảnh đồ vật
-- Chạy trong Supabase SQL Editor SAU schema.sql
-- =====================================================

-- Tạo bucket public "item-images"
INSERT INTO storage.buckets (id, name, public)
VALUES ('item-images', 'item-images', true)
ON CONFLICT (id) DO NOTHING;

-- Cho phép upload và đọc ảnh (anon)
CREATE POLICY "Allow upload for anon"
  ON storage.objects FOR INSERT TO anon
  WITH CHECK (bucket_id = 'item-images');

CREATE POLICY "Allow read for all"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'item-images');

CREATE POLICY "Allow delete for anon"
  ON storage.objects FOR DELETE TO anon
  USING (bucket_id = 'item-images');
