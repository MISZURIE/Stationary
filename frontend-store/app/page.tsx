'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { productApi, categoryApi } from '@/lib/api';

export default function Home() {
  const [featured, setFeatured] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      productApi.list({ featured: 'true', limit: '8' }),
      categoryApi.list()
    ]).then(([prodData, catData]) => {
      setFeatured(prodData.products || []);
      setCategories(catData || []);
    }).catch(console.error).finally(() => setLoading(false));
  }, []);

  const catIcons: Record<string, string> = {
    'pens': '🖊️', 'pencils': '✏️', 'notebooks': '📓', 'office-supplies': '📎',
    'art-supplies': '🎨', 'bags-cases': '👜', 'decorations': '✨', 'tech-accessories': '🔧'
  };

  return (
    <>
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative pt-28 pb-20 bg-gradient-to-br from-navy via-navy-light to-navy overflow-hidden">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-10 left-10 text-8xl rotate-12">✏️</div>
            <div className="absolute top-40 right-20 text-7xl -rotate-6">📒</div>
            <div className="absolute bottom-20 left-1/4 text-6xl rotate-45">🖊️</div>
            <div className="absolute bottom-10 right-1/3 text-8xl -rotate-12">📎</div>
          </div>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 relative">
            <div className="max-w-2xl animate-slide-up">
              <div className="inline-block px-4 py-1.5 bg-gold/20 text-gold rounded-full text-sm font-medium mb-6">
                ✨ ยินดีต้อนรับสู่ร้านเครื่องเขียนออนไลน์
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
                เครื่องเขียน<br />
                <span className="text-gradient">คุณภาพพรีเมียม</span><br />
                สำหรับทุกคน
              </h1>
              <p className="text-lg text-gray-300 mb-8 leading-relaxed">
                รวมแบรนด์ชั้นนำ Pilot, Faber-Castell, LAMY, Moleskine และอีกมากมาย
                <br />ส่งฟรีทั่วประเทศเมื่อสั่งซื้อ ฿500 ขึ้นไป
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/products" className="px-8 py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-lg shadow-gold/20 hover:shadow-xl hover:shadow-gold/30 hover:-translate-y-0.5 transition-all" id="shop-now-btn">
                  เลือกซื้อเลย →
                </Link>
                <Link href="/products?featured=true" className="px-8 py-3 border-2 border-white/30 text-white font-medium rounded-xl hover:bg-white/10 transition-all">
                  สินค้าแนะนำ
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Features strip */}
        <section className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {[
                { icon: '🚚', title: 'ส่งฟรี', desc: 'สั่งซื้อ ฿500+' },
                { icon: '🔒', title: 'ชำระเงินปลอดภัย', desc: '100% ปลอดภัย' },
                { icon: '📦', title: 'ของแท้ 100%', desc: 'รับประกันคุณภาพ' },
                { icon: '💬', title: 'บริการลูกค้า', desc: 'ตอบกลับภายใน 24 ชม.' }
              ].map((f, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-2xl">{f.icon}</span>
                  <div>
                    <p className="text-sm font-semibold text-navy">{f.title}</p>
                    <p className="text-xs text-gray-400">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="py-16 bg-cream">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-navy mb-3">หมวดหมู่สินค้า</h2>
              <p className="text-gray-500">เลือกชมสินค้าตามหมวดหมู่ที่ต้องการ</p>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {categories.map((cat: any) => (
                <Link key={cat.id} href={`/products?category=${cat.slug}`}
                  className="group p-6 bg-white rounded-2xl text-center card-hover border border-gray-100" id={`cat-${cat.slug}`}>
                  <div className="text-4xl mb-3 group-hover:scale-110 transition-transform">{catIcons[cat.slug] || '📦'}</div>
                  <h3 className="font-semibold text-navy text-sm group-hover:text-gold transition-colors">{cat.name}</h3>
                  <p className="text-xs text-gray-400 mt-1">{cat._count?.products || 0} สินค้า</p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Products */}
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex items-center justify-between mb-10">
              <div>
                <h2 className="text-3xl font-bold text-navy">⭐ สินค้าแนะนำ</h2>
                <p className="text-gray-500 mt-1">คัดสรรมาเพื่อคุณโดยเฉพาะ</p>
              </div>
              <Link href="/products?featured=true" className="text-sm text-gold font-medium hover:underline">ดูทั้งหมด →</Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="bg-white rounded-2xl overflow-hidden border border-gray-100 animate-pulse">
                    <div className="aspect-square bg-gray-100" />
                    <div className="p-4 space-y-2">
                      <div className="h-3 bg-gray-100 rounded w-1/3" />
                      <div className="h-4 bg-gray-100 rounded w-3/4" />
                      <div className="h-5 bg-gray-100 rounded w-1/4" />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                {featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* CTA Banner */}
        <section className="py-16 bg-gradient-to-r from-navy to-navy-light text-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
            <h2 className="text-3xl sm:text-4xl font-bold mb-4">รับส่วนลด 10% สำหรับการสั่งซื้อครั้งแรก</h2>
            <p className="text-gray-300 mb-8 text-lg">ใช้โค้ด <span className="text-gold font-bold text-xl">WELCOME10</span> เมื่อชำระเงิน</p>
            <Link href="/products" className="inline-block px-10 py-4 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-lg shadow-gold/20 hover:shadow-xl transition-all text-lg">
              เริ่มช้อปเลย 🛒
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
