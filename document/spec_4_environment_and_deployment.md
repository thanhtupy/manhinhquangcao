# SPEC-4: Environment & Deployment Strategy
*Parent Document:* [[spec_1_phần_mềm_digital_signage.md]]
*Linked Documents:* [[spec_2_backend.md]], [[spec_3_frontend.md]]

## 1. Chiến lược Phát triển (Development Strategy)
Bạn hoàn toàn chính xác. Quy trình chuẩn sẽ là **"Local First"** -> **"Cloud Later"**.

### Giai đoạn 1: Local Development (Trên máy của bạn)
- **Database**: Chạy PostgreSQL server đã cài trên máy tính (localhost:5432).
  - Tốc độ cực nhanh, không độ trễ mạng.
  - Dễ dàng reset/wipe data khi test sai.
- **Backend API**: Chạy `localhost:3000` (NodeJS).
- **Frontend**: Chạy `localhost:5173` (Vite).
- **Player (Android)**: Chạy trên máy ảo Android (Emulator) hoặc điện thoại thật cùng mạng Wifi với máy tính.

### Giai đoạn 2: Staging / Production (Deploy)
- Chỉ cần đổi thông số trong file `.env` (Environment Variables) là hệ thống tự động chuyển sang Cloud.
- Code không cần sửa đổi gì.

## 2. Cấu hình Môi trường (Environment Variables)
Chúng ta sẽ quản lý 2 file cấu hình riêng biệt:

### A. Local Config (`.env.local`)
Dùng khi code trên máy:
```ini
# Backend .env
PORT=3000
DATABASE_URL="postgresql://postgres:password123@localhost:5432/digital_signage_db"
JWT_SECRET="secret_key_tam_thoi_cho_local"
CORS_ORIGIN="http://localhost:5173"

# Frontend .env
VITE_API_URL="http://localhost:3000"
```

### B. Production Config (Trên Render/Netlify)
Dùng khi deploy:
```ini
# Backend (Trên Render Dashboard)
PORT=10000
DATABASE_URL="postgresql://user:pass@ep-xyz.us-east-2.aws.neon.tech/neondb?sslmode=require"
JWT_SECRET="chuoi_ki_tu_ngau_nhien_sieu_dai_va_bao_mat"
CORS_ORIGIN="https://your-project.netlify.app"

# Frontend (Trên Netlify Dashboard)
VITE_API_URL="https://your-backend.onrender.com"
```

## 3. Hướng dẫn Setup Local (Chi tiết)

### Bước 1: Chuẩn bị Database Local
1.  Mở `pgAdmin` hoặc Terminal.
2.  Tạo database mới: `digital_signage_local`.
3.  Chạy script SQL trong `spec_2_backend.md` để tạo bảng.

### Bước 2: Chuẩn bị Backend
1.  Khởi tạo dự án: `npm init -y`.
2.  Cài thư viện: `npm install express pg cors dotenv ...`
3.  Tạo file `.env` với thông tin kết nối Db local của bạn.

### Bước 3: Chuẩn bị Frontend
1.  Khởi tạo: `npm create vite@latest frontend -- --template react`.
2.  Tạo .env trỏ về `localhost:3000`.

## 4. Migration Plan (Khi chuyển lên Cloud)
Khi bạn muốn đưa sản phẩm cho khách dùng thử:
1.  Tạo Account Supabase/Neon -> Lấy Connection String.
2.  Thay chuỗi `DATABASE_URL` trong code Backend thành chuỗi mới.
3.  Dùng Tool **DBeaver** hoặc **pgAdmin** để "Dump" dữ liệu từ Local và "Restore" lên Cloud (chỉ mất 5 phút).
