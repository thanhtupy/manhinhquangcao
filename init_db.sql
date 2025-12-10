-- 1. Tạo Database
-- Drop nếu đã tồn tại để tránh lỗi
DROP DATABASE IF EXISTS digital_signage_db;
CREATE DATABASE digital_signage_db;

-- 2. Tạo User riêng
-- Drop user nếu đã tồn tại
DROP USER IF EXISTS app_user;
CREATE USER app_user WITH ENCRYPTED PASSWORD 'secure_pass_123';

-- 3. Cấp quyền
GRANT ALL PRIVILEGES ON DATABASE digital_signage_db TO app_user;

-- Lưu ý: Để cấp quyền SCHEMA public, cần kết nối vào db mới tạo
-- Bước đó sẽ làm sau hoặc làm thủ công nếu script này chạy một lượt.
