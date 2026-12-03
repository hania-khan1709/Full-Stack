const http = require('http');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
const storage = require('./storage');

const PORT = process.env.PORT || 3000;
const STATIC_DIR = __dirname;

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(body);
}

function parseBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1e6) {
        const err = new Error('Request body too large.');
        err.statusCode = 413;
        reject(err);
        req.destroy();
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        const err = new Error('Invalid JSON body.');
        err.statusCode = 400;
        reject(err);
      }
    });
    req.on('error', reject);
  });
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { hash, salt };
}

function verifyPassword(password, hash, salt) {
  const derived = crypto.scryptSync(String(password), salt, 64);
  const expected = Buffer.from(hash, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

async function serveStatic(res, pathname) {
  const cleanPath = pathname === '/' ? '/index.html' : pathname;
  const resolved = path.normalize(path.join(STATIC_DIR, cleanPath));

  // Prevent directory traversal outside workspace or reading data/server files directly
  const rel = path.relative(STATIC_DIR, resolved);
  if (
    rel.startsWith('..') ||
    path.isAbsolute(rel) ||
    rel.startsWith('data') ||
    rel === 'server.js' ||
    rel === 'storage.js'
  ) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  try {
    const content = await fs.readFile(resolved);
    const ext = path.extname(resolved).toLowerCase();
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
    });
    res.end(content);
  } catch {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
  }
}

async function handleApi(req, res, urlObj) {
  const { pathname } = urlObj;
  const method = req.method;

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  // --- Products ---
  if (pathname === '/api/products' && method === 'GET') {
    const products = await storage.getProducts();
    return sendJSON(res, 200, products);
  }

  if (pathname === '/api/products' && method === 'POST') {
    const { sellerName, name, price, category, imageUrl, description } = await parseBody(req);
    if (!sellerName || !name || price === undefined || !category || !imageUrl || !description) {
      return sendJSON(res, 400, { error: 'All product fields are required.' });
    }
    const numericPrice = Number(price);
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      return sendJSON(res, 400, { error: 'Price must be a positive number.' });
    }
    const created = await storage.addProduct({
      sellerName,
      name,
      price: numericPrice,
      category,
      imageUrl,
      description,
    });
    return sendJSON(res, 201, created);
  }

  // --- Reviews ---
  if (pathname === '/api/reviews' && method === 'GET') {
    const reviews = await storage.getReviews();
    return sendJSON(res, 200, reviews);
  }

  // --- Auth: Signup & Login ---
  if (pathname === '/api/signup' && method === 'POST') {
    const { firstName, lastName, email, password } = await parseBody(req);
    if (!firstName || !lastName || !email || !password) {
      return sendJSON(res, 400, { error: 'First name, last name, email, and password are required.' });
    }
    if (String(password).length < 4) {
      return sendJSON(res, 400, { error: 'Password must be at least 4 characters long.' });
    }
    const { hash, salt } = hashPassword(password);
    const user = await storage.addUser({
      firstName,
      lastName,
      email,
      passwordHash: hash,
      passwordSalt: salt,
    });
    return sendJSON(res, 201, { message: 'Account created successfully.', user });
  }

  if (pathname === '/api/login' && method === 'POST') {
    const { email, password } = await parseBody(req);
    if (!email || !password) {
      return sendJSON(res, 400, { error: 'Email and password are required.' });
    }
    const user = await storage.findUserByEmail(email);
    if (!user || !verifyPassword(password, user.passwordHash, user.passwordSalt)) {
      return sendJSON(res, 401, { error: 'Invalid email or password.' });
    }
    return sendJSON(res, 200, {
      message: 'Login successful.',
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
      },
    });
  }

  // --- Cart ---
  if (pathname === '/api/cart' && method === 'GET') {
    const cart = await storage.getCart();
    return sendJSON(res, 200, cart);
  }

  if (pathname === '/api/cart' && method === 'POST') {
    const { productId, quantity } = await parseBody(req);
    if (!productId) {
      return sendJSON(res, 400, { error: 'productId is required.' });
    }
    const cart = await storage.addToCart(productId, quantity ?? 1);
    return sendJSON(res, 201, cart);
  }

  if (pathname === '/api/cart' && method === 'DELETE') {
    const cart = await storage.clearCart();
    return sendJSON(res, 200, cart);
  }

  const cartItemMatch = pathname.match(/^\/api\/cart\/([^/]+)$/);
  if (cartItemMatch) {
    const productId = decodeURIComponent(cartItemMatch[1]);
    if (method === 'PATCH') {
      const { quantity } = await parseBody(req);
      const cart = await storage.updateCartItem(productId, quantity);
      return sendJSON(res, 200, cart);
    }
    if (method === 'DELETE') {
      const cart = await storage.removeCartItem(productId);
      return sendJSON(res, 200, cart);
    }
  }

  // --- Orders ---
  if (pathname === '/api/orders' && method === 'GET') {
    const orders = await storage.getOrders();
    return sendJSON(res, 200, orders);
  }

  if (pathname === '/api/orders' && method === 'POST') {
    const { fullName, shippingAddress, cardNumber } = await parseBody(req);
    if (!fullName || !shippingAddress || !cardNumber) {
      return sendJSON(res, 400, { error: 'Full name, shipping address, and card number are required.' });
    }
    const digits = String(cardNumber).replace(/\D/g, '');
    const order = await storage.createOrder({
      fullName,
      shippingAddress,
      cardLast4: digits.slice(-4) || '0000',
    });
    return sendJSON(res, 201, { message: 'Order placed successfully!', order });
  }

  return sendJSON(res, 404, { error: `Route ${method} ${pathname} not found.` });
}

const server = http.createServer(async (req, res) => {
  try {
    const urlObj = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (urlObj.pathname.startsWith('/api/')) {
      await handleApi(req, res, urlObj);
    } else {
      await serveStatic(res, urlObj.pathname);
    }
  } catch (err) {
    const status = err.statusCode || 500;
    console.error(`[Server Error] ${req.method} ${req.url}:`, err.message);
    sendJSON(res, status, { error: err.message || 'Internal Server Error' });
  }
});

storage
  .initStorage()
  .then(() => {
    server.listen(PORT, () => {
      console.log(`CartHub Node.js HTTP server running at http://localhost:${PORT}`);
      console.log(`Persistent JSON storage: ${storage.DB_FILE}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize storage:', err);
    process.exit(1);
  });
