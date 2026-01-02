-- ==========================================
-- RLS POLICIES (COMPLETE VERSION)
-- ==========================================
-- Hệ thống Quản lý Thăm thân Quân đội
-- File này chứa tất cả RLS policies
-- Chạy file này SAU KHI chạy schema.sql
-- ==========================================

-- ==========================================
-- PHẦN 1: XÓA TẤT CẢ POLICIES CŨ
-- ==========================================

-- 1.1 Units policies
DROP POLICY IF EXISTS "Anyone can view units" ON units;

-- 1.2 Profiles policies
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Admins can view all profiles" ON profiles;
DROP POLICY IF EXISTS "Admins can update all profiles" ON profiles;
DROP POLICY IF EXISTS "Users can view own profile or admin" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile or admin" ON profiles;
DROP POLICY IF EXISTS "profiles_insert_own" ON profiles;
DROP POLICY IF EXISTS "profiles_select" ON profiles;
DROP POLICY IF EXISTS "profiles_update" ON profiles;

-- 1.3 Soldiers policies
DROP POLICY IF EXISTS "Users can manage own soldiers" ON soldiers;

-- 1.4 Visit requests policies
DROP POLICY IF EXISTS "Users can view own requests" ON visit_requests;
DROP POLICY IF EXISTS "Users can insert own requests" ON visit_requests;
DROP POLICY IF EXISTS "Admins can view all requests" ON visit_requests;
DROP POLICY IF EXISTS "Admins can update all requests" ON visit_requests;
DROP POLICY IF EXISTS "visit_requests_select" ON visit_requests;
DROP POLICY IF EXISTS "visit_requests_insert" ON visit_requests;
DROP POLICY IF EXISTS "visit_requests_update" ON visit_requests;

-- 1.5 Storage policies
DROP POLICY IF EXISTS "Allow authenticated uploads" ON storage.objects;
DROP POLICY IF EXISTS "Allow public read" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to update own files" ON storage.objects;
DROP POLICY IF EXISTS "Allow users to delete own files" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload own cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can read cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Users can update own cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete own cccd images" ON storage.objects;
DROP POLICY IF EXISTS "Admins can manage all cccd images" ON storage.objects;

-- 1.6 Xóa functions cũ
DROP FUNCTION IF EXISTS is_admin();
DROP FUNCTION IF EXISTS get_my_role();

-- ==========================================
-- PHẦN 2: TẠO FUNCTION BYPASS RLS
-- ==========================================
-- Function này chạy với quyền owner và bỏ qua RLS
-- Tránh infinite recursion khi query profiles trong policy

CREATE OR REPLACE FUNCTION get_my_role()
RETURNS TEXT
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
  SELECT role FROM profiles WHERE id = auth.uid()
$$;

GRANT EXECUTE ON FUNCTION get_my_role() TO authenticated;

-- ==========================================
-- PHẦN 3: UNITS POLICIES
-- ==========================================

CREATE POLICY "Anyone can view units" ON units 
  FOR SELECT USING (true);

-- ==========================================
-- PHẦN 4: PROFILES POLICIES
-- ==========================================

-- Insert: chỉ cho phép insert profile của chính mình
CREATE POLICY "profiles_insert_own" ON profiles
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = id);

-- Select: cho phép xem profile của mình HOẶC nếu là admin
CREATE POLICY "profiles_select" ON profiles 
  FOR SELECT TO authenticated
  USING (
    auth.uid() = id 
    OR 
    get_my_role() = 'admin'
  );

-- Update: cho phép update profile của mình HOẶC nếu là admin  
CREATE POLICY "profiles_update" ON profiles 
  FOR UPDATE TO authenticated
  USING (
    auth.uid() = id 
    OR 
    get_my_role() = 'admin'
  );

-- ==========================================
-- PHẦN 5: SOLDIERS POLICIES
-- ==========================================

CREATE POLICY "Users can manage own soldiers" ON soldiers
  FOR ALL TO authenticated
  USING (auth.uid() = user_id);

-- ==========================================
-- PHẦN 6: VISIT_REQUESTS POLICIES
-- ==========================================

-- Select: user xem của mình, admin xem tất cả
CREATE POLICY "visit_requests_select" ON visit_requests
  FOR SELECT TO authenticated
  USING (
    auth.uid() = user_id 
    OR 
    get_my_role() = 'admin'
  );

-- Insert: chỉ user tạo request của mình
CREATE POLICY "visit_requests_insert" ON visit_requests
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = user_id);

-- Update: chỉ admin có thể update (approve/reject)
CREATE POLICY "visit_requests_update" ON visit_requests
  FOR UPDATE TO authenticated
  USING (get_my_role() = 'admin');

-- ==========================================
-- PHẦN 7: STORAGE BUCKET & POLICIES
-- ==========================================

-- 7.1 Đảm bảo bucket tồn tại và public
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'cccd-images', 
  'cccd-images', 
  true,
  5242880, -- 5MB limit
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET 
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- 7.2 Cho phép authenticated users upload vào folder của họ
-- Path format: {user_id}/filename
CREATE POLICY "Users can upload own cccd images" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (
    bucket_id = 'cccd-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 7.3 Cho phép public đọc tất cả (bucket đã public)
CREATE POLICY "Anyone can read cccd images" ON storage.objects
  FOR SELECT TO public
  USING (bucket_id = 'cccd-images');

-- 7.4 Cho phép users update file của họ
CREATE POLICY "Users can update own cccd images" ON storage.objects
  FOR UPDATE TO authenticated
  USING (
    bucket_id = 'cccd-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 7.5 Cho phép users delete file của họ
CREATE POLICY "Users can delete own cccd images" ON storage.objects
  FOR DELETE TO authenticated
  USING (
    bucket_id = 'cccd-images' 
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- 7.6 Cho phép admin quản lý tất cả files
CREATE POLICY "Admins can manage all cccd images" ON storage.objects
  FOR ALL TO authenticated
  USING (
    bucket_id = 'cccd-images'
    AND get_my_role() = 'admin'
  );

-- ==========================================
-- PHẦN 8: TẠO/CẬP NHẬT ADMIN USER
-- ==========================================

-- Tạo hoặc update profile admin cho user đã đăng ký
INSERT INTO profiles (id, full_name, phone, role, status)
SELECT 
  id,
  'Administrator',
  '0000000000',
  'admin',
  'approved'
FROM auth.users 
WHERE email = 'user0000@soliderplus.local'
ON CONFLICT (id) DO UPDATE SET 
  role = 'admin', 
  status = 'approved';

-- ==========================================
-- HOÀN TẤT!
-- ==========================================
-- Thứ tự chạy:
-- 1. schema.sql (tạo bảng)
-- 2. policy.sql (tạo policies) <-- file này
--
-- Sau khi chạy:
-- 1. Xóa user cũ đã đăng ký lỗi (nếu có)
-- 2. Đăng ký lại tài khoản mới
-- 3. Kiểm tra ảnh CCCD trong Storage
-- ==========================================
