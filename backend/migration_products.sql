-- 4.b. Products
DROP TABLE IF EXISTS products;
CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  sku VARCHAR(50) UNIQUE NOT NULL,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(50) CHECK (category IN ('FRESH_FOOD', 'HOUSEHOLD', 'PROCESSED_FOOD', 'COSMETICS', 'CLOTHING')),
  origin VARCHAR(100),
  image_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
