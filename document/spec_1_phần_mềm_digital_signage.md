# SPEC-1-Phần mềm Digital Signage

## Background

Hệ thống này là một **nền tảng quản lý và phân phối nội dung quảng cáo (Digital Signage)**, cho phép quản trị viên tải nội dung (hình ảnh, chữ chạy, trang web), gán nội dung cho một hoặc nhiều màn hình ở nhiều địa điểm, lên lịch phát, và giám sát trạng thái màn hình.

Mục tiêu chính:

- Hỗ trợ triển khai cho **một hoặc nhiều màn hình** phân bố tại nhiều địa điểm.
- Mỗi màn hình có thể nhận một hoặc nhiều *playlist* nội dung theo lịch hoặc theo ngữ cảnh (ví dụ: giờ, ngày, chiến dịch).
- Hỗ trợ các loại nội dung: **hình ảnh (JPG/PNG), văn bản chạy (ticker), và hiển thị trang web (URL/iframe)**.
- Cập nhật nội dung **từ xa**, hoạt động khi màn hình online/offline (kịch bản đồng bộ hóa khi online lại).
- Cung cấp **cơ chế fallback** nếu nội dung chính không tải được (ví dụ: nội dung cục bộ hoặc ảnh mặc định).
- Ghi log lịch sử phát, lỗi tải nội dung, và số liệu cơ bản để phân tích (lần phát, thời lượng).
- An toàn và quản lý truy cập (user roles: admin, operator, viewer).

Các ràng buộc và yêu cầu phi chức năng ban đầu:

- Hoạt động trên phần cứng phổ thông (Raspberry Pi / Android TV box / Windows player).
- Tương thích với kết nối mạng không ổn định: hỗ trợ cache, retry, và fallback.
- Khả năng mở rộng để quản lý hàng chục đến hàng nghìn màn hình.
- Giao diện quản trị web responsive để quản lý nội dung và lịch trình.

## Giả định (để tiến tiếp nhanh):

1. Màn hình sẽ chạy kèm một **agent/player** (ứng dụng nhẹ) chịu trách nhiệm hiển thị và đồng bộ nội dung.
2. Kênh phân phối nội dung sẽ là **HTTP(s)** (server API + CDN/điểm lưu trữ) và player sẽ pull nội dung định kỳ.
3. Không yêu cầu DRM phức tạp hoặc phát trực tiếp (live streaming) trong MVP — chỉ phát nội dung tĩnh/HTML.


## Requirements

**MoSCoW**

### Must have
- Quản lý màn hình (tạo/gán/nhóm màn hình theo địa điểm). Ứng dụng player trên **Android TV box** để chạy nội dung.
- Upload nội dung: **hình ảnh (JPG/PNG), văn bản chạy (ticker), và URL/iframe** (hiển thị trang web).
- Tạo playlist và lập lịch phát theo khung giờ/ngày/chiến dịch; gán campaign cho màn hình cụ thể.
- Đồng bộ hóa nội dung với player qua HTTP(s), hỗ trợ cache cục bộ, retry và fallback nội dung khi offline.
- Analytics: ghi nhận **lượt hiển thị theo thời gian** và **thống kê theo chiến dịch** (số lần hiển thị, thời lượng tổng, thời gian bắt đầu/kết thúc).
- Authentication và RBAC: ít nhất các role **admin, operator, viewer**.

### Should have
- Web UI responsive để quản trị và xem báo cáo (dashboard thời gian thực cơ bản).
- Tùy chọn phân phối nội dung qua CDN hoặc storage tích hợp (S3-like).
- Lịch sử log chi tiết (lịch sử phát, lỗi tải, trạng thái online/offline).

### Could have
- Hỗ trợ playlist theo ngữ cảnh (ví dụ: theo thời tiết, khuyến mãi theo giờ vàng).
- Quản lý phiên bản nội dung và rollback.

### Won't have (MVP)
- **Video files (MP4/MKV)**: MVP chỉ tập trung hình ảnh và web để tối ưu hiệu năng và lưu trữ.
- Live streaming / DRM phức tạp.
- Hệ thống nhận diện người xem (camera/face analytics).

## Giả định bổ sung
- Player là một app Android TV (API level tương thích hợp lý) chạy trên Android TV box với khả năng lưu cache trên bộ nhớ cục bộ.
- **Offline Logic**: Khi mất kết nối internet, Player sẽ **giữ nguyên nội dung đã cache và phát lại vô hạn** playlist gần nhất thành công. Không hiển thị màn hình đen.
- Hệ thống sẽ lưu metadata nội dung và logs trên server (**Postgres DB**) và lưu file media trên object storage hoặc CDN.
- Analytics ban đầu dựa trên events từ player (event: content_played, content_failed, heartbeat) gửi về server.

## Method

### Tổng quan kiến trúc
Hệ thống tách thành 4 thành phần chính:

1. **Web Admin (UI)** — giao diện quản trị responsive để upload nội dung, tạo campaign, gán màn hình, và xem báo cáo.
2. **Backend API** — REST API quản lý người dùng, nội dung, playlist, lịch, và nhận sự kiện analytics từ player.
3. **Storage / CDN** — lưu file media (hình ảnh) và phục vụ cho player.
4. **Android TV Player (agent)** — ứng dụng chạy trên Android TV box, lấy playlist, tải cache nội dung, phát theo lịch, gửi event về server.

Kiến trúc đơn giản (MVP):

```plantuml
@startuml
package "Client" {
  actor Admin
  node "Web UI (React)" as WebUI
}

package "Server" {
  node "Backend API (REST)" as API
  database "Postgres (metadata, schedules)" as DB
  node "Object Storage / CDN" as Storage
}

package "Edge" {
  node "Android TV Player" as Player
}

Admin --> WebUI : quản lý nội dung / lịch
WebUI --> API : REST calls
API --> DB : read/write metadata
API --> Storage : upload/download media (signed URLs)
Player --> API : heartbeat, get playlist, post events
Player --> Storage : pull media
@enduml
```

### Database Schema Design (Chi tiết)

Cấu trúc cơ sở dữ liệu (PostgreSQL) để phục vụ các yêu cầu trên:

**1. Users & Auth**
- `users`: `id` (UUID), `email`, `password_hash`, `full_name`, `role` (enum: 'admin', 'operator', 'viewer'), `created_at`.

**2. Devices (Screens)**
- `screens`:
  - `id` (UUID) - Primary Key
  - `name` (Valid name)
  - `location` (String/JSON) - Mô tả vị trí
  - `pairing_code` (String) - Mã dùng 1 lần để pair thiết bị
  - `status` (Enum: 'online', 'offline', 'error')
  - `last_heartbeat` (Timestamp)
  - `resolution` (String) - Ví dụ: "1920x1080"
  - `group_id` (FK -> screen_groups) - Màn hình thuộc nhóm nào
- `screen_groups`: `id`, `name`, `description`.

**3. Content Management (CMS) - Simplified**
- `medias`:
  - `id` (UUID)
  - `name` (Tên hiển thị)
  - `type` (Enum: 'image', 'url', 'ticker')
  - `url` (String) - **URL có sẵn (External Link)**. Hệ thống chỉ lưu link, không trực tiếp host file nếu không cần thiết.
  - `meta_data` (JSONB)
  - `created_by` (FK -> users)
- `campaigns`:
  - `id` (UUID)
  - `name` (Tên chiến dịch)
  - `start_date`, `end_date` (Date)
  - `priority` (Int)
  - `status` (Enum: 'draft', 'active', 'paused', 'archived')
- `playlist_items`:
  - `id` (UUID)
  - `campaign_id`, `media_id`
  - `display_order` (Int)
  - `duration_seconds` (Int)
  - `configs` (JSONB)

**4. Scheduling (Lịch trình)**
- `schedules`:
  - `id` (UUID)
  - `campaign_id` (FK)
  - `target_type` (Enum: 'screen', 'group')
  - `target_id` (UUID) - ID của màn hình hoặc nhóm
  - `time_slots` (JSONB) - Cấu hình phức tạp: `[{ "days": [1,3,5], "start": "08:00", "end": "12:00" }, ...]`
  - `is_active` (Boolean)

**5. Analytics & Logs**
- `playback_logs` (Gửi từ Player lên, volume lớn - cân nhắc partition):
  - `id`, `screen_id`, `media_id`, `campaign_id`
  - `started_at` (Timestamp), `duration_ms` (Int)
  - `status` (success/failed)
- `audit_logs`: Ghi lại thao tác admin (Ai đã xóa/sửa gì).

---

### (Phần Web Admin UI - chi tiết)

### Player Specification (Chi tiết)

Quy định logic hoạt động cho ứng dụng Client (Android TV / Web Player):

**1. Cơ chế Pairing (Kết nối thiết bị)**
- **Mục tiêu**: Loại bỏ việc nhập liệu khó khăn trên Remote TV.
- **Flow**:
  1. Player khởi động lần đầu (chưa có config) → Sinh **DeviceID** (unique).
  2. Hiển thị **Mã 6 số (OTP)** trên màn hình TV (ví dụ: `893-102`).
  3. Player gọi API polling (10s/lần) kiểm tra trạng thái pairing.
  4. Admin vào Web Portal → "Thêm màn hình" → Nhập mã `893-102`.
  5. Server xác nhận → Player nhận được `access_token` và cấu hình ban đầu.
  6. Player lưu token → Chuyển sang màn hình "Loading Content".

**2. Chiến lược đồng bộ "Smart Pre-load"**
- **Heartbeat**: Chu kỳ **60 giây**.
- **Cơ chế**:
  - Player gửi: `device_status`, `current_schedule_version`.
  - Server trả: `new_schedule_available` (bool).
- **Khi có lịch mới**:
  - Player tải file JSON chứa **toàn bộ lịch trình trong 24h+**.
  - Player so sánh file media hiện có và file cần thiết → Tải file mới, xóa file thừa (Garbage Collection).
  - **Quan trọng**: Tải xong mới reload giao diện (tránh màn hình đen hoặc giật).

**3. Logic Phát & Offline (Local Scheduler)**
- Player hoạt động dựa trên **giờ hệ thống (System Time)** và file JSON đã tải.
- **Kịch bản**:
  - File JSON quy định: `07:00 - 11:00: Cafe`, `11:00 - 14:00: Cơm trưa`.
  - Lúc 10:59, Player vẫn phát Cafe (dù mất mạng).
  - Đúng 11:00, Player tự động chuyển sang Cơm trưa (vì media đã pre-load sẵn từ sáng).
- **Mất mạng kéo dài**: Player cứ lặp lại lịch trình của ngày gần nhất (hoặc theo cấu hình Default) nhưng vẫn đảm bảo đúng khung giờ trong ngày.

---

## Web Admin UI (chi tiết)
Mình đã thiết kế phần Web Admin UI cho admin sử dụng React (Vite) + Tailwind. Phần này bao gồm cấu trúc trang, thành phần (components), flows, và danh sách API endpoints mà frontend sẽ gọi. Nội dung chi tiết đã được cập nhật trong canvas.

<!-- Web Admin UI content inserted below -->

### Pages chính
- **Đăng nhập / Đăng xuất (Auth)**: form email + password, lưu JWT (HttpOnly cookie hoặc secure storage).
- **Dashboard**: ô tóm tắt (số màn hình online, events hôm nay, top campaigns), chart thời gian (lượt hiển thị theo ngày).
- **Screens**: danh sách màn hình, trang chi tiết màn hình (status, last heartbeat, assigned campaigns, config), nhóm màn hình (tag theo địa điểm).
- **Campaigns**: CRUD campaign; danh sách campaign; form tạo campaign (tên, mô tả, starts_at, ends_at, priority).
- **Media (URLs)**: danh sách URL media (type: image/web/ticker), form thêm/validate URL, kiểm tra reachability và loại MIME.
- **Playlists**: tạo playlist bằng cách kéo thả các media vào campaign, thiết lập duration cho mỗi item và thứ tự.
- **Schedules**: gán campaign cho màn hình/nhóm kèm khung giờ (ngày/khung giờ). Lưu nội dung theo rule: ngày bắt đầu/kết thúc + start_time/end_time.
- **Reports / Analytics**: dashboard hiển thị lượt hiển thị theo thời gian, lọc theo campaign và màn hình, export CSV.
- **Users & Roles**: quản lý user, phân quyền (admin/operator/viewer).
- **Settings**: domain whitelist, player config defaults, fallback image URL.

### Component breakdown
- Layout: `MainLayout` (sidebar, topbar, responsive)
- Reusable components: `Table`, `Modal`, `FormInput`, `DatePicker`, `TimeRange`, `Toast`, `ConfirmDialog`.
- Domain components: `ScreenList`, `ScreenDetail`, `CampaignList`, `CampaignForm`, `MediaList`, `MediaForm`, `PlaylistEditor` (drag-and-drop), `ScheduleEditor`, `ReportsView`.

### State management & data fetching
- **React Query** (TanStack Query) cho server state: caching, invalidation, retries.
- **Zustand** hoặc Context cho UI state nhẹ (theme, sidebar open, current screen selection).
- **react-router** cho routing.

### UX flows quan trọng
1. **Thêm media URL**
   - Admin mở `MediaForm`, dán URL.
   - Frontend gọi `POST /api/media/validate` để validate và lấy mime-type, preview thumbnail.
   - Nếu valid → `POST /api/media` lưu metadata.
2. **Tạo campaign + playlist**
   - Admin tạo campaign, mở `PlaylistEditor`, kéo media từ `MediaList` vào playlist, set duration.
   - Lưu campaign → API trả campaign_id.
3. **Gán lịch cho màn hình**
   - Mở `ScheduleEditor`, chọn campaign, chọn screen hoặc group, đặt ngày bắt đầu/kết thúc và start_time/end_time.
   - Lưu sẽ gọi `POST /api/schedules`.
4. **Xem báo cáo**
   - Chọn khoảng thời gian, chọn campaign (tùy chọn), hệ thống gọi `GET /api/reports?from=&to=&campaign_id=` và hiển thị chart và bảng, có nút export CSV.

### Accessibility & Responsiveness
- Sử dụng semantic HTML, aria-* attributes cho interactive components.
- Keyboard navigation cho modal, table.
- Responsive layout: sidebar collapse trên mobile.

### Danh sách API endpoints (tương ứng)
- `POST /api/auth/login` — body: {email, password} → trả JWT
- `POST /api/auth/logout`
- `GET /api/screens` — list screens
- `GET /api/screens/:id` — screen detail
- `POST /api/screens` — register screen (manual)
- `PUT /api/screens/:id` — cập nhật config
- `GET /api/media` — list media URLs
- `POST /api/media/validate` — validate URL (returns mime, reachable, iframe_allowed)
- `POST /api/media` — create media metadata
- `DELETE /api/media/:id`
- `GET /api/campaigns` — list campaigns
- `POST /api/campaigns` — create campaign
- `PUT /api/campaigns/:id`
- `DELETE /api/campaigns/:id`
- `POST /api/playlists` — create/update playlist items
- `GET /api/schedules` — list schedules
- `POST /api/schedules` — create schedule
- `GET /api/reports` — fetch aggregated analytics (by time, by campaign)
- `GET /api/events` — raw events (for debugging)
- `GET /api/users` / `POST /api/users` / `PUT /api/users/:id` / `DELETE /api/users/:id`

### Form validation rules (Media & Schedule)
- Media URL: required, must be valid URL, reachable (HEAD request), mime must be `image/*` or `text/html` (for web), optional whitelist domain check.
- Schedule: starts_at <= ends_at; start_time < end_time within a day; no overlapping schedule for same screen+campaign (optionally warn, not block).

### UI Implementation notes (Tailwind + Vite)
- Component styling: Tailwind utility classes, consistent spacing scale.
- Drag-and-drop: use `@dnd-kit/core` for PlaylistEditor.
- Charts: use `recharts` or `chart.js` (client-side only).
- Table: virtualized table for large lists (`react-virtualized`) if needed.

### Export / Import
- Reports: CSV export endpoint `GET /api/reports/export?from=...&to=...&campaign_id=...`
- Campaign templates export/import (JSON) để di chuyển giữa môi trường.

### Security front-end
- Store JWT in HttpOnly cookie (recommended) to prevent XSS theft. If not possible, store in secure storage with CSRF protection.
- CSP headers from backend to limit script sources.


## Kết luận
Mình đã hoàn chỉnh phần chi tiết Web Admin UI trong tài liệu trên canvas (gồm pages, components, flows, API mapping, validation, và công nghệ frontend). Bạn có muốn mình **xuất mẫu code React cụ thể** cho một hoặc hai component (ví dụ: `CampaignForm` và `PlaylistEditor`) không? Nếu có, mình sẽ tiếp tục và tạo code mẫu.

### Công nghệ đề xuất (Zero-Cost Stack)
- **Frontend**: Deploy lên **Netlify** (Free tier). Rất tốt cho React App, tốc độ CDN nhanh.
- **Backend**: Deploy lên **Render.com** (Free tier).
  - *Lưu ý*: Gói free sẽ "ngủ" sau 15p không hoạt động. Tuy nhiên, vì các màn hình gửi heartbeat 60s/lần nên server sẽ **luôn thức** trong giờ hoạt động → Rất phù hợp!
- **Database**: PostgreSQL Free.
  - *Khuyến nghị*: Dùng **Supabase** hoặc **Neon.tech** (Free tier hào phóng, không bị xóa sau 90 ngày như Render Postgres).
- **Storage**: Dùng link ngoài (như đã chốt) hoặc gói free của Cloudinary/Firebase nếu cần upload ảnh.
- **Android Player**: Build file APK thủ công, cài qua USB cho thiết bị.

### Các bước triển khai (MVP) — cập nhật
1. **Database**: Tạo project trên Supabase/Neon, lấy `DATABASE_URL`.
2. **Backend**: Code NodeJS, push lên GitHub, nối vào Render. Setup biến môi trường `DATABASE_URL`.
3. **Frontend**: Code React, push lên GitHub, nối vào Netlify.
4. **Player**: Cài app lên Android Box, nhập mã Pairing kết nối với Backend.

<!-- PHẦN TIẾP THEO SẼ LÀ: Milestones -->
1. Thiết lập repo và CI/CD.
2. Mô hình DB và API cơ bản: users, screens, media, campaigns, playlist, schedules, events.
3. Web UI: upload media, tạo campaign, gán màn hình, lịch cơ bản.
4. Object storage: tích hợp S3 / MinIO.
5. Android Player: chức năng register, lấy playlist, cache media, playback image/web/ticker, gửi events.
6. Analytics dashboard: tổng hợp lượt hiển thị theo thời gian và theo campaign.
7. Tests: unit + integration + e2e cho player-server flow.

## Milestones
- M1 (2 tuần): Core backend + DB + auth + media upload API + object storage hookup.
- M2 (2 tuần): Web UI cơ bản (upload, create campaign, assign screen, schedule).
- M3 (3 tuần): Android Player MVP (register, download, cache, display image/web, send events).
- M4 (1 tuần): Analytics basic dashboard + reporting (lượt hiển thị theo thời gian, theo campaign).
- M5 (1 tuần): Hardening, tests, deployment scripts.


**4. Error Handling Standards (Chuẩn mã lỗi)**
Để hỗ trợ vận hành từ xa, Player cần gửi mã lỗi về Server trong `playback_logs`:
- **ERR_NET_0x**: Lỗi mạng (01: Disconnected, 02: Timeout).
- **ERR_FILE_0x**: Lỗi tải file (01: 404 Not Found, 02: Corrupted, 03: File too large).
- **ERR_PLAY_0x**: Lỗi hiển thị (01: WebView crash, 02: Unsupported format).
- **INFO_SYS_0x**: Thông báo hệ thống (01: Rebooted, 02: Update success).

## Milestones (Final Adjustment)
- M1 (1 tuần): Core backend + DB + Auth + Media (External URL support).
- M2 (1 tuần): Web UI (Campaign & Schedule management basic).
- M3 (2 tuần): Android Player (Pairing flow + Sync Logic + Offline Cache).
- M4 (1 tuần): Integration & Testing (Focus on offline loop stability).

## Gathering Results & Acceptance Criteria
- **Màn hình online**: Admin thấy trạng thái xanh lá (Online) trên web.
- **Nội dung đúng**: Player tự đổi nội dung khi Admin thay đổi Campaign (độ trễ < 2 phút).
- **Offline ổn định**: Rút dây mạng, Player vẫn chạy nội dung cũ mượt mà, không đen màn hình.
- **Dễ cài đặt**: Chỉ cần nhập mã 6 số là chạy.



