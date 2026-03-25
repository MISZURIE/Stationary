const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const slugify = require('slugify');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...\n');

  // ===== Create Admin User =====
  const adminPassword = await bcrypt.hash('admin123', 12);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@stationery.com' },
    update: {},
    create: {
      email: 'admin@stationery.com',
      passwordHash: adminPassword,
      firstName: 'Admin',
      lastName: 'Manager',
      role: 'ADMIN',
      phone: '0812345678'
    }
  });
  console.log('👤 Admin user created:', admin.email);

  // Create test customer
  const customerPassword = await bcrypt.hash('customer123', 12);
  const customer = await prisma.user.upsert({
    where: { email: 'customer@test.com' },
    update: {},
    create: {
      email: 'customer@test.com',
      passwordHash: customerPassword,
      firstName: 'สมชาย',
      lastName: 'ใจดี',
      role: 'CUSTOMER',
      phone: '0898765432'
    }
  });
  console.log('👤 Customer created:', customer.email);

  // ===== Create Categories =====
  const categories = [
    { name: 'ปากกา', slug: 'pens', description: 'ปากกาทุกชนิด — ลูกลื่น, เจล, หมึกซึม, มาร์กเกอร์', imageUrl: '/images/categories/pens.jpg' },
    { name: 'ดินสอ', slug: 'pencils', description: 'ดินสอไม้, ดินสอกด, ดินสอสี', imageUrl: '/images/categories/pencils.jpg' },
    { name: 'สมุดและกระดาษ', slug: 'notebooks', description: 'สมุดโน้ต, สมุดปกแข็ง, กระดาษ A4, Post-it', imageUrl: '/images/categories/notebooks.jpg' },
    { name: 'อุปกรณ์สำนักงาน', slug: 'office-supplies', description: 'แฟ้ม, คลิป, เครื่องเย็บกระดาษ, เทป', imageUrl: '/images/categories/office.jpg' },
    { name: 'อุปกรณ์วาดรูป', slug: 'art-supplies', description: 'สีน้ำ, สีไม้, สีอะคริลิค, พู่กัน', imageUrl: '/images/categories/art.jpg' },
    { name: 'กระเป๋าและซอง', slug: 'bags-cases', description: 'กระเป๋าดินสอ, ซองใส่เอกสาร', imageUrl: '/images/categories/bags.jpg' },
    { name: 'ของตกแต่ง', slug: 'decorations', description: 'สติกเกอร์, เทปตกแต่ง, วาชิเทป', imageUrl: '/images/categories/decorations.jpg' },
    { name: 'อุปกรณ์เทคโนโลยี', slug: 'tech-accessories', description: 'เครื่องคิดเลข, USB, หูฟัง', imageUrl: '/images/categories/tech.jpg' },
  ];

  const catMap = {};
  for (const cat of categories) {
    const created = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: cat
    });
    catMap[cat.slug] = created.id;
  }
  console.log(`📁 ${categories.length} categories created`);

  // ===== Create Products =====
  const products = [
    // ปากกา
    { name: 'Pilot G-2 ปากกาเจล 0.7mm (สีน้ำเงิน)', price: 45, salePrice: 39, costPrice: 25, brand: 'Pilot', sku: 'PEN-PIL-G2-07-BL', categorySlug: 'pens', tags: ['ปากกาเจล', 'Pilot', 'ยอดนิยม'], isFeatured: true, description: 'ปากกาเจลคุณภาพสูง เขียนลื่น หมึกแห้งเร็ว ด้ามจับยางนุ่มมือ' },
    { name: 'Pilot G-2 ปากกาเจล 0.7mm (สีดำ)', price: 45, salePrice: 39, costPrice: 25, brand: 'Pilot', sku: 'PEN-PIL-G2-07-BK', categorySlug: 'pens', tags: ['ปากกาเจล', 'Pilot'], description: 'ปากกาเจลเขียนลื่น สีดำคมชัด' },
    { name: 'Uni Jetstream ปากกาลูกลื่น 0.5mm', price: 55, costPrice: 30, brand: 'Uni', sku: 'PEN-UNI-JET-05', categorySlug: 'pens', tags: ['ปากกาลูกลื่น', 'Uni', 'พรีเมียม'], isFeatured: true, description: 'ปากกาลูกลื่นแบบกดเทคโนโลยี Low Viscosity เขียนลื่นที่สุดในโลก' },
    { name: 'Pentel EnerGel BL77 (สีแดง)', price: 42, costPrice: 22, brand: 'Pentel', sku: 'PEN-PEN-ENER-RD', categorySlug: 'pens', tags: ['ปากกาเจล', 'Pentel'], description: 'ปากกาเจล เขียนลื่น สีสดใส แห้งเร็ว' },
    { name: 'Stabilo Point 88 ปากกาหัวเข็ม เซ็ต 10 สี', price: 290, salePrice: 250, costPrice: 150, brand: 'Stabilo', sku: 'PEN-STA-P88-10', categorySlug: 'pens', tags: ['ปากกาหัวเข็ม', 'เซ็ตสี', 'Stabilo'], isFeatured: true, description: 'ปากกาหัวเข็ม 0.4mm สีสดใส เหมาะสำหรับจดโน้ตและวาดรูป' },
    { name: 'LAMY Safari ปากกาหมึกซึม (สีดำ)', price: 1290, costPrice: 800, brand: 'LAMY', sku: 'PEN-LAM-SAF-BK', categorySlug: 'pens', tags: ['ปากกาหมึกซึม', 'LAMY', 'พรีเมียม'], description: 'ปากกาหมึกซึมรุ่นยอดนิยมจากเยอรมนี ดีไซน์คลาสสิก' },

    // ดินสอ
    { name: 'Faber-Castell 9000 ดินสอ HB (แพ็ค 12)', price: 180, salePrice: 159, costPrice: 90, brand: 'Faber-Castell', sku: 'PNC-FAB-9K-HB-12', categorySlug: 'pencils', tags: ['ดินสอไม้', 'Faber-Castell'], isFeatured: true, description: 'ดินสอไม้คุณภาพสูงระดับมืออาชีพ ไส้ไม่หัก เนื้อเกรไฟต์เนียน' },
    { name: 'Pentel Orenz ดินสอกด 0.5mm', price: 120, costPrice: 65, brand: 'Pentel', sku: 'PNC-PEN-ORZ-05', categorySlug: 'pencils', tags: ['ดินสอกด', 'Pentel', 'เทคโนโลยี'], description: 'ดินสอกดเทคโนโลยีป้องกันไส้หัก เขียนได้ต่อเนื่อง' },
    { name: 'Staedtler Norica 132 ดินสอ 2B (แพ็ค 12)', price: 120, costPrice: 60, brand: 'Staedtler', sku: 'PNC-STD-NOR-2B', categorySlug: 'pencils', tags: ['ดินสอไม้', 'Staedtler'], description: 'ดินสอ 2B เหมาะสำหรับฝนข้อสอบและวาดรูป' },
    { name: 'Faber-Castell Polychromos สีไม้ 24 สี', price: 1690, costPrice: 1000, brand: 'Faber-Castell', sku: 'PNC-FAB-POLY-24', categorySlug: 'pencils', tags: ['สีไม้', 'Faber-Castell', 'พรีเมียม', 'อาร์ต'], description: 'สีไม้ Polychromos คุณภาพสูงระดับศิลปิน มีเม็ดสีเข้มข้น กันน้ำ' },

    // สมุดและกระดาษ
    { name: 'Moleskine Classic Notebook Large', price: 890, costPrice: 500, brand: 'Moleskine', sku: 'NB-MOL-CLS-LG', categorySlug: 'notebooks', tags: ['สมุดโน้ต', 'Moleskine', 'พรีเมียม'], isFeatured: true, description: 'สมุดโน้ตสุดคลาสสิก ปกแข็ง กระดาษ 70g ไม่ซึม แบบเส้น' },
    { name: 'MUJI สมุดโน้ต A5 เนื้อรีไซเคิล', price: 95, costPrice: 45, brand: 'MUJI', sku: 'NB-MUJ-A5-RC', categorySlug: 'notebooks', tags: ['สมุดโน้ต', 'MUJI', 'รักษ์โลก'], description: 'สมุดโน้ต A5 กระดาษรีไซเคิล 80 แผ่น แบบเส้น' },
    { name: 'Leuchtturm1917 Bullet Journal', price: 990, costPrice: 550, brand: 'Leuchtturm1917', sku: 'NB-LCT-BJ-A5', categorySlug: 'notebooks', tags: ['สมุดจุด', 'Bullet Journal', 'พรีเมียม'], isFeatured: true, description: 'สมุด Bullet Journal A5 แบบจุด 249 หน้า มีเลขหน้าและสารบัญ' },
    { name: 'Double A กระดาษ A4 80 แกรม (500 แผ่น)', price: 155, salePrice: 139, costPrice: 95, brand: 'Double A', sku: 'PP-DBA-A4-80', categorySlug: 'notebooks', tags: ['กระดาษ', 'A4', 'Double A'], description: 'กระดาษ A4 คุณภาพสูงสำหรับพิมพ์เลเซอร์และอิงค์เจ็ท' },
    { name: '3M Post-it Super Sticky 3x3 นิ้ว (5 เล่ม)', price: 165, costPrice: 85, brand: '3M', sku: 'PP-3M-POSTIT-5', categorySlug: 'notebooks', tags: ['Post-it', '3M', 'สำนักงาน'], description: 'กระดาษโน้ตกาวในตัว ติดแน่น ไม่ตกหล่น ชุด 5 เล่มสีสดใส' },

    // อุปกรณ์สำนักงาน
    { name: 'MAX HD-10D เครื่องเย็บกระดาษ', price: 189, costPrice: 100, brand: 'MAX', sku: 'OF-MAX-HD10D', categorySlug: 'office-supplies', tags: ['เครื่องเย็บกระดาษ', 'MAX'], description: 'เครื่องเย็บกระดาษขนาดเล็ก เย็บได้ 20 แผ่น ใช้ลวดเบอร์ 10' },
    { name: 'PLUS Whiper MR ลิขิดแก้ไขข้อผิด', price: 65, costPrice: 30, brand: 'PLUS', sku: 'OF-PLUS-WMR', categorySlug: 'office-supplies', tags: ['ลิขิต', 'PLUS', 'แก้ไข'], description: 'เทปลบคำผิด 5mm x 6m แก้ไขได้ทันที ไม่ต้องรอแห้ง' },
    { name: 'CARL DC-210 เครื่องตัดกระดาษ', price: 790, costPrice: 450, brand: 'CARL', sku: 'OF-CARL-DC210', categorySlug: 'office-supplies', tags: ['เครื่องตัดกระดาษ', 'CARL'], description: 'เครื่องตัดกระดาษแบบรางเลื่อน ตัดได้ตรง สะดวก ปลอดภัย' },

    // อุปกรณ์วาดรูป
    { name: 'Sakura Koi Watercolors 24 สี', price: 690, salePrice: 590, costPrice: 350, brand: 'Sakura', sku: 'ART-SAK-KOI-24', categorySlug: 'art-supplies', tags: ['สีน้ำ', 'Sakura', 'วาดรูป'], isFeatured: true, description: 'ชุดสีน้ำพกพา 24 สี พร้อมพู่กันน้ำ เม็ดสีเข้มข้น ละลายง่าย' },
    { name: 'Winsor & Newton Cotman สีน้ำ 12 สี', price: 590, costPrice: 320, brand: 'Winsor & Newton', sku: 'ART-WN-COT-12', categorySlug: 'art-supplies', tags: ['สีน้ำ', 'Winsor', 'วาดรูป'], description: 'ชุดสีน้ำคุณภาพดี เม็ดสีละเอียด ผสมง่าย เหมาะสำหรับผู้เริ่มต้น' },

    // กระเป๋าและซอง
    { name: 'LIHIT LAB Smart Fit กระเป๋าดินสอ', price: 350, costPrice: 180, brand: 'LIHIT LAB', sku: 'BG-LHT-SF-NV', categorySlug: 'bags-cases', tags: ['กระเป๋าดินสอ', 'LIHIT LAB'], description: 'กระเป๋าดินสอทรงกล่อง จุของได้เยอะ มีช่องแบ่ง ผ้าโพลีเอสเตอร์ทนทาน' },
    { name: 'Kokuyo NeoCritz กระเป๋าดินสอตั้งได้', price: 490, costPrice: 250, brand: 'Kokuyo', sku: 'BG-KOK-NEOC', categorySlug: 'bags-cases', tags: ['กระเป๋าดินสอ', 'Kokuyo', 'ญี่ปุ่น'], isFeatured: true, description: 'กระเป๋าดินสอที่เปิดแล้วตั้งเป็นแก้วปากกาได้ ดีไซน์จากญี่ปุ่น' },

    // ของตกแต่ง
    { name: 'MT Masking Tape เซ็ต 5 ม้วน (Pastel)', price: 250, costPrice: 120, brand: 'MT', sku: 'DC-MT-TAPE-PS5', categorySlug: 'decorations', tags: ['วาชิเทป', 'MT', 'ตกแต่ง'], description: 'วาชิเทปสีพาสเทลสวยๆ 5 ม้วน เหมาะสำหรับตกแต่ง Planner, สมุดบันทึก' },
    { name: 'สติกเกอร์ตกแต่ง Floral เซ็ต 50 ชิ้น', price: 89, costPrice: 30, brand: 'STATIONERY SHOP', sku: 'DC-STK-FLR-50', categorySlug: 'decorations', tags: ['สติกเกอร์', 'ตกแต่ง', 'ดอกไม้'], description: 'สติกเกอร์ลายดอกไม้สีสดใส 50 ชิ้น ใช้ตกแต่งสมุด ไดอารี่ ของขวัญ' },

    // อุปกรณ์เทคโนโลยี
    { name: 'Casio FX-991EX เครื่องคิดเลขวิทยาศาสตร์', price: 890, salePrice: 790, costPrice: 500, brand: 'Casio', sku: 'TECH-CAS-FX991', categorySlug: 'tech-accessories', tags: ['เครื่องคิดเลข', 'Casio', 'วิทยาศาสตร์'], isFeatured: true, description: 'เครื่องคิดเลขวิทยาศาสตร์ 552 ฟังก์ชัน หน้าจอ LCD คมชัด' },
  ];

  for (const prod of products) {
    const slug = slugify(prod.name, { lower: true, strict: true, locale: 'th' }) + '-' + Math.random().toString(36).substring(2, 6);
    const catId = catMap[prod.categorySlug];

    const existing = await prisma.product.findFirst({ where: { sku: prod.sku } });
    if (existing) continue;

    const product = await prisma.product.create({
      data: {
        name: prod.name,
        slug,
        description: prod.description || '',
        sku: prod.sku,
        price: prod.price,
        salePrice: prod.salePrice || null,
        costPrice: prod.costPrice || null,
        categoryId: catId,
        brand: prod.brand,
        tags: JSON.stringify(prod.tags || []),
        images: JSON.stringify([`/images/products/${prod.sku.toLowerCase()}.jpg`]),
        isFeatured: prod.isFeatured || false,
        isActive: true
      }
    });

    // Create inventory
    const stock = Math.floor(Math.random() * 100) + 20;
    await prisma.inventory.create({
      data: {
        productId: product.id,
        qtyOnHand: stock,
        qtyReserved: 0,
        reorderLevel: 10
      }
    });
  }
  console.log(`📦 ${products.length} products seeded with inventory`);

  // ===== Create Promo Codes =====
  const promos = [
    { code: 'WELCOME10', discountType: 'PERCENTAGE', discountValue: 10, minOrderAmount: 200, maxUses: 1000 },
    { code: 'SAVE50', discountType: 'FIXED', discountValue: 50, minOrderAmount: 500, maxUses: 500 },
    { code: 'STATIONERY20', discountType: 'PERCENTAGE', discountValue: 20, minOrderAmount: 1000, maxUses: 100 },
  ];

  for (const promo of promos) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: {},
      create: { ...promo, isActive: true }
    });
  }
  console.log(`🎫 ${promos.length} promo codes created`);

  console.log('\n✅ Seed complete!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Admin Login:    admin@stationery.com / admin123');
  console.log('Customer Login: customer@test.com / customer123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
