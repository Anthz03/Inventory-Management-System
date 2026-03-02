const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');

const db = new Database(path.join(__dirname, 'inventory.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// Create tables
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    role TEXT DEFAULT 'staff',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS suppliers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    sku TEXT UNIQUE NOT NULL,
    description TEXT,
    category_id INTEGER,
    supplier_id INTEGER,
    quantity INTEGER DEFAULT 0,
    min_quantity INTEGER DEFAULT 10,
    price REAL DEFAULT 0,
    cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id),
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  );

  CREATE TABLE IF NOT EXISTS transactions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL,
    type TEXT NOT NULL CHECK(type IN ('IN', 'OUT')),
    quantity INTEGER NOT NULL,
    note TEXT,
    created_by INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );
`);

// Seed data if tables are empty
const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get();
if (userCount.count === 0) {
  const hashedPassword = bcrypt.hashSync('admin123', 10);
  db.prepare(`INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)`).run('Admin User', 'admin@inventory.com', hashedPassword, 'admin');

  // Seed categories
  const cats = ['Electronics', 'Office Supplies', 'Furniture', 'Clothing', 'Food & Beverages'];
  const insertCat = db.prepare('INSERT INTO categories (name, description) VALUES (?, ?)');
  cats.forEach((c, i) => insertCat.run(c, `${c} department items`));

  // Seed suppliers
  const suppliers = [
    ['TechCorp Inc.', 'procurement@techcorp.com', '+1-800-111-2222', '123 Tech Park, CA'],
    ['Office World', 'sales@officeworld.com', '+1-800-333-4444', '456 Biz Ave, NY'],
    ['GlobalGoods Ltd.', 'orders@globalgoods.com', '+1-800-555-6666', '789 Trade Blvd, TX'],
  ];
  const insertSup = db.prepare('INSERT INTO suppliers (name, email, phone, address) VALUES (?, ?, ?, ?)');
  suppliers.forEach(s => insertSup.run(...s));

  // Seed products
  const products = [
    ['Laptop Pro 15"', 'ELEC-001', 'High-performance laptop', 1, 1, 45, 5, 1299.99, 950.00],
    ['Wireless Mouse', 'ELEC-002', 'Ergonomic wireless mouse', 1, 1, 120, 20, 29.99, 12.00],
    ['4K Monitor 27"', 'ELEC-003', 'Ultra HD display monitor', 1, 1, 30, 10, 399.99, 280.00],
    ['Mechanical Keyboard', 'ELEC-004', 'RGB mechanical keyboard', 1, 1, 65, 15, 89.99, 45.00],
    ['A4 Paper Ream', 'OFF-001', '500 sheets per ream', 2, 2, 8, 50, 8.99, 4.50],
    ['Ballpoint Pens (Box)', 'OFF-002', 'Blue ink, 50 pack', 2, 2, 200, 30, 12.99, 5.00],
    ['Stapler Heavy Duty', 'OFF-003', '100-sheet capacity stapler', 2, 2, 40, 10, 24.99, 10.00],
    ['Office Chair', 'FURN-001', 'Ergonomic mesh office chair', 3, 3, 15, 5, 249.99, 150.00],
    ['Standing Desk', 'FURN-002', 'Height-adjustable standing desk', 3, 3, 7, 3, 499.99, 320.00],
    ['Bookshelf (5-tier)', 'FURN-003', 'Wood-finish bookshelf', 3, 3, 12, 4, 129.99, 70.00],
  ];
  const insertProd = db.prepare('INSERT INTO products (name, sku, description, category_id, supplier_id, quantity, min_quantity, price, cost) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
  products.forEach(p => insertProd.run(...p));

  // Seed some transactions
  const insertTx = db.prepare('INSERT INTO transactions (product_id, type, quantity, note, created_by, created_at) VALUES (?, ?, ?, ?, ?, ?)');
  const now = new Date();
  const txData = [
    [1, 'IN', 50, 'Initial stock', 1, new Date(now - 30*86400000).toISOString()],
    [2, 'IN', 150, 'Initial stock', 1, new Date(now - 30*86400000).toISOString()],
    [3, 'IN', 35, 'Initial stock', 1, new Date(now - 29*86400000).toISOString()],
    [4, 'IN', 70, 'Initial stock', 1, new Date(now - 28*86400000).toISOString()],
    [5, 'IN', 100, 'Monthly restock', 1, new Date(now - 25*86400000).toISOString()],
    [1, 'OUT', 5, 'Sold to customer', 1, new Date(now - 20*86400000).toISOString()],
    [2, 'OUT', 30, 'Bulk sale', 1, new Date(now - 18*86400000).toISOString()],
    [8, 'IN', 20, 'New office setup', 1, new Date(now - 15*86400000).toISOString()],
    [5, 'OUT', 92, 'Department use', 1, new Date(now - 10*86400000).toISOString()],
    [9, 'IN', 10, 'Restock', 1, new Date(now - 7*86400000).toISOString()],
    [3, 'OUT', 5, 'Client delivery', 1, new Date(now - 5*86400000).toISOString()],
    [6, 'IN', 100, 'Quarterly restock', 1, new Date(now - 3*86400000).toISOString()],
    [7, 'OUT', 10, 'Office use', 1, new Date(now - 2*86400000).toISOString()],
    [4, 'OUT', 5, 'Staff allocation', 1, new Date(now - 1*86400000).toISOString()],
  ];
  txData.forEach(t => insertTx.run(...t));
}

module.exports = db;
