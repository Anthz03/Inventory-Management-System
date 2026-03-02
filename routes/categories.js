const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

router.get('/', auth, (req, res) => {
    const categories = db.prepare(`
    SELECT c.*, COUNT(p.id) as product_count
    FROM categories c
    LEFT JOIN products p ON c.id = p.category_id
    GROUP BY c.id
    ORDER BY c.name
  `).all();
    res.json(categories);
});

router.post('/', auth, (req, res) => {
    const { name, description } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required.' });
    try {
        const result = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)').run(name, description || '');
        res.status(201).json({ id: result.lastInsertRowid, name, description });
    } catch (err) {
        if (err.message.includes('UNIQUE')) return res.status(409).json({ error: 'Category already exists.' });
        res.status(500).json({ error: err.message });
    }
});

router.put('/:id', auth, (req, res) => {
    const { name, description } = req.body;
    db.prepare('UPDATE categories SET name=?, description=? WHERE id=?').run(name, description, req.params.id);
    res.json({ message: 'Category updated.' });
});

router.delete('/:id', auth, (req, res) => {
    db.prepare('DELETE FROM categories WHERE id=?').run(req.params.id);
    res.json({ message: 'Category deleted.' });
});

module.exports = router;
