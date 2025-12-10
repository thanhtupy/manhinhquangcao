const db = require('../config/database');

const getCampaigns = async (req, res) => {
    try {
        const result = await db.query('SELECT * FROM campaigns ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createCampaign = async (req, res) => {
    const { name, startDate, endDate, orientation } = req.body;
    try {
        const result = await db.query(
            'INSERT INTO campaigns (name, start_date, end_date, orientation) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, startDate, endDate, orientation]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getCampaignById = async (req, res) => {
    const { id } = req.params;
    try {
        const campaign = await db.query('SELECT * FROM campaigns WHERE id = $1', [id]);
        if (campaign.rows.length === 0) return res.status(404).json({ message: 'Campaign not found' });

        // Fetch items joined with product info
        const items = await db.query(`
            SELECT pi.*, 
                   p.name as product_name, p.image_url as product_image, p.sku, p.brand, p.unit, p.origin, p.price as original_price
            FROM playlist_items pi
            LEFT JOIN products p ON pi.product_id = p.id
            WHERE pi.campaign_id = $1
            ORDER BY pi.display_order ASC
        `, [id]);

        res.json({ ...campaign.rows[0], items: items.rows });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const addCampaignItem = async (req, res) => {
    const { id } = req.params; // Campaign ID
    const { productId, type, template, duration, sale_price, start_time, end_time } = req.body;

    try {
        // Get max order
        const maxOrderResult = await db.query('SELECT MAX(display_order) FROM playlist_items WHERE campaign_id = $1', [id]);
        const nextOrder = (maxOrderResult.rows[0].max || 0) + 1;

        const result = await db.query(
            `INSERT INTO playlist_items 
            (campaign_id, product_id, type, template, duration, display_order, sale_price, start_time, end_time) 
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9) 
            RETURNING *`,
            [id, productId, type || 'PRODUCT', template || 'DEFAULT', duration || 10, nextOrder, sale_price || 0, start_time || new Date(), end_time || null]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: err.message });
    }
};

const removeCampaignItem = async (req, res) => {
    const { itemId } = req.params;
    try {
        await db.query('DELETE FROM playlist_items WHERE id = $1', [itemId]);
        res.json({ message: 'Item removed' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = {
    getCampaigns,
    createCampaign,
    getCampaignById,
    addCampaignItem,
    removeCampaignItem
};
