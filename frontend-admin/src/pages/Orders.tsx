import { useEffect, useState } from 'react';
import { orders as ordersApi } from '../api';

interface OrderItem {
  name: string;
  quantity: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total: number;
  createdAt: string;
  user?: { firstName: string; lastName: string; email: string };
  items?: OrderItem[];
}

export default function OrdersPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    const params: Record<string, string> = {};
    if (statusFilter) params.status = statusFilter;
    ordersApi.list(params).then(d => setItems(Array.isArray(d) ? d : [])).catch(console.error).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [statusFilter]);

  const updateStatus = async (id: string, status: string) => {
    try { await ordersApi.updateStatus(id, status); load(); }
    catch (err: any) { alert(err.message); }
  };

  const statuses = ['', 'PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'];
  const statusThai: Record<string, string> = {
    '': 'ทั้งหมด', PENDING: 'รอดำเนินการ', CONFIRMED: 'ยืนยันแล้ว', PROCESSING: 'เตรียมสินค้า',
    SHIPPED: 'จัดส่งแล้ว', DELIVERED: 'ได้รับแล้ว', CANCELLED: 'ยกเลิก',
  };
  const statusBadge: Record<string, string> = {
    PENDING: 'yellow', CONFIRMED: 'blue', PROCESSING: 'purple',
    SHIPPED: 'indigo', DELIVERED: 'green', CANCELLED: 'red',
  };
  const nextStatus: Record<string, string> = {
    PENDING: 'CONFIRMED', CONFIRMED: 'PROCESSING', PROCESSING: 'SHIPPED', SHIPPED: 'DELIVERED',
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-white">📋 คำสั่งซื้อ</h1>
        <p className="text-sm text-muted mt-1">{items.length} คำสั่งซื้อ</p>
      </div>

      <div className="flex gap-2 mb-6 overflow-x-auto" style={{paddingBottom:8}}>
        {statuses.map(s => (
          <button key={s} onClick={() => setStatusFilter(s)}
            className={`btn btn-sm whitespace-nowrap ${statusFilter === s ? 'btn-primary' : 'btn-ghost'}`}>
            {statusThai[s]}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? [...Array(4)].map((_, i) => <div key={i} style={{height:80}} className="card animate-pulse" />)
        : items.length === 0 ? (
          <div className="text-center py-16 card">
            <span style={{fontSize:32}}>📭</span>
            <p className="text-muted text-sm mt-3">ไม่พบคำสั่งซื้อ</p>
          </div>
        ) : items.map((order) => (
          <div key={order.id} className="card" style={{transition:'border-color 0.2s'}}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <div className="font-medium text-white">{order.orderNumber}</div>
                <div className="text-xs text-muted mt-1">{order.user?.firstName} {order.user?.lastName} • {order.user?.email}</div>
                <div className="text-xs text-muted">{new Date(order.createdAt).toLocaleString('th-TH')}</div>
              </div>
              <div className="text-right">
                <span className={`badge ${statusBadge[order.status] || ''}`}>
                  {statusThai[order.status] || order.status}
                </span>
                <div className="text-lg font-bold text-gold mt-1">฿{order.total?.toLocaleString()}</div>
              </div>
            </div>

            <div className="flex gap-2 flex-wrap mb-3">
              {order.items?.map((item: OrderItem, i: number) => (
                <span key={i} style={{padding:'4px 8px', background:'rgba(255,255,255,0.05)', borderRadius:8, fontSize:10, color:'var(--text-dim)'}}>
                  {item.name} x{item.quantity}
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              {nextStatus[order.status] && (
                <button onClick={() => updateStatus(order.id, nextStatus[order.status])} className="btn btn-sm btn-accent">
                  → {statusThai[nextStatus[order.status]]}
                </button>
              )}
              {!['DELIVERED', 'CANCELLED', 'SHIPPED'].includes(order.status) && (
                <button onClick={() => updateStatus(order.id, 'CANCELLED')} className="btn btn-sm btn-danger">ยกเลิก</button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
