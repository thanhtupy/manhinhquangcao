-- Add price to products table
ALTER TABLE products 
ADD COLUMN price DECIMAL(15, 0) DEFAULT 0;

-- Add sale_price and scheduling to playlist_items table
ALTER TABLE playlist_items 
ADD COLUMN sale_price DECIMAL(15, 0),
ADD COLUMN start_time TIMESTAMPTZ DEFAULT NOW(),
ADD COLUMN end_time TIMESTAMPTZ;

-- Add comment ensures better understanding
COMMENT ON COLUMN playlist_items.start_time IS 'Thời gian bắt đầu hiển thị item này';
COMMENT ON COLUMN playlist_items.end_time IS 'Thời gian kết thúc hiển thị item này (NULL = Vĩnh viễn)';
