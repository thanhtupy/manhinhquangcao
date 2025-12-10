# SPEC-3: Frontend Web Admin
*Parent Document:* [[spec_1_phần_mềm_digital_signage.md]]
*Linked Document:* [[spec_2_backend.md]]

## 1. Tổng quan
Tài liệu này quy định giao diện và trải nghiệm người dùng (UI/UX) cho trang quản trị Web Admin.
- **Tech Stack**: React 18, Vite, Tailwind CSS, React Query, Zustan, Lucide React (Icons).
- **Deploy**: Netlify (Free).

## 2. Site Map (Cấu trúc trang)
```
/login                  (Trang đăng nhập)
/                       (Dashboard - Tổng quan)
/screens
  /                     (Danh sách màn hình - Card view/List view)
  /new                  (Thêm màn hình - Form nhập mã Pairing)
  /:id                  (Chi tiết màn hình & Cấu hình)
/media
  /                     (Thư viện nội dung)
  /new                  (Thêm nội dung - Form URL)
/products               (Danh mục sản phẩm - Có tìm kiếm SKU)
/campaigns
  /                     (Danh sách chiến dịch)
  /new                  (Tạo chiến dịch mới - Wizard step)
  /:id/playlist         (Sắp xếp nội dung - Drag & Drop)
/schedules              (Lịch phát - Calendar View)
/reports                (Báo cáo thống kê)
/settings               (Cài đặt tài khoản/hệ thống)
```

## 3. UI/UX Logic chi tiết

### A. Dashboard
- **Stats Cards**: 4 thẻ bài trên cùng:
  1. Total Screens (Online/Total) - *Click để lọc list screen online*.
  2. Active Campaigns (Đang chạy).
  3. Total Media items.
  4. System Status (Server health).
- **Recent Activity**: Log ngắn gọn (Ai vừa làm gì).

### B. Screens & Pairing (QUAN TRỌNG)
- **Giao diện List**: Hiển thị dạng lưới (Grid) các thẻ màn hình. Mỗi thẻ có:
  - Tên màn hình.
  - Dot trạng thái (Xanh lá: Online - < 2p, Xám: Offline).
  - Nút "Remote Refresh" (Gửi lệnh ép load lại nội dung).
- **Flow Pairing**:
  1. Nút "Add Screen" mở Modal.
  2. Input: "Nhập mã 6 số hiển thị trên TV".
  3. Validate API. Thành công -> Cho phép nhập tên, chọn nhóm -> Save.

### C. Campaign & Playlist Editor
- Sử dụng thư viện **Drag and Drop** (`dnd-kit` hoặc `react-beautiful-dnd`).
- **Giao diện 2 cột**:
  - Trái: Kho Media (List ảnh nhỏ).
  - Phải: Playlist hiện tại (List dọc).
- **Thao tác**: Kéo ảnh từ Trái sang Phải.
- **Inline Edit**: Click vào item bên Phải để chỉnh "Duration" (Giây).

### D. Schedule (Calendar)
- Sử dụng thư viện lịch (`react-big-calendar` hoặc `FullCalendar` bản free).
- View theo Tuần (Weekly View).
- Click vào khung giờ trống -> Modal "Chọn Campaign để phát".

## 4. State Management (Zustand)
Store `useAuthStore`:
- `user`: User info.
- `token`: JWT.
- `login()`, `logout()`.

Store `useUIStore`:
- `sidebarOpen`: boolean.
- `theme`: 'light' | 'dark'.

Các dữ liệu server (Screens, Medias...) dùng **React Query** để cache và auto-refetch.

## 5. Liên kết Backend (Integration)
Frontend sẽ gọi đến API Backend quy định tại [[spec_2_backend.md]].
- Base URL cấu hình trong `.env`: `VITE_API_URL=https://my-render-backend.onrender.com`.
- Xử lý lỗi 401 (Unauthorized): Auto logout và redirect về `/login`.
