import { useEffect, useState } from 'react';
import client from '../api/client';
import toast from 'react-hot-toast';

const EMPTY = { name: '', sku: '', description: '', category_id: '', supplier_id: '', quantity: 0, min_quantity: 10, price: 0, cost: 0 };

export default function Products() {
    const [products, setProducts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [suppliers, setSuppliers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [modal, setModal] = useState(null); // null | 'add' | 'edit' | 'delete'
    const [form, setForm] = useState(EMPTY);
    const [selected, setSelected] = useState(null);
    const [saving, setSaving] = useState(false);

    const load = async () => {
        try {
            const [p, c, s] = await Promise.all([
                client.get('/products', { params: { search } }),
                client.get('/categories'),
                client.get('/suppliers'),
            ]);
            setProducts(p.data);
            setCategories(c.data);
            setSuppliers(s.data);
        } catch { toast.error('Failed to load data'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, [search]);

    const openAdd = () => { setForm(EMPTY); setModal('add'); };
    const openEdit = (p) => { setForm({ ...p }); setSelected(p); setModal('edit'); };
    const openDelete = (p) => { setSelected(p); setModal('delete'); };

    const handleSave = async (e) => {
        e.preventDefault(); setSaving(true);
        try {
            if (modal === 'add') {
                await client.post('/products', form);
                toast.success('Product added!');
            } else {
                await client.put(`/products/${selected.id}`, form);
                toast.success('Product updated!');
            }
            setModal(null); load();
        } catch (err) { toast.error(err.response?.data?.error || 'Error saving product'); }
        finally { setSaving(false); }
    };

    const handleDelete = async () => {
        try {
            await client.delete(`/products/${selected.id}`);
            toast.success('Product deleted!');
            setModal(null); load();
        } catch { toast.error('Failed to delete'); }
    };

    const inp = (field) => ({ value: form[field] ?? '', onChange: e => setForm({ ...form, [field]: e.target.value }) });

    return (
        <div>
            <div className="page-header">
                <div>
                    <h1 className="page-title">Products <span>({products.length})</span></h1>
                    <p className="page-subtitle">Manage your product inventory</p>
                </div>
                <button id="add-product-btn" className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
            </div>

            <div className="toolbar">
                <div className="search-input-wrapper">
                    <span className="search-icon">🔍</span>
                    <input id="product-search" className="form-input search-input" placeholder="Search by name or SKU..." value={search} onChange={e => setSearch(e.target.value)} />
                </div>
            </div>

            <div className="card" style={{ padding: 0 }}>
                {loading ? <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</div> : (
                    <div className="table-wrapper">
                        <table>
                            <thead><tr>
                                <th>Product</th><th>SKU</th><th>Category</th><th>Supplier</th>
                                <th>Qty</th><th>Price</th><th>Status</th><th>Actions</th>
                            </tr></thead>
                            <tbody>
                                {products.length === 0 && <tr><td colSpan={8}><div className="empty-state"><div className="empty-icon">📦</div><p>No products found</p></div></td></tr>}
                                {products.map(p => (
                                    <tr key={p.id}>
                                        <td>
                                            <div style={{ fontWeight: 600 }}>{p.name}</div>
                                            {p.description && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{p.description.slice(0, 40)}</div>}
                                        </td>
                                        <td><span style={{ fontFamily: 'monospace', fontSize: 12, background: 'rgba(255,255,255,0.05)', padding: '2px 8px', borderRadius: 4 }}>{p.sku}</span></td>
                                        <td>{p.category_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                        <td>{p.supplier_name || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                        <td>
                                            <span style={{ fontWeight: 700, color: p.quantity <= p.min_quantity ? 'var(--accent-warning)' : 'var(--text-primary)' }}>
                                                {p.quantity}
                                            </span>
                                            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}> / {p.min_quantity}</span>
                                        </td>
                                        <td style={{ fontWeight: 600 }}>${Number(p.price).toFixed(2)}</td>
                                        <td>
                                            {p.quantity <= p.min_quantity
                                                ? <span className="badge badge-warning">⚠️ Low Stock</span>
                                                : <span className="badge badge-success">✓ In Stock</span>}
                                        </td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 6 }}>
                                                <button className="btn btn-secondary btn-sm" onClick={() => openEdit(p)}>✏️ Edit</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => openDelete(p)}>🗑 Delete</button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {(modal === 'add' || modal === 'edit') && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
                    <div className="modal modal-lg">
                        <div className="modal-header">
                            <h2 className="modal-title">{modal === 'add' ? '➕ Add Product' : '✏️ Edit Product'}</h2>
                            <button className="modal-close" onClick={() => setModal(null)}>×</button>
                        </div>
                        <form onSubmit={handleSave}>
                            <div className="modal-body">
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Product Name *</label>
                                        <input className="form-input" placeholder="e.g. Laptop Pro 15" required {...inp('name')} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">SKU *</label>
                                        <input className="form-input" placeholder="e.g. ELEC-001" required {...inp('sku')} />
                                    </div>
                                </div>
                                <div className="form-group">
                                    <label className="form-label">Description</label>
                                    <input className="form-input" placeholder="Optional description" {...inp('description')} />
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Category</label>
                                        <select className="form-select" {...inp('category_id')}>
                                            <option value="">— None —</option>
                                            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Supplier</label>
                                        <select className="form-select" {...inp('supplier_id')}>
                                            <option value="">— None —</option>
                                            {suppliers.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Quantity</label>
                                        <input className="form-input" type="number" min="0" {...inp('quantity')} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Min Quantity (Low Stock Alert)</label>
                                        <input className="form-input" type="number" min="0" {...inp('min_quantity')} />
                                    </div>
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label className="form-label">Selling Price ($)</label>
                                        <input className="form-input" type="number" min="0" step="0.01" {...inp('price')} />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Cost Price ($)</label>
                                        <input className="form-input" type="number" min="0" step="0.01" {...inp('cost')} />
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer">
                                <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Save Product'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {modal === 'delete' && (
                <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setModal(null)}>
                    <div className="modal">
                        <div className="modal-header">
                            <h2 className="modal-title">🗑 Delete Product</h2>
                            <button className="modal-close" onClick={() => setModal(null)}>×</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ color: 'var(--text-secondary)' }}>Are you sure you want to delete <strong style={{ color: 'var(--text-primary)' }}>{selected?.name}</strong>? This cannot be undone.</p>
                        </div>
                        <div className="modal-footer">
                            <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
                            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
