'use client';

import Link from 'next/link';
import { useCartStore, useAuthStore } from '@/lib/store';
import { cartApi } from '@/lib/api';

export default function CartDrawer() {
  const { items, subtotal, discount, total, promoCode, isOpen, closeCart, setCart } = useCartStore();
  const { isLoggedIn } = useAuthStore();

  const updateQty = async (productId: string, qty: number) => {
    if (!isLoggedIn) return;
    try {
      const data = await cartApi.updateQty(productId, qty);
      setCart(data);
    } catch (err) { console.error(err); }
  };

  const removeItem = async (productId: string) => {
    if (!isLoggedIn) return;
    try {
      const data = await cartApi.removeItem(productId);
      setCart(data);
    } catch (err) { console.error(err); }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black/40 z-50" onClick={closeCart} />

      {/* Drawer */}
      <div className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white z-50 shadow-2xl animate-slide-in-right flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b">
          <h2 className="text-lg font-bold text-navy">🛒 ตะกร้าสินค้า ({items.length})</h2>
          <button onClick={closeCart} className="p-2 hover:bg-gray-100 rounded-full transition-colors" id="close-cart">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Items */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-5xl mb-4">🛒</div>
              <p className="text-gray-500 text-sm">ตะกร้าว่างเปล่า</p>
              <button onClick={closeCart} className="mt-4 text-sm text-gold font-medium hover:underline">เลือกซื้อสินค้า →</button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.productId} className="flex gap-4 p-3 bg-cream rounded-xl group hover:shadow-sm transition-all">
                <div className="w-16 h-16 bg-gradient-to-br from-gray-100 to-gray-200 rounded-lg flex items-center justify-center text-2xl shrink-0">
                  📦
                </div>
                <div className="flex-1 min-w-0">
                  <Link href={`/products/${item.slug}`} onClick={closeCart} className="text-sm font-medium text-navy hover:text-gold transition-colors line-clamp-2">
                    {item.name}
                  </Link>
                  <p className="text-gold font-bold text-sm mt-1">฿{item.price.toLocaleString()}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button onClick={() => updateQty(item.productId, item.quantity - 1)} className="w-7 h-7 rounded-md bg-white border border-gray-200 flex items-center justify-center text-sm hover:border-gold transition-colors">−</button>
                    <span className="text-sm font-medium w-8 text-center">{item.quantity}</span>
                    <button onClick={() => updateQty(item.productId, item.quantity + 1)} className="w-7 h-7 rounded-md bg-white border border-gray-200 flex items-center justify-center text-sm hover:border-gold transition-colors">+</button>
                    <button onClick={() => removeItem(item.productId)} className="ml-auto text-xs text-red-400 hover:text-red-600 opacity-0 group-hover:opacity-100 transition-all">ลบ</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Summary */}
        {items.length > 0 && (
          <div className="border-t px-6 py-4 space-y-3 bg-cream/50">
            <div className="flex justify-between text-sm">
              <span className="text-gray-500">ยอดรวม</span>
              <span className="font-medium">฿{subtotal.toLocaleString()}</span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between text-sm text-green-600">
                <span>ส่วนลด ({promoCode})</span>
                <span>-฿{discount.toLocaleString()}</span>
              </div>
            )}
            <div className="flex justify-between text-lg font-bold text-navy border-t pt-3">
              <span>ทั้งหมด</span>
              <span className="text-gold">฿{total.toLocaleString()}</span>
            </div>
            <Link
              href="/checkout"
              onClick={closeCart}
              className="block w-full py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold text-center rounded-xl shadow-md hover:shadow-lg hover:shadow-gold/20 transition-all"
              id="checkout-btn"
            >
              ดำเนินการชำระเงิน →
            </Link>
          </div>
        )}
      </div>
    </>
  );
}
