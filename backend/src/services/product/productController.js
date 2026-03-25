const prisma = require('../../lib/prisma');
const slugify = require('slugify');

// GET /products — List products with pagination & filters
async function listProducts(req, res) {
  try {
    const { page = 1, limit = 12, category, brand, minPrice, maxPrice, search, sort, featured } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const take = parseInt(limit);

    const where = { isActive: true };
    if (category) where.category = { slug: category };
    if (brand) where.brand = brand;
    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.gte = parseFloat(minPrice);
      if (maxPrice) where.price.lte = parseFloat(maxPrice);
    }
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { description: { contains: search } },
        { brand: { contains: search } },
      ];
    }
    if (featured === 'true') where.isFeatured = true;

    let orderBy = { createdAt: 'desc' };
    if (sort === 'price_asc') orderBy = { price: 'asc' };
    if (sort === 'price_desc') orderBy = { price: 'desc' };
    if (sort === 'name') orderBy = { name: 'asc' };
    if (sort === 'newest') orderBy = { createdAt: 'desc' };

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where, skip, take, orderBy,
        include: { category: { select: { id: true, name: true, slug: true } }, inventory: { select: { qtyOnHand: true, qtyReserved: true } } }
      }),
      prisma.product.count({ where })
    ]);

    // Parse JSON fields
    const parsed = products.map(p => ({
      ...p,
      images: p.images ? JSON.parse(p.images) : [],
      tags: p.tags ? JSON.parse(p.tags) : [],
      attributes: p.attributes ? JSON.parse(p.attributes) : {},
      available: p.inventory ? p.inventory.qtyOnHand - p.inventory.qtyReserved : 0
    }));

    res.json({
      products: parsed,
      pagination: { page: parseInt(page), limit: take, total, totalPages: Math.ceil(total / take) }
    });
  } catch (err) {
    console.error('ListProducts error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /products/:slug — Product detail
async function getProduct(req, res) {
  try {
    const product = await prisma.product.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        inventory: { select: { qtyOnHand: true, qtyReserved: true } }
      }
    });
    if (!product || !product.isActive) return res.status(404).json({ error: 'Product not found' });

    res.json({
      ...product,
      images: product.images ? JSON.parse(product.images) : [],
      tags: product.tags ? JSON.parse(product.tags) : [],
      attributes: product.attributes ? JSON.parse(product.attributes) : {},
      available: product.inventory ? product.inventory.qtyOnHand - product.inventory.qtyReserved : 0
    });
  } catch (err) {
    console.error('GetProduct error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /products — Create product (Admin)
async function createProduct(req, res) {
  try {
    const { name, description, sku, price, salePrice, costPrice, categoryId, brand, tags, images, attributes, isFeatured } = req.body;
    if (!name || !price) return res.status(400).json({ error: 'Name and price are required' });

    const slug = slugify(name, { lower: true, strict: true }) + '-' + Date.now().toString(36);

    const product = await prisma.product.create({
      data: {
        name, slug, description, sku,
        price: parseFloat(price),
        salePrice: salePrice ? parseFloat(salePrice) : null,
        costPrice: costPrice ? parseFloat(costPrice) : null,
        categoryId, brand, isFeatured: isFeatured || false,
        tags: tags ? JSON.stringify(tags) : null,
        images: images ? JSON.stringify(images) : null,
        attributes: attributes ? JSON.stringify(attributes) : null
      },
      include: { category: true }
    });

    // Create inventory record
    await prisma.inventory.create({
      data: { productId: product.id, qtyOnHand: 0, qtyReserved: 0 }
    });

    res.status(201).json(product);
  } catch (err) {
    console.error('CreateProduct error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// PUT /products/:id — Update product (Admin)
async function updateProduct(req, res) {
  try {
    const { name, description, sku, price, salePrice, costPrice, categoryId, brand, tags, images, attributes, isActive, isFeatured } = req.body;
    const data = {};
    if (name !== undefined) {
      data.name = name;
      data.slug = slugify(name, { lower: true, strict: true }) + '-' + Date.now().toString(36);
    }
    if (description !== undefined) data.description = description;
    if (sku !== undefined) data.sku = sku;
    if (price !== undefined) data.price = parseFloat(price);
    if (salePrice !== undefined) data.salePrice = salePrice ? parseFloat(salePrice) : null;
    if (costPrice !== undefined) data.costPrice = costPrice ? parseFloat(costPrice) : null;
    if (categoryId !== undefined) data.categoryId = categoryId;
    if (brand !== undefined) data.brand = brand;
    if (isActive !== undefined) data.isActive = isActive;
    if (isFeatured !== undefined) data.isFeatured = isFeatured;
    if (tags !== undefined) data.tags = JSON.stringify(tags);
    if (images !== undefined) data.images = JSON.stringify(images);
    if (attributes !== undefined) data.attributes = JSON.stringify(attributes);

    const product = await prisma.product.update({
      where: { id: req.params.id },
      data,
      include: { category: true }
    });
    res.json(product);
  } catch (err) {
    console.error('UpdateProduct error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// DELETE /products/:id — Soft delete (Admin)
async function deleteProduct(req, res) {
  try {
    await prisma.product.update({
      where: { id: req.params.id },
      data: { isActive: false }
    });
    res.json({ message: 'Product deleted' });
  } catch (err) {
    console.error('DeleteProduct error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// GET /categories
async function listCategories(req, res) {
  try {
    const categories = await prisma.category.findMany({
      include: { _count: { select: { products: true } } },
      orderBy: { name: 'asc' }
    });
    res.json(categories);
  } catch (err) {
    console.error('ListCategories error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

// POST /categories (Admin)
async function createCategory(req, res) {
  try {
    const { name, description, imageUrl, parentId } = req.body;
    if (!name) return res.status(400).json({ error: 'Name is required' });

    const slug = slugify(name, { lower: true, strict: true });
    const category = await prisma.category.create({
      data: { name, slug, description, imageUrl, parentId }
    });
    res.status(201).json(category);
  } catch (err) {
    console.error('CreateCategory error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { listProducts, getProduct, createProduct, updateProduct, deleteProduct, listCategories, createCategory };
