-- ==========================================
-- SUPABASE DATABASE SCHEMA
-- ==========================================
-- Hệ thống Quản lý Thăm thân Quân đội
-- File này chỉ chứa cấu trúc bảng
-- Các RLS policies nằm trong file policy.sql
-- ==========================================

-- ==========================================
-- 1. BẢNG ĐƠN VỊ QUÂN ĐỘI
-- ==========================================

CREATE TABLE IF NOT EXISTS units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  code TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert sample units
INSERT INTO units (name, code) VALUES
  ('Sư đoàn 1', 'SD1'),
  ('Sư đoàn 2', 'SD2'),
  ('Lữ đoàn 102', 'LD102'),
  ('Trung đoàn 101', 'TD101'),
  ('Tiểu đoàn 1', 'TiD1')
ON CONFLICT (code) DO NOTHING;

-- ==========================================
-- 2. BẢNG PROFILES (Mở rộng từ auth.users)
-- ==========================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  phone TEXT,
  cccd TEXT,
  cccd_front_url TEXT,
  cccd_back_url TEXT,
  role TEXT DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Unique indexes (cho phép NULL)
CREATE UNIQUE INDEX IF NOT EXISTS profiles_phone_unique 
  ON profiles(phone) WHERE phone IS NOT NULL AND phone != '';
CREATE UNIQUE INDEX IF NOT EXISTS profiles_cccd_unique 
  ON profiles(cccd) WHERE cccd IS NOT NULL AND cccd != '';

-- ==========================================
-- 3. BẢNG QUÂN NHÂN ĐÃ LƯU
-- ==========================================

CREATE TABLE IF NOT EXISTS soldiers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  rank TEXT,
  position TEXT,
  unit_id UUID REFERENCES units(id),
  relationship TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 4. BẢNG YÊU CẦU THĂM GẶP
-- ==========================================

CREATE TABLE IF NOT EXISTS visit_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES profiles(id) ON DELETE CASCADE,
  soldier_id UUID REFERENCES soldiers(id),
  soldier_name TEXT NOT NULL,
  soldier_rank TEXT,
  soldier_unit_id UUID REFERENCES units(id),
  relationship TEXT NOT NULL,
  visit_date DATE NOT NULL,
  time_slot TEXT CHECK (time_slot IN ('morning', 'afternoon')),
  reason TEXT,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  qr_code TEXT,
  reviewed_by UUID REFERENCES profiles(id),
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ==========================================
-- 5. ENABLE RLS (bắt buộc)
-- ==========================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE soldiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE visit_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE units ENABLE ROW LEVEL SECURITY;

-- ==========================================
-- 6. XÓA TRIGGER CŨ (nếu có)
-- ==========================================

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
DROP FUNCTION IF EXISTS handle_new_user();

-- ==========================================
-- HOÀN TẤT!
-- ==========================================
-- Sau khi chạy file này, chạy tiếp file policy.sql
-- để thiết lập các RLS policies
-- ==========================================
