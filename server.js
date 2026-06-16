/* ============================================================
   BidHub — Node.js / Express backend
   - No external APIs, no database server: data is persisted to
     a local JSON file (data/db.json).
   - Serves the static frontend from /public.
   - Provides a REST API under /api for auth, listings & bids.
   ============================================================ */

const express = require("express");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const multer = require("multer");
const cookieParser = require("cookie-parser");

const app = express();
const PORT = process.env.PORT || 3000;

const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, "data");
const DB_FILE = path.join(DATA_DIR, "db.json");
const PUBLIC_DIR = path.join(ROOT_DIR, "public");
const UPLOADS_DIR = path.join(PUBLIC_DIR, "uploads");
const SEED_IMAGES_DIR = "/images/seed";

const SESSION_COOKIE = "bidhub_session";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

const CATEGORIES = [
  "Electronics", "Watches", "Collectibles", "Fashion",
  "Art", "Gaming", "Sneakers", "Home & Garden", "Vehicles", "Other"
];

for (const dir of [DATA_DIR, UPLOADS_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

/* ============================================================
   Small helpers
   ============================================================ */

function uid(prefix = "id") {
  return `${prefix}_${Date.now().toString(36)}_${crypto.randomBytes(4).toString("hex")}`;
}

function hashPassword(password, salt = crypto.randomBytes(16).toString("hex")) {
  const hash = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  return { salt, hash };
}

function verifyPassword(password, salt, hash) {
  const check = crypto.pbkdf2Sync(password, salt, 100000, 64, "sha512").toString("hex");
  const a = Buffer.from(check, "hex");
  const b = Buffer.from(hash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function timeRemainingMs(endTime) {
  return new Date(endTime).getTime() - Date.now();
}

function publicUser(user) {
  if (!user) return null;
  const { salt, hash, ...rest } = user;
  return rest;
}

/* ============================================================
   Database (JSON file on disk)
   ============================================================ */

function saveDB() {
  fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2));
}

function buildSeedDB() {
  const now = Date.now();
  const hrs = (h) => new Date(now + h * 3600000).toISOString();

  const demoCreds = hashPassword("demo1234");
  const demoUser = {
    id: uid("user"),
    name: "BidHub Demo",
    email: "demo@bidhub.io",
    salt: demoCreds.salt,
    hash: demoCreds.hash,
    joined: new Date(now - 60 * 24 * 3600000).toISOString(),
  };

  const seedItems = [
    {
      title: "Vintage Omega Seamaster Automatic Watch",
      category: "Watches",
      description: "Classic 1970s Omega Seamaster in excellent condition. Recently serviced, original strap included. A timeless piece for any collector.\n\nIncludes original box and a service receipt from 2024.",
      startingPrice: 450,
      bidIncrement: 25,
      images: [`${SEED_IMAGES_DIR}/watch.svg`],
      endHours: 18,
      bids: [
        { userName: "watchfan22", amount: 520, hoursAgo: 2 },
        { userName: "collector_jane", amount: 495, hoursAgo: 5 },
      ],
    },
    {
      title: "PlayStation 5 Console — Slim, Sealed",
      category: "Gaming",
      description: "Brand new, factory sealed PS5 Slim console. 1TB storage, latest revision. Ships next business day with tracking.",
      startingPrice: 380,
      bidIncrement: 10,
      images: [`${SEED_IMAGES_DIR}/console.svg`],
      endHours: 5,
      bids: [
        { userName: "gamerguy91", amount: 410, hoursAgo: 1 },
      ],
    },
    {
      title: "Original 1985 Nike Air Jordan 1 (Size 10)",
      category: "Sneakers",
      description: "Rare original pair from 1985, deadstock condition with original box. Some box wear but shoes are pristine. Authenticated by a third-party service, certificate included.",
      startingPrice: 2200,
      bidIncrement: 100,
      images: [`${SEED_IMAGES_DIR}/sneaker.svg`],
      endHours: 36,
      bids: [
        { userName: "sneakerhead_88", amount: 2600, hoursAgo: 10 },
        { userName: "kicks_collector", amount: 2400, hoursAgo: 20 },
        { userName: "retroJ", amount: 2300, hoursAgo: 30 },
      ],
    },
    {
      title: "Hand-Painted Abstract Canvas, 'Midnight Bloom'",
      category: "Art",
      description: "Original acrylic on canvas, 36x48 inches. Signed by the artist. A bold, textured piece perfect as a statement wall art for a living room or studio.",
      startingPrice: 150,
      bidIncrement: 10,
      images: [`${SEED_IMAGES_DIR}/painting.svg`],
      endHours: 72,
      bids: [],
    },
    {
      title: "MacBook Pro 14\" M3 Pro — Like New",
      category: "Electronics",
      description: "Used for 3 months, in pristine condition with AppleCare+ until 2027. 18GB RAM, 512GB SSD, Space Black finish. Includes original charger and box.",
      startingPrice: 1400,
      bidIncrement: 50,
      images: [`${SEED_IMAGES_DIR}/laptop.svg`],
      endHours: 2,
      bids: [
        { userName: "techsavvy", amount: 1550, hoursAgo: 0.5 },
        { userName: "appleuser01", amount: 1480, hoursAgo: 1.2 },
      ],
    },
    {
      title: "Rare 1952 Topps Mickey Mantle Reprint Card",
      category: "Collectibles",
      description: "High-quality officially licensed reprint of the legendary 1952 Topps Mickey Mantle card. Mint condition, stored in a protective case since purchase.",
      startingPrice: 60,
      bidIncrement: 5,
      images: [`${SEED_IMAGES_DIR}/card.svg`],
      endHours: 48,
      bids: [
        { userName: "cardking", amount: 75, hoursAgo: 14 },
      ],
    },
    {
      title: "Leather Jacket — Genuine Cowhide, Size M",
      category: "Fashion",
      description: "Premium genuine leather biker jacket, barely worn. Soft interior lining, asymmetric zip front, multiple pockets. A wardrobe staple that only gets better with age.",
      startingPrice: 70,
      bidIncrement: 5,
      images: [`${SEED_IMAGES_DIR}/jacket.svg`],
      endHours: 24,
      bids: [],
    },
    {
      title: "Mountain Bike — Full Suspension, 29\"",
      category: "Vehicles",
      description: "Aluminum frame full-suspension mountain bike, 29-inch wheels, hydraulic disc brakes, 12-speed drivetrain. Great condition, recently tuned up at a local shop.",
      startingPrice: 220,
      bidIncrement: 15,
      images: [`${SEED_IMAGES_DIR}/bike.svg`],
      endHours: 60,
      bids: [
        { userName: "trailrider", amount: 250, hoursAgo: 8 },
      ],
    },
  ];

  const listings = [];
  for (const item of seedItems) {
    const bids = item.bids
      .map((b) => ({
        id: uid("bid"),
        userId: uid("seeduser"),
        userName: b.userName,
        amount: b.amount,
        time: new Date(now - b.hoursAgo * 3600000).toISOString(),
      }))
      .sort((a, b) => new Date(b.time) - new Date(a.time));

    const currentBid = bids.length ? bids[0].amount : item.startingPrice;

    listings.unshift({
      id: uid("lst"),
      title: item.title,
      description: item.description,
      category: item.category,
      images: item.images,
      startingPrice: item.startingPrice,
      currentBid,
      bidIncrement: item.bidIncrement,
      sellerId: demoUser.id,
      sellerName: demoUser.name,
      createdAt: new Date(now - 24 * 3600000).toISOString(),
      endTime: hrs(item.endHours),
      bids,
    });
  }

  return { users: [demoUser], listings, sessions: {} };
}

function loadDB() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
      raw.users = raw.users || [];
      raw.listings = raw.listings || [];
      raw.sessions = raw.sessions || {};
      return raw;
    } catch (e) {
      console.error("Failed to read db.json, rebuilding seed data:", e.message);
    }
  }
  const fresh = buildSeedDB();
  fs.writeFileSync(DB_FILE, JSON.stringify(fresh, null, 2));
  return fresh;
}

let db = loadDB();

/* ============================================================
   Data access
   ============================================================ */

function findUserByEmail(email) {
  return db.users.find((u) => u.email.toLowerCase() === email.toLowerCase());
}

function findUserById(id) {
  return db.users.find((u) => u.id === id);
}

function findListingById(id) {
  return db.listings.find((l) => l.id === id);
}

/* ============================================================
   Express setup
   ============================================================ */

app.use(express.json());
app.use(cookieParser());

// Static frontend + uploaded/seed images
app.use(express.static(PUBLIC_DIR));

// File uploads for listing images
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${uid("img")}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024, files: 6 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Only image files are allowed."));
    }
    cb(null, true);
  },
});

/* ---------------- Auth middleware ---------------- */

function getCurrentUser(req) {
  const token = req.cookies[SESSION_COOKIE];
  if (!token) return null;
  const session = db.sessions[token];
  if (!session) return null;
  if (session.expires < Date.now()) {
    delete db.sessions[token];
    saveDB();
    return null;
  }
  return findUserById(session.userId) || null;
}

function requireAuth(req, res, next) {
  const user = getCurrentUser(req);
  if (!user) {
    return res.status(401).json({ error: "You must be signed in to do that." });
  }
  req.user = user;
  next();
}

function createSession(res, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  db.sessions[token] = { userId, expires: Date.now() + SESSION_MAX_AGE_MS };
  saveDB();
  res.cookie(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE_MS,
  });
}

function destroySession(req, res) {
  const token = req.cookies[SESSION_COOKIE];
  if (token && db.sessions[token]) {
    delete db.sessions[token];
    saveDB();
  }
  res.clearCookie(SESSION_COOKIE);
}

/* ============================================================
   API routes
   ============================================================ */

const api = express.Router();

/* ---------------- Categories ---------------- */

api.get("/categories", (req, res) => {
  res.json({ categories: CATEGORIES });
});

/* ---------------- Auth ---------------- */

api.post("/auth/signup", (req, res) => {
  const { name, email, password } = req.body || {};

  if (!name || !String(name).trim()) {
    return res.status(400).json({ error: "Name is required." });
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: "A valid email is required." });
  }
  if (!password || String(password).length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters." });
  }
  if (findUserByEmail(email)) {
    return res.status(409).json({ error: "An account with that email already exists." });
  }

  const { salt, hash } = hashPassword(password);
  const user = {
    id: uid("user"),
    name: String(name).trim(),
    email: String(email).trim(),
    salt,
    hash,
    joined: new Date().toISOString(),
  };
  db.users.push(user);
  saveDB();

  createSession(res, user.id);
  res.status(201).json({ user: publicUser(user) });
});

api.post("/auth/login", (req, res) => {
  const { email, password } = req.body || {};
  const user = email ? findUserByEmail(email) : null;

  if (!user || !verifyPassword(password || "", user.salt, user.hash)) {
    return res.status(401).json({ error: "Invalid email or password." });
  }

  createSession(res, user.id);
  res.json({ user: publicUser(user) });
});

api.post("/auth/logout", (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

api.get("/auth/me", (req, res) => {
  res.json({ user: publicUser(getCurrentUser(req)) });
});

/* ---------------- Listings ---------------- */

function applyFilters(listings, { q, category, sellerId, bidderId }) {
  let result = listings;

  if (q) {
    const needle = String(q).toLowerCase();
    result = result.filter(
      (l) =>
        l.title.toLowerCase().includes(needle) ||
        l.description.toLowerCase().includes(needle) ||
        l.category.toLowerCase().includes(needle)
    );
  }

  if (category) {
    result = result.filter((l) => l.category === category);
  }

  if (sellerId) {
    result = result.filter((l) => l.sellerId === sellerId);
  }

  if (bidderId) {
    result = result.filter((l) => l.bids.some((b) => b.userId === bidderId));
  }

  return result;
}

function applySort(listings, sort) {
  const sorted = [...listings];
  switch (sort) {
    case "new":
      return sorted.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    case "price-low":
      return sorted.sort((a, b) => a.currentBid - b.currentBid);
    case "price-high":
      return sorted.sort((a, b) => b.currentBid - a.currentBid);
    case "bids":
      return sorted.sort((a, b) => b.bids.length - a.bids.length);
    case "ending":
    default:
      return sorted.sort((a, b) => new Date(a.endTime) - new Date(b.endTime));
  }
}

api.get("/listings", (req, res) => {
  const { q, category, sort, sellerId, bidderId, limit } = req.query;

  let listings = applyFilters(db.listings, { q, category, sellerId, bidderId });
  listings = applySort(listings, sort);

  if (limit) {
    listings = listings.slice(0, Number(limit));
  }

  res.json({ listings });
});

api.get("/listings/:id", (req, res) => {
  const listing = findListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  res.json({ listing });
});

api.post("/listings", requireAuth, upload.array("images", 6), (req, res) => {
  const body = req.body || {};
  const { title, category, description, startingPrice, bidIncrement, durationHours } = body;

  if (!title || !String(title).trim()) {
    return res.status(400).json({ error: "Title is required." });
  }
  if (!category || !CATEGORIES.includes(category)) {
    return res.status(400).json({ error: "Please select a valid category." });
  }
  if (!description || !String(description).trim()) {
    return res.status(400).json({ error: "Description is required." });
  }
  const price = Number(startingPrice);
  if (!price || price <= 0) {
    return res.status(400).json({ error: "Starting price must be greater than zero." });
  }
  const increment = Number(bidIncrement) || 1;
  const duration = Number(durationHours) || 24;

  const now = Date.now();
  const images = (req.files || []).map((f) => `/uploads/${f.filename}`);

  const listing = {
    id: uid("lst"),
    title: String(title).trim(),
    description: String(description).trim(),
    category,
    images,
    startingPrice: price,
    currentBid: price,
    bidIncrement: increment,
    sellerId: req.user.id,
    sellerName: req.user.name,
    createdAt: new Date(now).toISOString(),
    endTime: new Date(now + duration * 3600000).toISOString(),
    bids: [],
  };

  db.listings.unshift(listing);
  saveDB();

  res.status(201).json({ listing });
});

api.delete("/listings/:id", requireAuth, (req, res) => {
  const listing = findListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });
  if (listing.sellerId !== req.user.id) {
    return res.status(403).json({ error: "You can only delete your own listings." });
  }

  // Remove any uploaded image files belonging to this listing
  for (const img of listing.images) {
    if (img.startsWith("/uploads/")) {
      const filePath = path.join(PUBLIC_DIR, img);
      fs.unlink(filePath, () => {});
    }
  }

  db.listings = db.listings.filter((l) => l.id !== req.params.id);
  saveDB();
  res.json({ ok: true });
});

/* ---------------- Bids ---------------- */

api.post("/listings/:id/bids", requireAuth, (req, res) => {
  const listing = findListingById(req.params.id);
  if (!listing) return res.status(404).json({ error: "Listing not found." });

  if (timeRemainingMs(listing.endTime) <= 0) {
    return res.status(400).json({ error: "This auction has ended." });
  }

  if (listing.sellerId === req.user.id) {
    return res.status(400).json({ error: "You cannot bid on your own listing." });
  }

  const amount = Number(req.body && req.body.amount);
  if (!amount || Number.isNaN(amount)) {
    return res.status(400).json({ error: "Please enter a valid bid amount." });
  }

  const minBid = listing.currentBid + (listing.bids.length === 0 ? 0 : listing.bidIncrement);

  if (listing.bids.length === 0) {
    if (amount < listing.startingPrice) {
      return res.status(400).json({
        error: `Bid must be at least $${listing.startingPrice.toFixed(2)}.`,
      });
    }
  } else if (amount < minBid) {
    return res.status(400).json({ error: `Bid must be at least $${minBid.toFixed(2)}.` });
  }

  const bid = {
    id: uid("bid"),
    userId: req.user.id,
    userName: req.user.name,
    amount,
    time: new Date().toISOString(),
  };

  listing.bids.unshift(bid);
  listing.currentBid = amount;
  saveDB();

  res.status(201).json({ listing });
});

/* ---------------- "Me" aggregate endpoints ---------------- */

api.get("/me/bids", requireAuth, (req, res) => {
  const results = [];
  for (const listing of db.listings) {
    const userBids = listing.bids.filter((b) => b.userId === req.user.id);
    if (userBids.length) {
      const highest = userBids.reduce((a, b) => (a.amount > b.amount ? a : b));
      const isWinning = listing.bids[0] && listing.bids[0].userId === req.user.id;
      results.push({ listing, highestBid: highest, isWinning });
    }
  }
  res.json({ bids: results });
});

app.use("/api", api);

/* ---------------- Multer / generic error handler ---------------- */

app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err) {
    return res.status(400).json({ error: err.message || "Something went wrong." });
  }
  next();
});

/* ---------------- Fallback to index.html for unknown routes ---------------- */

app.get("*", (req, res, next) => {
  if (req.path.startsWith("/api/")) return next();
  const filePath = path.join(PUBLIC_DIR, req.path);
  if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
    return res.sendFile(filePath);
  }
  res.sendFile(path.join(PUBLIC_DIR, "index.html"));
});

app.listen(PORT, () => {
  console.log(`BidHub server running at http://localhost:${PORT}`);
});
