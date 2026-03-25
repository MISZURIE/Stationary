import { useEffect, useState } from 'react';
import { products, categories as catApi } from '../api';

export default function ProductsPage() {
  const [items, setItems] = useState<any[]>([]);
  const [cats, setCats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState<any>(null);
  const [form, setForm] = useState({ name: '', price: '', salePrice: '', brand: '', categoryId: '', description: '', sku: '' });

  const load = () => {
    setLoading(true);
    const params: Record<string, string> = { limit: '50' };
    if (search) params.search = search;
    products.list(params).then(d => setItems(d.products || [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); catApi.list().then(setCats).catch(console.error); }, []);
  useEffect(() => { const t = setTimeout(load, 300); return () => clearTimeout(t); }, [search]);

  const openCreate = () => {
    setEditItem(null);
    setForm({ name: '', price: '', salePrice: '', brand: '', categoryId: '', description: '', sku: '' });
    setShowModal(true);
  };

  const openEdit = (p: any) => {
    setEditItem(p);
    setForm({ name: p.name, price: String(p.price), salePrice: String(p.salePrice || ''), brand: p.brand || '', categoryId: p.categoryId || '', description: p.description || '', sku: p.sku || '' });
    setShowModal(true);
  };

  const save = async () => {
    try {
      const body = { ...form, price: parseFloat(form.price), salePrice: form.salePrice ? parseFloat(form.salePrice) : null };
      if (editItem) await products.update(editItem.id, body);
      else await products.create(body);
      setShowModal(false); load();
    } catch (err: any) { alert(err.message); }
  };

  const remove = async (id: string) => {
    if (!confirm('ยืนยันลบสินค้า?')) return;
    await products.delete(id); load();
  };

  return (
    <div className="animate-fade-in">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">📦 จัดการสินค้า</h1>
          <p className="text-sm text-muted mt-1">{items.length} สินค้า</p>
        </div>
        <button onClick={openCreate} className="btn btn-primary">+ เพิ่มสินค้า</button>
      </div>

      <div className="mb-6">
        <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="🔍 ค้นหาสินค้า..." className="input max-w-md" />
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>สินค้า</th>
              <th>หมวดหมู่</th>
              <th className="right">ราคา</th>
              <th className="right">สต็อก</th>
              <th className="right">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? [...Array(5)].map((_, i) => (
              <tr key={i}><td colSpan={5}><div style={{height:32, background:'rgba(255,255,255,0.05)', borderRadius:8}} className="animate-pulse" /></td></tr>
            )) : items.map((p) => (
              <tr key={p.id}>
                <td>
                  <div className="font-medium text-white text-sm">{p.name}</div>
                  <div className="text-xs text-muted">{p.sku || '—'} • {p.brand || '—'}</div>
                </td>
                <td className="text-xs text-dim">{p.category?.name || '—'}</td>
                <td className="text-right">
                  <span className="text-gold font-medium">฿{p.price.toLocaleString()}</span>
                  {p.salePrice && <span className="text-xs text-muted line-through ml-2">฿{p.salePrice.toLocaleString()}</span>}
                </td>
                <td className="text-right">
                  <span className={`text-xs font-medium ${p.available <= 10 ? 'text-danger' : 'text-success'}`}>{p.available ?? '—'}</span>
                </td>
                <td className="text-right">
                  <button onClick={() => openEdit(p)} className="btn btn-sm btn-accent mr-1">✏️</button>
                  <button onClick={() => remove(p.id)} className="btn btn-sm btn-danger">🗑️</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showModal && (
        <>
          <div className="modal-overlay" onClick={() => setShowModal(false)} />
          <div className="modal animate-fade-in">
            <h2 className="text-lg font-bold text-white mb-4">{editItem ? '✏️ แก้ไขสินค้า' : '➕ เพิ่มสินค้าใหม่'}</h2>
            <div className="space-y-3">
              <input type="text" value={form.name} onChange={e => setForm({...form, name:e.target.value})} placeholder="ชื่อสินค้า" className="input" />
              <div className="grid-2">
                <input type="number" value={form.price} onChange={e => setForm({...form, price:e.target.value})} placeholder="ราคา" className="input" />
                <input type="number" value={form.salePrice} onChange={e => setForm({...form, salePrice:e.target.value})} placeholder="ราคาลด" className="input" />
              </div>
              <div className="grid-2">
                <input type="text" value={form.brand} onChange={e => setForm({...form, brand:e.target.value})} placeholder="แบรนด์" className="input" />
                <select value={form.categoryId} onChange={e => setForm({...form, categoryId:e.target.value})} className="input">
                  <option value="">เลือกหมวดหมู่</option>
                  {cats.map((c: any) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <input type="text" value={form.sku} onChange={e => setForm({...form, sku:e.target.value})} placeholder="SKU" className="input" />
              <textarea value={form.description} onChange={e => setForm({...form, description:e.target.value})} placeholder="รายละเอียด" rows={3} className="input" />
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="btn btn-ghost">ยกเลิก</button>
              <button onClick={save} className="btn btn-primary flex-1">{editItem ? 'บันทึก' : 'เพิ่มสินค้า'}</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
