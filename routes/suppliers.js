const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
    const suppliers = db.prepare(`
    SELECT s.*, COUNT(p.id) as product_count
    FROM suppliers s
    LEFT JOIN products p ON s.id = p.supplier_id
    GROUP BY s.id
    ORDER BY s.name
  `).all();
    res.json(suppliers);
});

router.post('/', auth, (req, res) => {
    const { name, email, phone, address } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required.' });
    const result = db.prepare('INSERT INTO suppliers (name, email, phone, address) VALUES (?, ?, ?, ?)').run(name, email || '', phone || '', address || '');
    res.status(201).json({ id: result.lastInsertRowid, name, email, phone, address });
});

router.put('/:id', auth, (req, res) => {
    const { name, email, phone, address } = req.body;
    db.prepare('UPDATE suppliers SET name=?, email=?, phone=?, address=? WHERE id=?').run(name, email, phone, address, req.params.id);
    res.json({ message: 'Supplier updated.' });
});

router.delete('/:id', auth, (req, res) => {
    db.prepare('DELETE FROM suppliers WHERE id=?').run(req.params.id);
    res.json({ message: 'Supplier deleted.' });
});

module.exports = router;
