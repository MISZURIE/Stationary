'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/lib/store';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ email: '', password: '', firstName: '', lastName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { setAuth } = useAuthStore();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = isLogin
        ? await authApi.login({ email: form.email, password: form.password })
        : await authApi.register(form);
      setAuth(data.user, data.accessToken, data.refreshToken);
      router.push('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Header />
      <main className="flex-1 pt-28 pb-16 bg-cream min-h-screen flex items-center justify-center">
        <div className="w-full max-w-md mx-4">
          <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 animate-fade-in">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-gradient-to-br from-gold to-gold-dark rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-gold/20">
                <span className="text-navy font-bold text-2xl">S</span>
              </div>
              <h1 className="text-2xl font-bold text-navy">{isLogin ? 'เข้าสู่ระบบ' : 'สร้างบัญชีใหม่'}</h1>
              <p className="text-sm text-gray-400 mt-1">{isLogin ? 'ยินดีต้อนรับกลับมา!' : 'เริ่มช้อปกับเราวันนี้'}</p>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-red-50 text-red-600 text-sm rounded-xl border border-red-100">{error}</div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">ชื่อ</label>
                    <input type="text" required value={form.firstName}
                      onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all" id="input-firstname" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-500 mb-1">นามสกุล</label>
                    <input type="text" required value={form.lastName}
                      onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all" id="input-lastname" />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">อีเมล</label>
                <input type="email" required value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
                  placeholder="your@email.com" id="input-email" />
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1">รหัสผ่าน</label>
                <input type="password" required value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:border-gold focus:ring-2 focus:ring-gold/20 outline-none transition-all"
                  placeholder="••••••••" id="input-password" />
              </div>

              <button type="submit" disabled={loading}
                className="w-full py-3 bg-gradient-to-r from-gold to-gold-dark text-navy font-bold rounded-xl shadow-md hover:shadow-lg hover:shadow-gold/20 transition-all disabled:opacity-50"
                id="submit-btn">
                {loading ? '⏳ กำลังดำเนินการ...' : isLogin ? 'เข้าสู่ระบบ' : 'สร้างบัญชี'}
              </button>
            </form>

            {isLogin && (
              <div className="mt-4 p-3 bg-cream rounded-xl text-xs text-gray-500">
                <p className="font-medium text-navy mb-1">บัญชีทดสอบ:</p>
                <p>📧 admin@stationery.com / admin123</p>
                <p>📧 customer@test.com / customer123</p>
              </div>
            )}

            <div className="text-center mt-6">
              <button onClick={() => { setIsLogin(!isLogin); setError(''); }}
                className="text-sm text-gray-500 hover:text-gold transition-colors">
                {isLogin ? 'ยังไม่มีบัญชี? สร้างบัญชีใหม่' : 'มีบัญชีแล้ว? เข้าสู่ระบบ'}
              </button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
