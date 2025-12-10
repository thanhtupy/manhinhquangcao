-- Migration to add Product support to Playlist Items
ALTER TABLE playlist_items 
ADD COLUMN product_id UUID REFERENCES products(id) ON DELETE CASCADE,
ADD COLUMN type VARCHAR(20) DEFAULT 'MEDIA' CHECK (type IN ('MEDIA', 'PRODUCT')),
ADD COLUMN template VARCHAR(50) DEFAULT 'DEFAULT',
ALTER COLUMN media_id DROP NOT NULL;

-- Grant permissions to App User for existing tables (just in case)
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO app_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO app_user;
