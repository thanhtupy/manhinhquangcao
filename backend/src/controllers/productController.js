const db = require('../config/database');

// @desc    Get all products or search by SKU
// @route   GET /api/products?sku=...
const getProducts = async (req, res) => {
    const { sku } = req.query;

    try {
        let query = 'SELECT * FROM products';
        const params = [];

        if (sku) {
            query += ' WHERE sku ILIKE $1'; // Case insensitive search
            params.push(`%${sku}%`);
        }

        query += ' ORDER BY created_at DESC';

        const result = await db.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// @desc    Create a product
// @route   POST /api/products
const createProduct = async (req, res) => {
    const { sku, name, category, origin, brand, unit, price, image_url } = req.body;

    if (!sku || !name || !category) {
        return res.status(400).json({ message: 'SKU, Name and Category are required' });
    }

    try {
        // Check SKU
        const skuExists = await db.query('SELECT id FROM products WHERE sku = $1', [sku]);
        if (skuExists.rows.length > 0) {
            return res.status(400).json({ message: 'SKU already exists' });
        }

        const result = await db.query(
            `INSERT INTO products (sku, name, category, origin, brand, unit, price, image_url) 
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) 
       RETURNING *`,
            [sku, name, category, origin, brand, unit, price || 0, image_url]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
const updateProduct = async (req, res) => {
    const { id } = req.params;
    const { sku, name, category, origin, brand, unit, price, image_url } = req.body;

    try {
        const result = await db.query(
            `UPDATE products 
       SET sku = COALESCE($1, sku), 
           name = COALESCE($2, name), 
           category = COALESCE($3, category), 
           origin = COALESCE($4, origin), 
           brand = COALESCE($5, brand), 
           unit = COALESCE($6, unit), 
           price = COALESCE($7, price),
           image_url = COALESCE($8, image_url) 
       WHERE id = $9 RETURNING *`,
            [sku, name, category, origin, brand, unit, price, image_url, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
const deleteProduct = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM products WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Product not found' });
        }

        res.json({ message: 'Product removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error: ' + err.message });
    }
};

module.exports = { getProducts, createProduct, updateProduct, deleteProduct };
