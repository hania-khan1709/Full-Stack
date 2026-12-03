const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

const INITIAL_DATA = {
  users: [],
  products: [
    {
      id: 'prod-1',
      name: 'Studio Wireless Headphones',
      description: 'Premium over-ear wireless headphones with deep bass and 30-hour battery life.',
      price: 149.0,
      category: 'Tech',
      imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      sellerName: 'Hania',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-2',
      name: 'Minimalist Smart Watch',
      description: 'Sleek everyday smartwatch with fitness tracking and crisp OLED display.',
      price: 199.0,
      category: 'Wearables',
      imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      sellerName: 'Anna',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-3',
      name: 'Crimson Speed Sneakers',
      description: 'Lightweight breathable running sneakers built for comfort and style.',
      price: 89.0,
      category: 'Footwear',
      imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      sellerName: 'Adina',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'prod-4',
      name: 'Leather Messenger Bag',
      description: 'Handcrafted genuine leather messenger bag with padded laptop compartment.',
      price: 120.0,
      category: 'Accessories',
      imageUrl: 'https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=600&q=80',
      sellerName: 'Raffay',
      createdAt: new Date().toISOString(),
    },
  ],
  cart: [],
  orders: [],
  reviews: [
    {
      id: 'rev-1',
      authorName: 'Hamza',
      rating: 5,
      comment: 'The quality of the headphones exceeds expectations. Prompt shipping and neat packaging.',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rev-2',
      authorName: 'Hania',
      rating: 5,
      comment: "Super easy checkout experience. Adina's listed sneakers arrived in two days!",
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rev-3',
      authorName: 'Raffay',
      rating: 4.5,
      comment: 'Clean layout and great selection of quality accessories. Loved buying here.',
      createdAt: new Date().toISOString(),
    },
  ],
};

// Serialized write queue so concurrent mutations never corrupt db.json
let writeQueue = Promise.resolve();

async function initStorage() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    await fs.access(DB_FILE);
  } catch {
    await fs.writeFile(DB_FILE, JSON.stringify(INITIAL_DATA, null, 2), 'utf8');
  }
}

async function readDB() {
  await initStorage();
  const raw = await fs.readFile(DB_FILE, 'utf8');
  const parsed = JSON.parse(raw);
  return {
    users: Array.isArray(parsed.users) ? parsed.users : [],
    products: Array.isArray(parsed.products) ? parsed.products : [],
    cart: Array.isArray(parsed.cart) ? parsed.cart : [],
    orders: Array.isArray(parsed.orders) ? parsed.orders : [],
    reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
  };
}

function writeDB(data) {
  const payload = JSON.stringify(data, null, 2);
  const run = writeQueue.then(async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, payload, 'utf8');
  });
  writeQueue = run.catch(() => {});
  return run;
}

// Run a read-modify-write transaction sequentially via the write queue
function withTransaction(mutator) {
  const run = writeQueue.then(async () => {
    const db = await readDB();
    const result = await mutator(db);
    await fs.writeFile(DB_FILE, JSON.stringify(db, null, 2), 'utf8');
    return result;
  });
  writeQueue = run.catch(() => {});
  return run;
}

// --- Products ---
async function getProducts() {
  const db = await readDB();
  return db.products;
}

async function addProduct({ sellerName, name, price, category, imageUrl, description }) {
  return withTransaction((db) => {
    const product = {
      id: `prod-${crypto.randomUUID().slice(0, 8)}`,
      sellerName: String(sellerName).trim(),
      name: String(name).trim(),
      price: Number(price),
      category: String(category).trim(),
      imageUrl: String(imageUrl).trim(),
      description: String(description).trim(),
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    return product;
  });
}

// --- Reviews ---
async function getReviews() {
  const db = await readDB();
  return db.reviews;
}

// --- Users ---
async function findUserByEmail(email) {
  const db = await readDB();
  const normalized = String(email).trim().toLowerCase();
  return db.users.find((u) => u.email === normalized) || null;
}

async function addUser({ firstName, lastName, email, passwordHash, passwordSalt }) {
  return withTransaction((db) => {
    const normalizedEmail = String(email).trim().toLowerCase();
    if (db.users.some((u) => u.email === normalizedEmail)) {
      const err = new Error('An account with this email already exists.');
      err.statusCode = 409;
      throw err;
    }
    const user = {
      id: `user-${crypto.randomUUID().slice(0, 8)}`,
      firstName: String(firstName).trim(),
      lastName: String(lastName).trim(),
      email: normalizedEmail,
      passwordHash,
      passwordSalt,
      createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      createdAt: user.createdAt,
    };
  });
}

// --- Cart ---
function buildCartResponse(db) {
  const items = [];
  let subtotal = 0;
  let itemCount = 0;

  for (const entry of db.cart) {
    const product = db.products.find((p) => p.id === entry.productId);
    if (!product) continue;
    const lineTotal = Number((product.price * entry.quantity).toFixed(2));
    subtotal += lineTotal;
    itemCount += entry.quantity;
    items.push({
      productId: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
      category: product.category,
      sellerName: product.sellerName,
      quantity: entry.quantity,
      lineTotal,
    });
  }

  return {
    items,
    subtotal: Number(subtotal.toFixed(2)),
    itemCount,
  };
}

async function getCart() {
  const db = await readDB();
  return buildCartResponse(db);
}

async function addToCart(productId, quantity = 1) {
  return withTransaction((db) => {
    const product = db.products.find((p) => p.id === productId);
    if (!product) {
      const err = new Error('Product not found.');
      err.statusCode = 404;
      throw err;
    }
    const qty = Math.max(1, parseInt(quantity, 10) || 1);
    const existing = db.cart.find((item) => item.productId === productId);
    if (existing) {
      existing.quantity += qty;
    } else {
      db.cart.push({ productId, quantity: qty });
    }
    return buildCartResponse(db);
  });
}

async function updateCartItem(productId, quantity) {
  return withTransaction((db) => {
    const idx = db.cart.findIndex((item) => item.productId === productId);
    if (idx === -1) {
      const err = new Error('Cart item not found.');
      err.statusCode = 404;
      throw err;
    }
    const qty = parseInt(quantity, 10);
    if (!Number.isFinite(qty) || qty <= 0) {
      db.cart.splice(idx, 1);
    } else {
      db.cart[idx].quantity = qty;
    }
    return buildCartResponse(db);
  });
}

async function removeCartItem(productId) {
  return withTransaction((db) => {
    db.cart = db.cart.filter((item) => item.productId !== productId);
    return buildCartResponse(db);
  });
}

async function clearCart() {
  return withTransaction((db) => {
    db.cart = [];
    return buildCartResponse(db);
  });
}

// --- Orders ---
async function createOrder({ fullName, shippingAddress, cardLast4 }) {
  return withTransaction((db) => {
    const cartSummary = buildCartResponse(db);
    if (cartSummary.items.length === 0) {
      const err = new Error('Your cart is empty.');
      err.statusCode = 400;
      throw err;
    }
    const order = {
      id: `ord-${crypto.randomUUID().slice(0, 8)}`,
      fullName: String(fullName).trim(),
      shippingAddress: String(shippingAddress).trim(),
      cardLast4: String(cardLast4 || '').slice(-4),
      items: cartSummary.items.map((item) => ({
        productId: item.productId,
        name: item.name,
        unitPrice: item.price,
        quantity: item.quantity,
        lineTotal: item.lineTotal,
      })),
      subtotal: cartSummary.subtotal,
      status: 'PAID',
      createdAt: new Date().toISOString(),
    };
    db.orders.unshift(order);
    db.cart = [];
    return order;
  });
}

async function getOrders() {
  const db = await readDB();
  return db.orders;
}

module.exports = {
  DB_FILE,
  initStorage,
  readDB,
  writeDB,
  getProducts,
  addProduct,
  getReviews,
  findUserByEmail,
  addUser,
  getCart,
  addToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
  createOrder,
  getOrders,
};
