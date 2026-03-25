'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useAuthStore, useCartStore } from '@/lib/store';
import CartDrawer from './CartDrawer';

export default function Header() {
  const { user, isLoggedIn, loadFromStorage, logout } = useAuthStore();
  const { items, toggleCart } = useCartStore();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    loadFromStorage();
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, [loadFromStorage]);

  const totalItems = items.reduce((sum, i) => sum + i.quantity, 0);

  return (
    <>
      <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'glass shadow-lg' : 'bg-transparent'}`}>
        {/* Top bar */}
        <div className="bg-navy text-white text-xs py-1.5 text-center tracking-wider">
          ✨ ส่งฟรีทั่วประเทศเมื่อสั่งซื้อ ฿500 ขึ้นไป | ใช้โค้ด <span className="text-gold font-semibold">WELCOME10</span> ลด 10%
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-gradient-to-br from-gold to-gold-dark rounded-lg flex items-center justify-center shadow-md group-hover:shadow-gold/30 transition-shadow">
                <span className="text-navy font-bold text-lg">S</span>
              </div>
              <span className="text-xl font-bold text-navy hidden sm:block">
                Stationery<span className="text-gold">Shop</span>
              </span>
            </Link>

            {/* Search */}
            <div className="hidden md:flex flex-1 max-w-lg mx-8">
              <form action="/products" className="relative w-full">
                <input
                  type="text" name="search" value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาเครื่องเขียน..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-full bg-white/80 border border-gray-200 focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none text-sm transition-all"
                />
                <svg className="absolute left-3.5 top-3 w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </form>
            </div>

            {/* Nav */}
            <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-navy/80">
              <Link href="/products" className="hover:text-gold transition-colors">สินค้าทั้งหมด</Link>
              <Link href="/products?featured=true" className="hover:text-gold transition-colors">สินค้าแนะนำ</Link>
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-3">
              {isLoggedIn ? (
                <div className="relative group">
                  <button className="flex items-center gap-2 text-sm font-medium text-navy/80 hover:text-gold transition-colors">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-navy to-navy-light flex items-center justify-center text-white text-xs font-bold">
                      {user?.firstName?.[0]}
                    </div>
                    <span className="hidden lg:block">{user?.firstName}</span>
                  </button>
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-xl shadow-xl border border-gray-100 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 py-2 z-50">
                    <Link href="/profile" className="block px-4 py-2 text-sm hover:bg-cream transition-colors">👤 โปรไฟล์</Link>
                    <Link href="/orders" className="block px-4 py-2 text-sm hover:bg-cream transition-colors">📦 คำสั่งซื้อ</Link>
                    <Link href="/wishlist" className="block px-4 py-2 text-sm hover:bg-cream transition-colors">❤️ สิ่งที่อยากได้</Link>
                    <hr className="my-1" />
                    <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors">🚪 ออกจากระบบ</button>
                  </div>
                </div>
              ) : (
                <Link href="/login" className="text-sm font-medium text-navy/80 hover:text-gold transition-colors">
                  เข้าสู่ระบบ
                </Link>
              )}

              {/* Cart */}
              <button onClick={toggleCart} className="relative p-2 hover:bg-gold/10 rounded-full transition-colors" id="cart-toggle">
                <svg className="w-6 h-6 text-navy" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                </svg>
                {totalItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-gold text-navy text-[10px] font-bold rounded-full flex items-center justify-center animate-fade-in">
                    {totalItems}
                  </span>
                )}
              </button>

              {/* Mobile menu */}
              <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={menuOpen ? "M6 18L18 6M6 6l12 12" : "M4 6h16M4 12h16M4 18h16"} />
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile menu overlay */}
          {menuOpen && (
            <div className="md:hidden py-4 border-t border-gray-100 animate-fade-in">
              <form action="/products" className="mb-4">
                <input type="text" name="search" placeholder="ค้นหาเครื่องเขียน..." className="w-full px-4 py-2.5 rounded-lg bg-white border border-gray-200 text-sm" />
              </form>
              <Link href="/products" className="block py-2 text-sm font-medium" onClick={() => setMenuOpen(false)}>สินค้าทั้งหมด</Link>
              <Link href="/products?featured=true" className="block py-2 text-sm font-medium" onClick={() => setMenuOpen(false)}>สินค้าแนะนำ</Link>
              {!isLoggedIn && <Link href="/login" className="block py-2 text-sm font-medium text-gold" onClick={() => setMenuOpen(false)}>เข้าสู่ระบบ</Link>}
            </div>
          )}
        </div>
      </header>

      <CartDrawer />
    </>
  );
}
