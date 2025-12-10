-- Enable UUID extension just in case (though v13+ has it in core, sometimes explicit is safer for older compat or specific setups)
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) CHECK (role IN ('admin', 'operator', 'viewer')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Screen Groups (Vị trí/Khu vực)
CREATE TABLE IF NOT EXISTS screen_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Screens (Màn hình/Player)
CREATE TABLE IF NOT EXISTS screens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  pairing_code VARCHAR(6) UNIQUE, -- Mã 6 số để pair
  status VARCHAR(20) DEFAULT 'offline' CHECK (status IN ('online', 'offline', 'error')),
  ip_address VARCHAR(45),
  last_heartbeat TIMESTAMP,
  group_id UUID REFERENCES screen_groups(id) ON DELETE SET NULL,
  settings JSONB DEFAULT '{}', -- Config riêng: volume, brightness, resolution
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4. Medias (Kho nội dung)
CREATE TABLE IF NOT EXISTS medias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(20) CHECK (type IN ('image', 'url', 'ticker')),
  url TEXT NOT NULL, -- URL ảnh hoặc Web URL
  duration_default INT DEFAULT 10, -- Giây
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Campaigns (Chiến dịch)
CREATE TABLE IF NOT EXISTS campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  priority INT DEFAULT 1, -- Cao hơn sẽ ưu tiên hiển thị nếu trùng lịch
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Playlist Items (Nội dung trong chiến dịch)
CREATE TABLE IF NOT EXISTS playlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  media_id UUID REFERENCES medias(id) ON DELETE CASCADE,
  display_order INT NOT NULL,
  custom_duration INT, -- Nếu null thì dùng duration_default của media
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Schedules (Lịch phát)
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  screen_id UUID REFERENCES screens(id) ON DELETE CASCADE, -- Null nếu gán cho Group
  group_id UUID REFERENCES screen_groups(id) ON DELETE CASCADE, -- Null nếu gán cho Screen
  -- Cấu hình giờ trong ngày. Ví dụ: [{"start": "08:00", "end": "11:00", "days": [1,2,3,4,5]}]
  time_slots JSONB NOT NULL DEFAULT '[]', 
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 8. Playback Logs (Analytics)
CREATE TABLE IF NOT EXISTS playback_logs (
  id BIGSERIAL PRIMARY KEY,
  screen_id UUID REFERENCES screens(id),
  media_id UUID,
  campaign_id UUID,
  started_at TIMESTAMP NOT NULL,
  duration_ms INT,
  status VARCHAR(20) -- 'success', 'failed'
);
