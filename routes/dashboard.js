const express = require('express');
const router = express.Router();
const db = require('../db');
const auth = require('../middleware/auth');

// GET /api/dashboard/stats
router.get('/stats', auth, (req, res) => {
    const totalProducts = db.prepare('SELECT COUNT(*) as count FROM products').get().count;
    const totalCategories = db.prepare('SELECT COUNT(*) as count FROM categories').get().count;
    const totalSuppliers = db.prepare('SELECT COUNT(*) as count FROM suppliers').get().count;
    const lowStock = db.prepare('SELECT COUNT(*) as count FROM products WHERE quantity <= min_quantity').get().count;
    const totalValue = db.prepare('SELECT SUM(quantity * price) as total FROM products').get().total || 0;
    const totalCost = db.prepare('SELECT SUM(quantity * cost) as total FROM products').get().total || 0;
    const recentTransactions = db.prepare(`
    SELECT t.*, p.name as product_name, p.sku
    FROM transactions t
    LEFT JOIN products p ON t.product_id = p.id
    ORDER BY t.created_at DESC
    LIMIT 5
  `).all();

    res.json({ totalProducts, totalCategories, totalSuppliers, lowStock, totalValue, totalCost, recentTransactions });
});

// GET /api/dashboard/chart
router.get('/chart', auth, (req, res) => {
    const data = db.prepare(`
    SELECT
      strftime('%Y-%m', created_at) as month,
      type,
      SUM(quantity) as total
    FROM transactions
    WHERE created_at >= date('now', '-6 months')
    GROUP BY month, type
    ORDER BY month ASC
  `).all();

    // Transform into chart-friendly format
    const monthMap = {};
    data.forEach(row => {
        if (!monthMap[row.month]) monthMap[row.month] = { month: row.month, IN: 0, OUT: 0 };
        monthMap[row.month][row.type] = row.total;
    });

    res.json(Object.values(monthMap));
});

module.exports = router;
