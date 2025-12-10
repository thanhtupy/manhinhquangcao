-- Add brand and unit to products table
ALTER TABLE products 
ADD COLUMN brand VARCHAR(100),
ADD COLUMN unit VARCHAR(50);
