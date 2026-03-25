'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { orderApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function OrdersPage() {
  const { isLoggedIn } = useAuthStore();
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    orderApi.list().then(setOrders).catch(console.error).finally(() => setLoading(false));
  }, [isLoggedIn, router]);

  const statusColors: Record<string, string> = {
    PENDING: 'bg-yellow-100 text-yellow-700',
    CONFIRMED: 'bg-blue-100 text-blue-700',
    PROCESSING: 'bg-purple-100 text-purple-700',
    SHIPPED: 'bg-indigo-100 text-indigo-700',
    DELIVERED: 'bg-green-100 text-green-700',
    CANCELLED: 'bg-red-100 text-red-700',
  };
  const statusThai: Record<string, string> = {
    PENDING: 'รอดำเนินการ', CONFIRMED: 'ยืนยันแล้ว', PROCESSING: 'กำลังเตรียมสินค้า',
    SHIPPED: 'จัดส่งแล้ว', DELIVERED: 'ได้รับแล้ว', CANCELLED: 'ยกเลิก',
  };

  return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen">
        <div className="max-w-4xl mx-auto px-4 sm:px-6">
          <h1 className="text-2xl font-bold text-navy mb-8">📦 คำสั่งซื้อของฉัน</h1>

          {loading ? (
            <div className="space-y-4">{[...Array(3)].map((_, i) => <div key={i} className="h-24 bg-white rounded-2xl animate-pulse" />)}</div>
          ) : orders.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl">
              <div className="text-5xl mb-4">📦</div>
              <h3 className="text-lg font-semibold text-navy">ยังไม่มีคำสั่งซื้อ</h3>
              <Link href="/products" className="text-gold mt-4 inline-block hover:underline">เริ่มช้อปเลย →</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div key={order.id} className="bg-white rounded-2xl p-5 border border-gray-100 card-hover">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className="text-sm font-bold text-navy">{order.orderNumber}</p>
                      <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('th-TH', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs font-medium rounded-full ${statusColors[order.status] || ''}`}>
                      {statusThai[order.status] || order.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-gray-500">{order.items?.length || 0} รายการ</p>
                    <p className="text-lg font-bold text-gold">฿{order.total.toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
