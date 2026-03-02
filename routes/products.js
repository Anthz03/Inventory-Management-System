const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/products
router.get('/', auth, (req, res) => {
    const { search, category_id, low_stock } = req.query;
    let query = `
    SELECT p.*, c.name as category_name, s.name as supplier_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    WHERE 1=1
  `;
    const params = [];

    if (search) {
        query += ` AND (p.name LIKE ? OR p.sku LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`);
    }
    if (category_id) {
        query += ` AND p.category_id = ?`;
        params.push(category_id);
    }
    if (low_stock === 'true') {
        query += ` AND p.quantity <= p.min_quantity`;
    }
    query += ` ORDER BY p.created_at DESC`;

    const products = db.prepare(query).all(...params);
    res.json(products);
});

// GET /api/products/:id
router.get('/:id', auth, (req, res) => {
    const product = db.prepare(`
    SELECT p.*, c.name as category_name, s.name as supplier_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN suppliers s ON p.supplier_id = s.id
    WHERE p.id = ?
  `).get(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found.' });
    res.json(product);
});

// POST /api/products
router.post('/', auth, (req, res) => {
    const { name, sku, description, category_id, supplier_id, quantity, min_quantity, price, cost } = req.body;
    if (!name || !sku) return res.status(400).json({ error: 'Name and SKU are required.' });
    try {
        const result = db.prepare(`
      INSERT INTO products (name, sku, description, category_id, supplier_id, quantity, min_quantity, price, cost)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, sku, description || '', category_id || null, supplier_id || null, quantity || 0, min_quantity || 10, price || 0, cost || 0);
        res.status(201).json({ id: result.lastInsertRowid, ...req.body });
    } catch (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'SKU already exists.' });
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/products/:id
router.put('/:id', auth, (req, res) => {
    const { name, sku, description, category_id, supplier_id, quantity, min_quantity, price, cost } = req.body;
    try {
        db.prepare(`
      UPDATE products SET name=?, sku=?, description=?, category_id=?, supplier_id=?, quantity=?, min_quantity=?, price=?, cost=?
      WHERE id=?
    `).run(name, sku, description, category_id || null, supplier_id || null, quantity, min_quantity, price, cost, req.params.id);
        res.json({ message: 'Product updated.' });
    } catch (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'SKU already exists.' });
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/products/:id
router.delete('/:id', auth, (req, res) => {
    db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
    res.json({ message: 'Product deleted.' });
});

module.exports = router;
