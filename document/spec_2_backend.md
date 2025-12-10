# SPEC-2: Backend API & Database Design
*Parent Document:* [[spec_1_phần_mềm_digital_signage.md]]
*Linked Document:* [[spec_3_frontend.md]]

## 1. Tổng quan
Tài liệu này quy định chi tiết kỹ thuật cho hệ thống Backend, bao gồm thiết kế Cơ sở dữ liệu, API Endpoints, và logic xử lý nghiệp vụ (Business Logic).
Mục tiêu: Xây dựng hệ thống Backend nhẹ (MVP), deploy trên **Render.com (Free)**, DB **Supabase/Neon (Postgres Free)**.

## 2. Database Schema (PostgreSQL)
Chuẩn hóa các bảng đã định nghĩa ở Spec 1.

```sql
-- 1. Users
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  full_name VARCHAR(100),
  role VARCHAR(20) CHECK (role IN ('admin', 'operator', 'viewer')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 2. Screen Groups (Vị trí/Khu vực)
CREATE TABLE screen_groups (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 3. Screens (Màn hình/Player)
CREATE TABLE screens (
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
CREATE TABLE medias (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  type VARCHAR(20) CHECK (type IN ('image', 'url', 'ticker')),
  url TEXT NOT NULL, -- URL ảnh hoặc Web URL
  duration_default INT DEFAULT 10, -- Giây
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 4.b. Products (Danh mục sản phẩm)
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(50) UNIQUE NOT NULL, -- Mã tìm kiếm nhanh
  name VARCHAR(200) NOT NULL,
  category VARCHAR(50) CHECK (category IN ('Thực Phẩm Tươi Sống', 'Đồ Dùng', 'Thực Phẩm Công Nghệ', 'Hoá Mỹ Phẩm', 'May Mặc')),
  origin VARCHAR(100), -- Xuất xứ
  brand VARCHAR(100), -- Thương hiệu
  unit VARCHAR(50), -- Đơn vị tính (kg, hộp, chai...)
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 5. Campaigns (Chiến dịch)
CREATE TABLE campaigns (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  priority INT DEFAULT 1, -- Cao hơn sẽ ưu tiên hiển thị nếu trùng lịch
  status VARCHAR(20) DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'paused', 'archived')),
  created_at TIMESTAMP DEFAULT NOW()
);

-- 6. Playlist Items (Nội dung trong chiến dịch)
CREATE TABLE playlist_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE,
  media_id UUID REFERENCES medias(id) ON DELETE CASCADE,
  display_order INT NOT NULL,
  custom_duration INT, -- Nếu null thì dùng duration_default của media
  created_at TIMESTAMP DEFAULT NOW()
);

-- 7. Schedules (Lịch phát)
CREATE TABLE schedules (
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
CREATE TABLE playback_logs (
  id BIGSERIAL PRIMARY KEY,
  screen_id UUID REFERENCES screens(id),
  media_id UUID,
  campaign_id UUID,
  started_at TIMESTAMP NOT NULL,
  duration_ms INT,
  status VARCHAR(20) -- 'success', 'failed'
);
```

## 3. API Specification (RESTful)

### A. Authentication
- `POST /api/auth/login`: Trả về JWT Access Token.
- `GET /api/auth/me`: Lấy thông tin user hiện tại.

### B. Màn hình (Player API)
Các API này dành cho App Android TV gọi lên.
- `POST /api/player/pair`: Gửi `pairing_code` (đang hiện trên TV) để check status. Nếu Admin đã approve trên Web -> Trả về Token.
- `POST /api/player/heartbeat`: (Gọi mỗi 60s).
  - Header: `Authorization: Bearer <DeviceToken>`
  - Body: `{ status: 'online', current_schedule_version: 'v1' }`
  - Response: `{ online: true, has_new_schedule: true/false }`
- `GET /api/player/schedule`: Lấy toàn bộ lịch trình và danh sách media cần tải cho thiết bị này.

### C. Quản trị (Admin API)
- **Screens**: CRUD, Approve Pairing (nhập mã từ TV).
- **Medias**: CRUD. Validate URL (kiểm tra link sống hay chết).
- **Campaigns**: CRUD. Logic: Không cho phép ngày kết thúc < ngày bắt đầu.
- **Schedules**: API gán Campaign vào Screen/Group. Validate xung đột lịch (optional).
- **Reports**: `GET /api/reports/summary`.

## 4. Logic Backend Quan trọng
1.  **Heartbeat Monitor**:
    - Dù không dùng Cronjob phức tạp, mỗi khi nhận API `/heartbeat`, Server cập nhật lại cột `last_heartbeat` của Screen.
    - User khi vào xem danh sách màn hình, Backend so sánh `NOW() - last_heartbeat > 2 phút` => Coi là **OFFLINE**.
2.  **Schedule Resolver**:
    - Khi Player gọi lấy lịch, Backend phải "phẳng hóa" (flatten) các lịch:
    - Lấy Lịch riêng (Screen ID) + Lịch nhóm (Group ID).
    - Trộn lại, ưu tiên Campaign có `priority` cao hơn.
    - Trả về file JSON gọn nhẹ cho Player xử lý.

## 5. Security Checklist
- [ ] Helmet & CORS (Chặn domain lạ, chỉ cho phép Netlify Frontend).
- [ ] Rate Limiting (Chống spam API login).
- [ ] Password Hashing (Bcrypt).
- [ ] Validate Input (Dùng Zod hoặc Joi).
