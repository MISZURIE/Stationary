import { useEffect, useState } from 'react';
import { inventory as invApi } from '../api';

interface InventoryItem {
  id: number;
  productId: string;
  qtyOnHand: number;
  qtyReserved: number;
  available: number;
  isLow: boolean;
  product?: {
    name: string;
    sku: string;
  };
}

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [restockModal, setRestockModal] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState('');

  const load = () => {
    setLoading(true);
    invApi.list().then(d => setItems(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => {
    invApi.list()
      .then(d => setItems(Array.isArray(d) ? d : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const restock = async () => {
    if (!restockModal || !restockQty) return;
    try {
      await invApi.restock(restockModal.productId, parseInt(restockQty));
      setRestockModal(null); setRestockQty(''); load();
    } catch (err: unknown) { alert(err instanceof Error ? err.message : 'Unknown error'); }
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">🏪 สต็อกสินค้า</h1>
        <p className="text-sm text-muted mt-1">{items.length} รายการ • <span className="text-danger">{items.filter(i => i.isLow).length} สต็อกต่ำ</span></p>
      </div>

      <div className="grid-3 mb-6">
        <div className="stat-card purple"><div className="value">{items.length}</div><div className="label">สินค้าทั้งหมด</div></div>
        <div className="stat-card green"><div className="value">{items.filter(i=>!i.isLow).length}</div><div className="label">สต็อกปกติ</div></div>
        <div className="stat-card red"><div className="value">{items.filter(i=>i.isLow).length}</div><div className="label">สต็อกต่ำ</div></div>
      </div>

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>สินค้า</th>
              <th className="right">ในสต็อก</th>
              <th className="right">จอง</th>
              <th className="right">คงเหลือ</th>
              <th className="right">สถานะ</th>
              <th className="right">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {loading ? [...Array(5)].map((_, i) => (
              <tr key={i}><td colSpan={6}><div className="skeleton-placeholder animate-pulse" /></td></tr>
            )) : items.map((item) => (
              <tr key={item.id} className={item.isLow ? 'low-stock' : ''}>
                <td>
                  <div className="font-medium text-white text-sm">{item.product?.name || '—'}</div>
                  <div className="text-xs text-muted">{item.product?.sku || '—'}</div>
                </td>
                <td className="text-right text-white font-medium">{item.qtyOnHand}</td>
                <td className="text-right text-warning">{item.qtyReserved}</td>
                <td className="text-right font-bold text-white">{item.available}</td>
                <td className="text-right">
                  {item.isLow
                    ? <span className="badge red">⚠️ ต่ำ</span>
                    : <span className="badge green">✅ ปกติ</span>
                  }
                </td>
                <td className="text-right">
                  <button onClick={() => { setRestockModal(item); setRestockQty(''); }} className="btn btn-sm btn-accent">+ เติมสต็อก</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {restockModal && (
        <>
          <div className="modal-overlay" onClick={() => setRestockModal(null)} />
          <div className="modal animate-fade-in">
            <h2 className="text-lg font-bold text-white mb-2">📦 เติมสต็อก</h2>
            <p className="text-sm text-dim mb-4">{restockModal.product?.name}</p>
            <p className="text-xs text-muted mb-4">ปัจจุบัน: {restockModal.qtyOnHand} ชิ้น</p>
            <input type="number" value={restockQty} onChange={e => setRestockQty(e.target.value)} placeholder="จำนวนที่เติม" className="input mb-4" />
            <div className="flex gap-3">
              <button onClick={() => setRestockModal(null)} className="btn btn-ghost">ยกเลิก</button>
              <button onClick={restock} className="btn btn-primary flex-1">เติมสต็อก</button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
