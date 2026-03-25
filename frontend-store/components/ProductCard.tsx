'use client';

import Link from 'next/link';
import { useAuthStore } from '@/lib/store';
import { cartApi } from '@/lib/api';
import { useCartStore } from '@/lib/store';

interface Props {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    salePrice?: number | null;
    brand?: string | null;
    images: string[];
    available?: number;
    category?: { name: string; slug: string } | null;
    isFeatured?: boolean;
  };
}

export default function ProductCard({ product }: Props) {
  const { isLoggedIn } = useAuthStore();
  const { setCart, openCart } = useCartStore();

  const addToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      window.location.href = '/login';
      return;
    }
    try {
      const data = await cartApi.addItem(product.id);
      setCart(data);
      openCart();
    } catch (err: any) {
      alert(err.message);
    }
  };

  const displayPrice = product.salePrice || product.price;
  const hasDiscount = product.salePrice && product.salePrice < product.price;
  const discountPct = hasDiscount ? Math.round((1 - product.salePrice! / product.price) * 100) : 0;

  return (
    <Link href={`/products/${product.slug}`} className="group block" id={`product-${product.id}`}>
      <div className="bg-white rounded-2xl overflow-hidden card-hover border border-gray-100">
        {/* Image */}
        <div className="relative aspect-square bg-gradient-to-br from-cream to-cream-dark overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center text-6xl group-hover:scale-110 transition-transform duration-500">
            📦
          </div>

          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-1.5">
            {hasDiscount && (
              <span className="px-2 py-0.5 bg-red-500 text-white text-[10px] font-bold rounded-full">-{discountPct}%</span>
            )}
            {product.isFeatured && (
              <span className="px-2 py-0.5 bg-gold text-navy text-[10px] font-bold rounded-full">⭐ แนะนำ</span>
            )}
          </div>

          {/* Quick add */}
          <button
            onClick={addToCart}
            className="absolute bottom-3 right-3 w-10 h-10 bg-navy text-white rounded-xl flex items-center justify-center opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 hover:bg-gold hover:text-navy shadow-lg"
            id={`add-to-cart-${product.id}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>

        {/* Info */}
        <div className="p-4">
          {product.category && (
            <p className="text-[10px] text-gold font-semibold uppercase tracking-wider mb-1">{product.category.name}</p>
          )}
          <h3 className="text-sm font-medium text-navy line-clamp-2 group-hover:text-gold transition-colors leading-snug mb-2">{product.name}</h3>
          {product.brand && <p className="text-xs text-gray-400 mb-2">{product.brand}</p>}
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-navy">฿{displayPrice.toLocaleString()}</span>
            {hasDiscount && (
              <span className="text-xs text-gray-400 line-through">฿{product.price.toLocaleString()}</span>
            )}
          </div>
          {product.available !== undefined && product.available <= 10 && product.available > 0 && (
            <p className="text-[10px] text-red-500 mt-1">🔥 เหลือเพียง {product.available} ชิ้น</p>
          )}
        </div>
      </div>
    </Link>
  );
}
