const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/transactions
router.get('/', auth, (req, res) => {
    const transactions = db.prepare(`
    SELECT t.*, p.name as product_name, p.sku, u.name as created_by_name
    FROM transactions t
    LEFT JOIN products p ON t.product_id = p.id
    LEFT JOIN users u ON t.created_by = u.id
    ORDER BY t.created_at DESC
    LIMIT 200
  `).all();
    res.json(transactions);
});

// POST /api/transactions
router.post('/', auth, (req, res) => {
    const { product_id, type, quantity, note } = req.body;
    if (!product_id || !type || !quantity) return res.status(400).json({ error: 'Product, type, and quantity are required.' });
    if (!['IN', 'OUT'].includes(type)) return res.status(400).json({ error: 'Type must be IN or OUT.' });

    const product = db.prepare('SELECT * FROM products WHERE id = ?').get(product_id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });

    if (type === 'OUT' && product.quantity < quantity) {
        return res.status(400).json({ error: `Insufficient stock. Available: ${product.quantity}` });
    }

    const newQty = type === 'IN' ? product.quantity + parseInt(quantity) : product.quantity - parseInt(quantity);
    db.prepare('UPDATE products SET quantity = ? WHERE id = ?').run(newQty, product_id);

    const result = db.prepare(`
    INSERT INTO transactions (product_id, type, quantity, note, created_by)
    VALUES (?, ?, ?, ?, ?)
  `).run(product_id, type, quantity, note || '', req.user.id);

    res.status(201).json({ id: result.lastInsertRowid, product_id, type, quantity, note, new_quantity: newQty });
});

module.exports = router;
