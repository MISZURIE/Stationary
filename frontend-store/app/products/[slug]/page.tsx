'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { productApi, cartApi } from '@/lib/api';
import { useAuthStore, useCartStore } from '@/lib/store';

export default function ProductDetail() {
  const params = useParams();
  const slug = params.slug as string;
  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const { isLoggedIn } = useAuthStore();
  const { setCart, openCart } = useCartStore();

  useEffect(() => {
    productApi.get(slug).then(p => {
      setProduct(p);
      if (p.category?.slug) {
        productApi.list({ category: p.category.slug, limit: '4' }).then(d => {
          setRelated((d.products || []).filter((r: any) => r.id !== p.id).slice(0, 4));
        });
      }
    }).catch(console.error).finally(() => setLoading(false));
  }, [slug]);

  const addToCart = async () => {
    if (!isLoggedIn) { window.location.href = '/login'; return; }
    try {
      const data = await cartApi.addItem(product.id, qty);
      setCart(data);
      openCart();
    } catch (err: any) { alert(err.message); }
  };

  if (loading) return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 animate-pulse">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="aspect-square bg-gray-100 rounded-2xl" />
            <div className="space-y-4 pt-8"><div className="h-8 bg-gray-100 rounded w-3/4" /><div className="h-6 bg-gray-100 rounded w-1/4" /><div className="h-20 bg-gray-100 rounded" /></div>
          </div>
        </div>
      </main>
    </>
  );

  if (!product) return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen text-center py-20">
        <div className="text-5xl mb-4">😔</div>
        <h2 className="text-xl font-bold text-navy">ไม่พบสินค้า</h2>
        <Link href="/products" className="text-gold mt-4 inline-block">← กลับไปดูสินค้า</Link>
      </main>
      <Footer />
    </>
  );

  const displayPrice = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;

  return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Breadcrumb */}
          <nav className="text-sm text-gray-400 mb-8 flex items-center gap-2">
            <Link href="/" className="hover:text-gold">หน้าแรก</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-gold">สินค้า</Link>
            {product.category && (<><span>/</span><Link href={`/products?category=${product.category.slug}`} className="hover:text-gold">{product.category.name}</Link></>)}
            <span>/</span>
            <span className="text-navy">{product.name}</span>
          </nav>

          <div className="grid md:grid-cols-2 gap-12">
            {/* Image */}
            <div className="bg-white rounded-3xl p-8 border border-gray-100 aspect-square flex items-center justify-center">
              <div className="text-9xl">📦</div>
            </div>

            {/* Info */}
            <div className="pt-4">
              {product.category && (
                <span className="text-xs text-gold font-semibold uppercase tracking-wider">{product.category.name}</span>
              )}
              <h1 className="text-2xl sm:text-3xl font-bold text-navy mt-2 mb-2">{product.name}</h1>
              {product.brand && <p className="text-sm text-gray-500 mb-4">แบรนด์: <span className="font-medium text-navy">{product.brand}</span></p>}

              {/* Price */}
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-3xl font-bold text-navy">฿{displayPrice.toLocaleString()}</span>
                {hasDiscount && (
                  <>
                    <span className="text-lg text-gray-400 line-through">฿{product.price.toLocaleString()}</span>
                    <span className="px-2 py-0.5 bg-red-100 text-red-600 text-xs font-bold rounded-full">
                      -{Math.round((1 - product.salePrice / product.price) * 100)}%
                    </span>
                  </>
                )}
              </div>

              {/* Stock */}
              <div className="flex items-center gap-2 mb-6">
                {product.available > 0 ? (
                  <span className="text-sm text-green-600 font-medium">✅ มีสินค้าในสต็อก ({product.available} ชิ้น)</span>
                ) : (
                  <span className="text-sm text-red-500 font-medium">❌ สินค้าหมด</span>
                )}
              </div>

              {/* Description */}
              {product.description && (
                <div className="mb-6">
                  <h3 className="text-sm font-semibold text-navy mb-2">รายละเอียด</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* SKU & Tags */}
              {product.sku && <p className="text-xs text-gray-400 mb-2">SKU: {product.sku}</p>}
              {product.tags?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mb-6">
                  {product.tags.map((tag: string, i: number) => (
                    <span key={i} className="px-2 py-0.5 bg-navy/5 text-navy text-xs rounded-full">{tag}</span>
                  ))}
                </div>
              )}

              {/* Add to cart */}
              {product.available > 0 && (
                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center border border-gray-200 rounded-xl overflow-hidden">
                    <button onClick={() => setQty(Math.max(1, qty - 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors text-lg">−</button>
                    <span className="w-12 text-center font-medium">{qty}</span>
                    <button onClick={() => setQty(Math.min(product.available, qty + 1))} className="w-10 h-10 flex items-center justify-center hover:bg-gray-50 transition-colors text-lg">+</button>
                  </div>
                  <button onClick={addToCart}
                    className="flex-1 py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-gold/20 transition-all"
                    id="add-to-cart-detail"
                  >
                    🛒 เพิ่มลงตะกร้า
                  </button>
                </div>
              )}

              {/* Features */}
              <div className="grid grid-cols-2 gap-3 pt-6 border-t">
                {[
                  { icon: '🚚', text: 'ส่งฟรี ฿500+' },
                  { icon: '🔄', text: 'คืนสินค้า 7 วัน' },
                  { icon: '✅', text: 'ของแท้ 100%' },
                  { icon: '💬', text: 'ซัพพอร์ต 24/7' }
                ].map((f, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{f.icon}</span> {f.text}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Related */}
          {related.length > 0 && (
            <section className="mt-16">
              <h2 className="text-2xl font-bold text-navy mb-8">สินค้าที่เกี่ยวข้อง</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {related.map((p) => <ProductCard key={p.id} product={p} />)}
              </div>
            </section>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
