'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProductCard from '@/components/ProductCard';
import { productApi, categoryApi } from '@/lib/api';
import { Suspense } from 'react';

function ProductsContent() {
  const searchParams = useSearchParams();
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [pagination, setPagination] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    category: searchParams.get('category') || '',
    search: searchParams.get('search') || '',
    sort: searchParams.get('sort') || 'newest',
    featured: searchParams.get('featured') || '',
    minPrice: '',
    maxPrice: '',
    page: '1',
  });

  useEffect(() => {
    setLoading(true);
    const params: Record<string, string> = { limit: '12' };
    if (filters.category) params.category = filters.category;
    if (filters.search) params.search = filters.search;
    if (filters.sort) params.sort = filters.sort;
    if (filters.featured) params.featured = filters.featured;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;
    if (filters.page) params.page = filters.page;

    productApi.list(params)
      .then(data => { setProducts(data.products || []); setPagination(data.pagination || {}); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [filters]);

  useEffect(() => {
    categoryApi.list().then(setCategories).catch(console.error);
  }, []);

  const setFilter = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value, page: '1' }));
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 shrink-0">
          <div className="bg-white rounded-2xl p-6 border border-gray-100 sticky top-28 space-y-6">
            {/* Search */}
            <div>
              <h3 className="text-sm font-semibold text-navy mb-2">🔍 ค้นหา</h3>
              <input
                type="text" value={filters.search}
                onChange={(e) => setFilter('search', e.target.value)}
                placeholder="ค้นหาสินค้า..."
                className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm focus:border-gold focus:ring-1 focus:ring-gold/20 outline-none"
                id="search-input"
              />
            </div>

            {/* Categories */}
            <div>
              <h3 className="text-sm font-semibold text-navy mb-2">📁 หมวดหมู่</h3>
              <div className="space-y-1">
                <button
                  onClick={() => setFilter('category', '')}
                  className={`block w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${!filters.category ? 'bg-gold/10 text-gold font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                >ทั้งหมด</button>
                {categories.map((cat: any) => (
                  <button key={cat.id}
                    onClick={() => setFilter('category', cat.slug)}
                    className={`block w-full text-left px-3 py-1.5 text-sm rounded-lg transition-colors ${filters.category === cat.slug ? 'bg-gold/10 text-gold font-medium' : 'text-gray-600 hover:bg-gray-50'}`}
                  >{cat.name} ({cat._count?.products || 0})</button>
                ))}
              </div>
            </div>

            {/* Price range */}
            <div>
              <h3 className="text-sm font-semibold text-navy mb-2">💰 ราคา</h3>
              <div className="flex gap-2">
                <input type="number" placeholder="ต่ำสุด" value={filters.minPrice}
                  onChange={(e) => setFilter('minPrice', e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs" />
                <span className="text-gray-400 self-center">-</span>
                <input type="number" placeholder="สูงสุด" value={filters.maxPrice}
                  onChange={(e) => setFilter('maxPrice', e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg border border-gray-200 text-xs" />
              </div>
            </div>

            {/* Clear */}
            <button
              onClick={() => setFilters({ category: '', search: '', sort: 'newest', featured: '', minPrice: '', maxPrice: '', page: '1' })}
              className="w-full py-2 text-xs text-gray-400 hover:text-red-500 transition-colors"
            >ล้างตัวกรองทั้งหมด</button>
          </div>
        </aside>

        {/* Products Grid */}
        <div className="flex-1">
          {/* Top bar */}
          <div className="flex items-center justify-between mb-6">
            <p className="text-sm text-gray-500">
              พบ <span className="font-semibold text-navy">{pagination.total || 0}</span> สินค้า
              {filters.search && <> สำหรับ &quot;{filters.search}&quot;</>}
            </p>
            <select value={filters.sort} onChange={(e) => setFilter('sort', e.target.value)}
              className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm bg-white focus:border-gold outline-none" id="sort-select">
              <option value="newest">ใหม่ล่าสุด</option>
              <option value="price_asc">ราคาต่ำ → สูง</option>
              <option value="price_desc">ราคาสูง → ต่ำ</option>
              <option value="name">ชื่อ A-Z</option>
            </select>
          </div>

          {loading ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => (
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
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <div className="text-5xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-navy mb-2">ไม่พบสินค้า</h3>
              <p className="text-gray-500 text-sm">ลองเปลี่ยนคำค้นหาหรือตัวกรอง</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex justify-center gap-2 mt-10">
                  {[...Array(pagination.totalPages)].map((_, i) => (
                    <button key={i} onClick={() => setFilter('page', String(i + 1))}
                      className={`w-10 h-10 rounded-lg text-sm font-medium transition-all ${pagination.page === i + 1 ? 'bg-navy text-white' : 'bg-white border border-gray-200 hover:border-gold'}`}
                    >{i + 1}</button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function ProductsPage() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-24 bg-cream min-h-screen">
        <Suspense fallback={<div className="text-center py-20">กำลังโหลด...</div>}>
          <ProductsContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
