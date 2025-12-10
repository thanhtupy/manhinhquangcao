const db = require('../config/database');

// @desc    Get all screens
// @route   GET /api/screens
const getScreens = async (req, res) => {
    try {
        // Return all screens ordered by created_at desc
        const result = await db.query('SELECT * FROM screens ORDER BY created_at DESC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Register/Pair a new screen (Admin action)
// @route   POST /api/screens
const createScreen = async (req, res) => {
    const { name, pairing_code, location, group_id } = req.body;

    if (!name || !pairing_code) {
        return res.status(400).json({ message: 'Name and Pairing Code are required' });
    }

    try {
        // Check if pairing code already exists
        const codeExists = await db.query('SELECT id FROM screens WHERE pairing_code = $1', [pairing_code]);
        if (codeExists.rows.length > 0) {
            return res.status(400).json({ message: 'Pairing code already exists' });
        }

        const result = await db.query(
            `INSERT INTO screens (name, pairing_code, settings, status) 
       VALUES ($1, $2, $3, 'offline') 
       RETURNING *`,
            [name, pairing_code, location ? { location } : {}]
        );

        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Update screen info
// @route   PUT /api/screens/:id
const updateScreen = async (req, res) => {
    const { id } = req.params;
    const { name, location } = req.body;

    try {
        const result = await db.query(
            'UPDATE screens SET name = $1, settings = jsonb_set(settings, \'{location}\', $2::jsonb) WHERE id = $3 RETURNING *',
            [name, JSON.stringify(location), id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Screen not found' });
        }

        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

// @desc    Delete screen
// @route   DELETE /api/screens/:id
const deleteScreen = async (req, res) => {
    const { id } = req.params;

    try {
        const result = await db.query('DELETE FROM screens WHERE id = $1 RETURNING id', [id]);

        if (result.rows.length === 0) {
            return res.status(404).json({ message: 'Screen not found' });
        }

        res.json({ message: 'Screen removed' });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getScreens, createScreen, updateScreen, deleteScreen };
