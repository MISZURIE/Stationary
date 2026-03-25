'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { cartApi, orderApi, paymentApi } from '@/lib/api';
import { useAuthStore, useCartStore } from '@/lib/store';

export default function CheckoutPage() {
  const { isLoggedIn, user } = useAuthStore();
  const { items, subtotal, discount, total, promoCode, setCart, clearCartState } = useCartStore();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [promoInput, setPromoInput] = useState('');
  const [form, setForm] = useState({
    shippingName: '', shippingPhone: '', shippingAddress: '',
    shippingDistrict: '', shippingProvince: '', shippingPostalCode: '',
    paymentMethod: 'COD', notes: ''
  });
  const [order, setOrder] = useState<any>(null);

  useEffect(() => {
    if (!isLoggedIn) { router.push('/login'); return; }
    cartApi.get().then(setCart).catch(console.error);
  }, [isLoggedIn, router, setCart]);

  const shippingFee = subtotal >= 500 ? 0 : 50;
  const grandTotal = total + shippingFee;

  const applyPromo = async () => {
    if (!promoInput) return;
    try {
      const data = await cartApi.applyPromo(promoInput);
      setCart(data);
      setPromoInput('');
    } catch (err: any) { alert(err.message); }
  };

  const placeOrder = async () => {
    setLoading(true);
    try {
      const newOrder = await orderApi.create(form);
      // Auto-create and confirm payment for mock
      if (form.paymentMethod !== 'COD') {
        const paymentIntent = await paymentApi.createIntent(newOrder.id);
        await paymentApi.confirm(paymentIntent.payment.id);
      }
      setOrder(newOrder);
      clearCartState();
      setStep(3);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (step === 3 && order) {
    return (
      <>
        <Header />
        <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen flex items-center justify-center">
          <div className="max-w-md w-full mx-4 text-center animate-fade-in bg-white rounded-3xl p-10 shadow-xl">
            <div className="text-6xl mb-4">🎉</div>
            <h1 className="text-2xl font-bold text-navy mb-2">สั่งซื้อสำเร็จ!</h1>
            <p className="text-gray-500 mb-4">หมายเลขคำสั่งซื้อ</p>
            <p className="text-xl font-bold text-gold mb-6">{order.orderNumber}</p>
            <div className="text-sm text-gray-500 mb-8 space-y-1">
              <p>ยอดรวม: ฿{order.total.toLocaleString()}</p>
              <p>สถานะ: {order.status}</p>
              <p>การชำระเงิน: {form.paymentMethod === 'COD' ? 'ชำระเงินปลายทาง' : 'ชำระแล้ว'}</p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => router.push('/orders')} className="flex-1 py-3 bg-navy text-white font-medium rounded-xl hover:bg-navy-light transition-colors">ดูคำสั่งซื้อ</button>
              <button onClick={() => router.push('/products')} className="flex-1 py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl">ช้อปต่อ</button>
            </div>
          </div>
        </main>
        <Footer />
      </>
    );
  }

  return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          {/* Steps */}
          <div className="flex items-center justify-center gap-4 mb-10">
            {[{ n: 1, label: 'ที่อยู่จัดส่ง' }, { n: 2, label: 'ยืนยันคำสั่งซื้อ' }].map(({ n, label }) => (
              <div key={n} className="flex items-center gap-2">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${step >= n ? 'bg-gold text-navy' : 'bg-gray-200 text-gray-400'}`}>{n}</div>
                <span className={`text-sm font-medium ${step >= n ? 'text-navy' : 'text-gray-400'}`}>{label}</span>
                {n < 2 && <div className={`w-12 h-0.5 ${step > n ? 'bg-gold' : 'bg-gray-200'}`} />}
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              {step === 1 && (
                <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                  <h2 className="text-lg font-bold text-navy mb-6">📍 ที่อยู่จัดส่ง</h2>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">ชื่อผู้รับ</label>
                      <input type="text" value={form.shippingName} onChange={(e) => setForm({ ...form, shippingName: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" id="ship-name" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">เบอร์โทร</label>
                      <input type="tel" value={form.shippingPhone} onChange={(e) => setForm({ ...form, shippingPhone: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" id="ship-phone" />
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-500 mb-1">ที่อยู่</label>
                      <textarea value={form.shippingAddress} onChange={(e) => setForm({ ...form, shippingAddress: e.target.value })}
                        rows={2} className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none resize-none" id="ship-address" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">เขต/อำเภอ</label>
                      <input type="text" value={form.shippingDistrict} onChange={(e) => setForm({ ...form, shippingDistrict: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">จังหวัด</label>
                      <input type="text" value={form.shippingProvince} onChange={(e) => setForm({ ...form, shippingProvince: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">รหัสไปรษณีย์</label>
                      <input type="text" value={form.shippingPostalCode} onChange={(e) => setForm({ ...form, shippingPostalCode: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-500 mb-1">วิธีชำระเงิน</label>
                      <select value={form.paymentMethod} onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none bg-white">
                        <option value="COD">💰 เก็บเงินปลายทาง</option>
                        <option value="TRANSFER">🏦 โอนเงิน / PromptPay</option>
                        <option value="CARD">💳 บัตรเครดิต/เดบิต</option>
                      </select>
                    </div>
                    <div className="col-span-2">
                      <label className="block text-xs font-medium text-gray-500 mb-1">หมายเหตุ (ถ้ามี)</label>
                      <input type="text" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                        className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold outline-none" placeholder="เช่น ฝากไว้ที่ล็อบบี้" />
                    </div>
                  </div>
                  <button onClick={() => setStep(2)} className="mt-6 w-full py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-md hover:shadow-lg transition-all" id="next-step-btn">
                    ถัดไป →
                  </button>
                </div>
              )}

              {step === 2 && (
                <div className="bg-white rounded-2xl p-6 border border-gray-100 animate-fade-in">
                  <h2 className="text-lg font-bold text-navy mb-6">📋 ตรวจสอบคำสั่งซื้อ</h2>
                  <div className="space-y-3 mb-6">
                    {items.map((item) => (
                      <div key={item.productId} className="flex items-center gap-4 p-3 bg-cream rounded-xl">
                        <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-xl">📦</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-navy truncate">{item.name}</p>
                          <p className="text-xs text-gray-400">x{item.quantity}</p>
                        </div>
                        <p className="text-sm font-bold text-navy">฿{(item.price * item.quantity).toLocaleString()}</p>
                      </div>
                    ))}
                  </div>

                  <div className="mb-6 p-4 bg-cream rounded-xl text-sm">
                    <p className="font-medium text-navy mb-2">ที่อยู่จัดส่ง:</p>
                    <p className="text-gray-600">{form.shippingName} | {form.shippingPhone}</p>
                    <p className="text-gray-600">{form.shippingAddress} {form.shippingDistrict} {form.shippingProvince} {form.shippingPostalCode}</p>
                    <p className="text-gray-600 mt-1">ชำระเงิน: {form.paymentMethod === 'COD' ? 'เก็บเงินปลายทาง' : form.paymentMethod === 'TRANSFER' ? 'โอนเงิน' : 'บัตรเครดิต'}</p>
                  </div>

                  <div className="flex gap-3">
                    <button onClick={() => setStep(1)} className="px-6 py-3 border border-gray-200 text-gray-600 rounded-xl hover:bg-gray-50 transition-colors">← แก้ไข</button>
                    <button onClick={placeOrder} disabled={loading} className="flex-1 py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-md hover:shadow-lg transition-all disabled:opacity-50" id="place-order-btn">
                      {loading ? '⏳ กำลังสั่งซื้อ...' : '✅ ยืนยันคำสั่งซื้อ'}
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-28">
                <h3 className="text-sm font-bold text-navy mb-4">สรุปคำสั่งซื้อ</h3>
                <div className="space-y-2 text-sm mb-4">
                  <div className="flex justify-between"><span className="text-gray-500">สินค้า ({items.length} รายการ)</span><span>฿{subtotal.toLocaleString()}</span></div>
                  <div className="flex justify-between"><span className="text-gray-500">ค่าจัดส่ง</span><span>{shippingFee === 0 ? <span className="text-green-500">ฟรี</span> : `฿${shippingFee}`}</span></div>
                  {discount > 0 && <div className="flex justify-between text-green-600"><span>ส่วนลด ({promoCode})</span><span>-฿{discount.toLocaleString()}</span></div>}
                </div>

                {/* Promo */}
                <div className="flex gap-2 mb-4">
                  <input type="text" value={promoInput} onChange={(e) => setPromoInput(e.target.value.toUpperCase())} placeholder="โค้ดส่วนลด"
                    className="flex-1 px-3 py-2 border border-gray-200 rounded-lg text-xs focus:border-gold outline-none" />
                  <button onClick={applyPromo} className="px-3 py-2 bg-navy text-white text-xs rounded-lg hover:bg-navy-light transition-colors">ใช้โค้ด</button>
                </div>

                <div className="border-t pt-3 flex justify-between text-lg font-bold">
                  <span className="text-navy">รวมทั้งหมด</span>
                  <span className="text-gold">฿{grandTotal.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
