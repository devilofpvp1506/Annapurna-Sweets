import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";
import multer from "multer";
import fs from "fs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("annapurna.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    category TEXT NOT NULL,
    weight_options TEXT NOT NULL, -- JSON string
    stock INTEGER DEFAULT 0,
    image_url TEXT,
    rating REAL DEFAULT 4.5,
    ingredients TEXT
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    address TEXT NOT NULL,
    total REAL NOT NULL,
    status TEXT DEFAULT 'Order Placed',
    items TEXT NOT NULL, -- JSON string
    location TEXT, -- Lat,Lng
    payment_method TEXT NOT NULL, -- 'UPI' or 'COD'
    payment_screenshot TEXT,
    payment_status TEXT DEFAULT 'Pending', -- 'Pending', 'Verified', 'Rejected'
    stock_decremented INTEGER DEFAULT 0,
    delivery_partner_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (delivery_partner_id) REFERENCES delivery_partners(id)
  );

  CREATE TABLE IF NOT EXISTS delivery_partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    vehicle_type TEXT,
    status TEXT DEFAULT 'Active', -- 'Active', 'Inactive'
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admin_settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS branches (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    address TEXT NOT NULL,
    phone TEXT NOT NULL,
    hours TEXT NOT NULL,
    lat REAL,
    lng REAL
  );
`);

// Set default admin password if not exists
const adminExists = db.prepare("SELECT * FROM admin_settings WHERE key = 'password'").get();
if (!adminExists) {
  db.prepare("INSERT INTO admin_settings (key, value) VALUES ('password', 'admin123')").run();
}

// Seed initial data if empty
const productCount = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
if (productCount.count === 0) {
  const insertProduct = db.prepare(`
    INSERT INTO products (name, description, price, category, weight_options, stock, image_url, ingredients)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  insertProduct.run("Kaju Katli", "Premium cashew fudge made with the finest cashews.", 800, "Kaju Sweets", JSON.stringify(["250g", "500g", "1kg"]), 100, "https://picsum.photos/seed/kajukatli/400/400", "Cashews, Sugar, Cardamom");
  insertProduct.run("Gulab Jamun", "Soft, melt-in-the-mouth dumplings in saffron syrup.", 400, "Milk Sweets", JSON.stringify(["250g", "500g", "1kg"]), 50, "https://picsum.photos/seed/gulabjamun/400/400", "Milk Solids, Flour, Sugar, Saffron");
  insertProduct.run("Motichoor Laddu", "Traditional tiny pearl-sized gram flour balls fried in ghee.", 500, "Festival Specials", JSON.stringify(["250g", "500g", "1kg"]), 80, "https://picsum.photos/seed/laddu/400/400", "Gram Flour, Ghee, Sugar, Melon Seeds");
  insertProduct.run("Royal Gift Box", "Assorted premium sweets for special occasions.", 1500, "Festival Specials", JSON.stringify(["1kg"]), 30, "https://picsum.photos/seed/giftbox/400/400", "Assorted Sweets");
}

const branchCount = db.prepare("SELECT COUNT(*) as count FROM branches").get() as { count: number };
if (branchCount.count === 0) {
  const insertBranch = db.prepare("INSERT INTO branches (name, address, phone, hours, lat, lng) VALUES (?, ?, ?, ?, ?, ?)");
  insertBranch.run("Main Branch", "123 Royal Palace Road, Jaipur, Rajasthan", "+91 141 2345678", "9:00 AM - 10:00 PM", 26.9124, 75.7873);
  insertBranch.run("City Center", "Shop 45, Heritage Mall, Jaipur", "+91 141 8765432", "10:00 AM - 11:00 PM", 26.9220, 75.7788);
  insertBranch.run("Airport Road", "G-12, Sky Plaza, Jaipur", "+91 141 1122334", "8:00 AM - 9:00 PM", 26.8289, 75.8056);
}

const app = express();
app.use(express.json());

// Setup Multer for image uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});
const upload = multer({ storage });

app.use("/uploads", express.static(uploadDir));

const decrementStock = (orderId: number | string) => {
  const order = db.prepare("SELECT * FROM orders WHERE id = ?").get(orderId) as any;
  if (!order || order.stock_decremented) return;

  const items = JSON.parse(order.items);
  const updateStock = db.prepare("UPDATE products SET stock = MAX(0, stock - ?) WHERE id = ?");
  
  items.forEach((item: any) => {
    updateStock.run(item.quantity, item.id);
  });

  db.prepare("UPDATE orders SET stock_decremented = 1 WHERE id = ?").run(orderId);
};

const autoAssignPartner = (orderId: number | string) => {
  // Check if already assigned
  const existing = db.prepare("SELECT delivery_partner_id, status FROM orders WHERE id = ?").get(orderId) as any;
  if (existing?.delivery_partner_id) return existing.delivery_partner_id;

  // Find an active partner with the least number of active orders
  const partner = db.prepare(`
    SELECT dp.id, COUNT(o.id) as active_orders
    FROM delivery_partners dp
    LEFT JOIN orders o ON dp.id = o.delivery_partner_id AND o.status IN ('Preparing', 'Shipped', 'Out for Delivery')
    WHERE dp.status = 'Active'
    GROUP BY dp.id
    ORDER BY active_orders ASC
    LIMIT 1
  `).get() as any;

  if (partner) {
    db.prepare("UPDATE orders SET delivery_partner_id = ? WHERE id = ?").run(partner.id, orderId);
    
    // Automatically move to 'Preparing' if it was just placed or verified
    if (existing.status === 'Order Placed' || existing.status === 'Payment Verified') {
      db.prepare("UPDATE orders SET status = 'Preparing' WHERE id = ?").run(orderId);
    }
    
    return partner.id;
  }
  return null;
};

// API Routes
app.get("/api/products", (req, res) => {
  const products = db.prepare("SELECT * FROM products").all();
  res.json(products.map((p: any) => ({ ...p, weight_options: JSON.parse(p.weight_options) })));
});

app.post("/api/products", upload.single("image"), (req: any, res) => {
  const { name, description, price, category, weight_options, stock, ingredients } = req.body;
  const image_url = req.file ? `/uploads/${req.file.filename}` : null;
  
  const info = db.prepare(`
    INSERT INTO products (name, description, price, category, weight_options, stock, image_url, ingredients)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(name, description, price, category, weight_options, stock, image_url, ingredients);
  
  res.json({ id: info.lastInsertRowid });
});

app.put("/api/products/:id", upload.single("image"), (req: any, res) => {
  const { id } = req.params;
  const { name, description, price, category, weight_options, stock, ingredients } = req.body;
  
  let query = "UPDATE products SET name=?, description=?, price=?, category=?, weight_options=?, stock=?, ingredients=?";
  const params = [name, description, price, category, weight_options, stock, ingredients];
  
  if (req.file) {
    query += ", image_url=?";
    params.push(`/uploads/${req.file.filename}`);
  }
  
  query += " WHERE id=?";
  params.push(id);
  
  db.prepare(query).run(...params);
  res.json({ success: true });
});

app.delete("/api/products/:id", (req, res) => {
  db.prepare("DELETE FROM products WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

app.get("/api/orders", (req, res) => {
  const orders = db.prepare("SELECT * FROM orders ORDER BY created_at DESC").all();
  res.json(orders.map((o: any) => ({ ...o, items: JSON.parse(o.items) })));
});

app.post("/api/orders", upload.single("screenshot"), (req: any, res) => {
  const { customer_name, email, phone, address, total, items, location, payment_method } = req.body;
  const payment_screenshot = req.file ? `/uploads/${req.file.filename}` : null;
  
  const info = db.prepare(`
    INSERT INTO orders (customer_name, email, phone, address, total, items, location, payment_method, payment_screenshot)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(customer_name, email, phone, address, total, items, location, payment_method, payment_screenshot);
  
  if (payment_method === 'COD') {
    decrementStock(info.lastInsertRowid);
  }
  
  res.json({ id: info.lastInsertRowid });
});

app.patch("/api/orders/:id/status", (req, res) => {
  const { status } = req.body;
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, req.params.id);
  
  if (status === 'Preparing') {
    autoAssignPartner(req.params.id);
  }
  
  res.json({ success: true });
});

app.patch("/api/orders/:id/payment-status", (req, res) => {
  const { payment_status } = req.body;
  const status = payment_status === 'Verified' ? 'Payment Verified' : 'Order Placed';
  db.prepare("UPDATE orders SET payment_status = ?, status = ? WHERE id = ?").run(payment_status, status, req.params.id);
  
  if (payment_status === 'Verified') {
    decrementStock(req.params.id);
    autoAssignPartner(req.params.id);
  }
  
  res.json({ success: true });
});

app.post("/api/admin/login", (req, res) => {
  const { username, password } = req.body;
  const adminPass = db.prepare("SELECT value FROM admin_settings WHERE key = 'password'").get() as any;
  if (username === 'admin' && password === adminPass.value) {
    res.json({ success: true, token: 'fake-jwt-token' });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.post("/api/admin/change-password", (req, res) => {
  const { newPassword } = req.body;
  db.prepare("UPDATE admin_settings SET value = ? WHERE key = 'password'").run(newPassword);
  res.json({ success: true });
});

app.get("/api/check-first-order/:phone", (req, res) => {
  const { phone } = req.params;
  const order = db.prepare("SELECT id FROM orders WHERE phone = ? LIMIT 1").get(phone);
  res.json({ isFirstOrder: !order });
});

app.get("/api/branches", (req, res) => {
  const branches = db.prepare("SELECT * FROM branches").all();
  res.json(branches);
});

// Delivery Partner Routes
app.post("/api/partner/login", (req, res) => {
  const { phone, password } = req.body;
  const partner = db.prepare("SELECT * FROM delivery_partners WHERE phone = ? AND password = ?").get(phone, password) as any;
  if (partner) {
    res.json({ success: true, partner: { id: partner.id, name: partner.name, phone: partner.phone } });
  } else {
    res.status(401).json({ success: false, message: 'Invalid credentials' });
  }
});

app.get("/api/partner/orders/:partnerId", (req, res) => {
  const { partnerId } = req.params;
  const orders = db.prepare("SELECT * FROM orders WHERE delivery_partner_id = ? ORDER BY created_at DESC").all(partnerId);
  res.json(orders.map((o: any) => ({ ...o, items: JSON.parse(o.items) })));
});

app.patch("/api/partner/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  res.json({ success: true });
});

app.get("/api/admin/delivery-partners", (req, res) => {
  const partners = db.prepare("SELECT id, name, phone, vehicle_type, status FROM delivery_partners").all();
  res.json(partners);
});

app.post("/api/admin/delivery-partners", (req, res) => {
  const { name, phone, password, vehicle_type } = req.body;
  try {
    const info = db.prepare("INSERT INTO delivery_partners (name, phone, password, vehicle_type) VALUES (?, ?, ?, ?)").run(name, phone, password, vehicle_type);
    res.json({ id: info.lastInsertRowid });
  } catch (error: any) {
    res.status(400).json({ success: false, message: error.message });
  }
});

app.patch("/api/admin/delivery-partners/:id", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  db.prepare("UPDATE delivery_partners SET status = ? WHERE id = ?").run(status, id);
  res.json({ success: true });
});

app.patch("/api/admin/assign-order", (req, res) => {
  const { orderId, partnerId } = req.body;
  db.prepare("UPDATE orders SET delivery_partner_id = ?, status = 'Preparing' WHERE id = ?").run(partnerId, orderId);
  res.json({ success: true });
});

app.get("/api/stats", (req, res) => {
  const totalProducts = db.prepare("SELECT COUNT(*) as count FROM products").get() as any;
  const totalOrders = db.prepare("SELECT COUNT(*) as count FROM orders").get() as any;
  const totalRevenue = db.prepare("SELECT SUM(total) as sum FROM orders").get() as any;
  
  // Sales over time (last 7 days)
  const salesData = db.prepare(`
    SELECT date(created_at) as date, SUM(total) as revenue 
    FROM orders 
    GROUP BY date(created_at) 
    ORDER BY date ASC 
    LIMIT 7
  `).all();

  res.json({
    totalProducts: totalProducts.count,
    totalOrders: totalOrders.count,
    totalRevenue: totalRevenue.sum || 0,
    salesData
  });
});

// Vite middleware for development
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  const PORT = 3000;
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
