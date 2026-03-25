import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-navy text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-gold to-gold-dark rounded-lg flex items-center justify-center">
                <span className="text-navy font-bold text-lg">S</span>
              </div>
              <span className="text-xl font-bold">
                Stationery<span className="text-gold">Shop</span>
              </span>
            </div>
            <p className="text-sm text-gray-400 leading-relaxed mb-4">
              ร้านเครื่องเขียนออนไลน์ที่รวมทุกแบรนด์ชั้นนำ ส่งตรงถึงบ้านคุณ
            </p>
            <div className="flex gap-3">
              {['📘', '📸', '🐦'].map((icon, i) => (
                <a key={i} href="#" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center hover:bg-gold/20 transition-colors">{icon}</a>
              ))}
            </div>
          </div>

          {/* Links */}
          <div>
            <h3 className="font-semibold text-gold mb-4 text-sm uppercase tracking-wider">หมวดหมู่</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><Link href="/products?category=pens" className="hover:text-gold transition-colors">ปากกา</Link></li>
              <li><Link href="/products?category=pencils" className="hover:text-gold transition-colors">ดินสอ</Link></li>
              <li><Link href="/products?category=notebooks" className="hover:text-gold transition-colors">สมุดและกระดาษ</Link></li>
              <li><Link href="/products?category=office-supplies" className="hover:text-gold transition-colors">อุปกรณ์สำนักงาน</Link></li>
              <li><Link href="/products?category=art-supplies" className="hover:text-gold transition-colors">อุปกรณ์วาดรูป</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gold mb-4 text-sm uppercase tracking-wider">บริการลูกค้า</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li><a href="#" className="hover:text-gold transition-colors">ติดต่อเรา</a></li>
              <li><a href="#" className="hover:text-gold transition-colors">นโยบายจัดส่ง</a></li>
              <li><a href="#" className="hover:text-gold transition-colors">นโยบายคืนสินค้า</a></li>
              <li><a href="#" className="hover:text-gold transition-colors">คำถามที่พบบ่อย</a></li>
            </ul>
          </div>

          <div>
            <h3 className="font-semibold text-gold mb-4 text-sm uppercase tracking-wider">ติดต่อเรา</h3>
            <ul className="space-y-2 text-sm text-gray-400">
              <li>📍 123 ถ.สุขุมวิท กรุงเทพมหานคร</li>
              <li>📞 02-123-4567</li>
              <li>📧 contact@stationeryshop.com</li>
              <li>⏰ จ-ศ 9:00-18:00</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500">
          <p>© 2026 StationeryShop. All rights reserved.</p>
          <div className="flex gap-4 mt-2 sm:mt-0">
            <span>💳 Visa</span>
            <span>💳 MasterCard</span>
            <span>🏦 PromptPay</span>
            <span>💰 COD</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
