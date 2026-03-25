import { useEffect, useState } from 'react';
import { orders, inventory } from '../api';

interface DashboardStats {
  totalRevenue?: number;
  totalOrders?: number;
  todayOrders?: number;
  pendingOrders?: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  total?: number;
  createdAt: string;
  user?: { firstName: string; lastName: string };
}

interface InventoryItem {
  name: string;
  qtyOnHand: number;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({});
  const [lowStock, setLowStock] = useState<InventoryItem[]>([]);
  const [recentOrders, setRecentOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      orders.stats(),
      inventory.lowStock().catch(() => []),
      orders.list({ limit: '5' })
    ]).then(([s, ls, o]) => {
      setStats(s);
      setLowStock(Array.isArray(ls) ? ls : []);
      setRecentOrders(Array.isArray(o) ? o.slice(0, 5) : []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const statCards = [
    { label: 'รายได้ทั้งหมด', value: `฿${(stats.totalRevenue || 0).toLocaleString()}`, icon: '💰', color: 'green' },
    { label: 'คำสั่งซื้อทั้งหมด', value: stats.totalOrders || 0, icon: '📦', color: 'purple' },
    { label: 'คำสั่งซื้อวันนี้', value: stats.todayOrders || 0, icon: '📋', color: 'blue' },
    { label: 'รอดำเนินการ', value: stats.pendingOrders || 0, icon: '⏳', color: 'orange' },
  ];

  const statusThai: Record<string, string> = {
    PENDING: 'รอดำเนินการ', CONFIRMED: 'ยืนยันแล้ว', PROCESSING: 'เตรียมสินค้า',
    SHIPPED: 'จัดส่งแล้ว', DELIVERED: 'ได้รับแล้ว', CANCELLED: 'ยกเลิก',
  };

  return (
    <div className="animate-fade-in">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white">📊 แดชบอร์ด</h1>
        <p className="text-sm text-muted mt-1">ภาพรวมร้านเครื่องเขียน</p>
      </div>

      <div className="stat-grid">
        {statCards.map((card, i) => (
          <div key={i} className={`stat-card ${card.color}`}>
            <span className="icon-lg">{card.icon}</span>
            <div className="value">{loading ? '—' : card.value}</div>
            <div className="label">{card.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-main">
        <div className="card">
          <h2 className="text-white">📋 คำสั่งซื้อล่าสุด</h2>
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton-row animate-pulse" />)}</div>
          ) : recentOrders.length === 0 ? (
            <p className="text-center text-muted py-8 text-sm">ยังไม่มีคำสั่งซื้อ</p>
          ) : (
            <div className="space-y-2">
              {recentOrders.map((order) => (
                <div key={order.id} className="item-row">
                  <div>
                    <div className="text-sm font-medium text-white">{order.orderNumber}</div>
                    <div className="text-xs text-muted">{order.user?.firstName} {order.user?.lastName} • {new Date(order.createdAt).toLocaleDateString('th-TH')}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gold">฿{order.total?.toLocaleString()}</div>
                    <div className="text-xs text-muted">{statusThai[order.status] || order.status}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-white">⚠️ สต็อกต่ำ</h2>
          {loading ? (
            <div className="space-y-3">{[...Array(3)].map((_, i) => <div key={i} className="skeleton-row-sm animate-pulse" />)}</div>
          ) : lowStock.length === 0 ? (
            <div className="text-center py-8">
              <span className="icon-xl">✅</span>
              <p className="text-sm text-muted mt-2">สต็อกปกติ</p>
            </div>
          ) : (
            <div className="space-y-2">
              {lowStock.slice(0, 5).map((item, i) => (
                <div key={i} className="low-stock-item">
                  <div className="text-xs font-medium text-white truncate">{item.name}</div>
                  <div className="text-xs text-danger">เหลือ {item.qtyOnHand} ชิ้น</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
