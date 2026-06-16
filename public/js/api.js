/* ============================================================
   BidHub — frontend API client
   All data now lives on the Node.js backend (server.js) and is
   persisted to data/db.json. This file talks to that backend
   over fetch() — no localStorage, no external APIs.
   ============================================================ */

const API_BASE = "/api";

const CATEGORIES = [
  "Electronics", "Watches", "Collectibles", "Fashion",
  "Art", "Gaming", "Sneakers", "Home & Garden", "Vehicles", "Other"
];

/* ---------------- Low-level fetch helper ---------------- */

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: "include",
    ...options,
  });

  let data = null;
  try {
    data = await res.json();
  } catch (e) {
    data = null;
  }

  if (!res.ok) {
    const message = (data && data.error) || `Request failed (${res.status}).`;
    throw new Error(message);
  }

  return data;
}

function apiJSON(path, method, body) {
  return apiFetch(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

/* ---------------- Formatting / time helpers (pure, client-side) ---------------- */

function formatPrice(n) {
  return "$" + Number(n).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function timeRemaining(endTime) {
  const diff = new Date(endTime).getTime() - Date.now();
  if (diff <= 0) return { ended: true, text: "Ended" };
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  let text;
  if (days > 0) text = `${days}d ${hours}h left`;
  else if (hours > 0) text = `${hours}h ${mins}m left`;
  else text = `${mins}m ${secs}s left`;
  return { ended: false, text, urgent: diff < 3600000 };
}

function escapeHTML(str) {
  const div = document.createElement("div");
  div.textContent = str ?? "";
  return div.innerHTML;
}

function initials(name) {
  return (name || "?")
    .split(/\s+/)
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

/* ---------------- Toast ---------------- */

function toast(msg, ms = 2800) {
  let el = document.querySelector(".toast");
  if (!el) {
    el = document.createElement("div");
    el.className = "toast";
    document.body.appendChild(el);
  }
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), ms);
}

/* ---------------- Auth ---------------- */

async function getCurrentUser() {
  try {
    const data = await apiFetch("/auth/me");
    return data.user || null;
  } catch (e) {
    return null;
  }
}

async function registerUser({ name, email, password }) {
  const data = await apiJSON("/auth/signup", "POST", { name, email, password });
  return data.user;
}

async function loginUser({ email, password }) {
  const data = await apiJSON("/auth/login", "POST", { email, password });
  return data.user;
}

async function logout() {
  await apiFetch("/auth/logout", { method: "POST" });
}

/**
 * Ensures a user is signed in. If not, redirects to the sign-in page
 * (preserving the current page as a "next" param) and returns null.
 */
async function requireAuth(redirectTo = "signin.html") {
  const user = await getCurrentUser();
  if (!user) {
    const next = window.location.pathname.split("/").pop() + window.location.search;
    window.location.href = `${redirectTo}?next=${encodeURIComponent(next)}`;
    return null;
  }
  return user;
}

/* ---------------- Listings ---------------- */

async function getListings(filters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, value);
    }
  });
  const qs = params.toString();
  const data = await apiFetch(`/listings${qs ? `?${qs}` : ""}`);
  return data.listings;
}

async function getListingById(id) {
  try {
    const data = await apiFetch(`/listings/${encodeURIComponent(id)}`);
    return data.listing;
  } catch (e) {
    return null;
  }
}

/**
 * Creates a new listing.
 * @param {object} data - { title, category, description, startingPrice, bidIncrement, durationHours, images }
 *   `images` is an array of File objects (from <input type="file">).
 */
async function createListing(data) {
  const form = new FormData();
  form.append("title", data.title);
  form.append("category", data.category);
  form.append("description", data.description);
  form.append("startingPrice", data.startingPrice);
  form.append("bidIncrement", data.bidIncrement);
  form.append("durationHours", data.durationHours);
  (data.images || []).forEach((file) => form.append("images", file));

  const res = await fetch(`${API_BASE}/listings`, {
    method: "POST",
    credentials: "include",
    body: form,
  });

  let json = null;
  try {
    json = await res.json();
  } catch (e) {
    json = null;
  }

  if (!res.ok) {
    throw new Error((json && json.error) || `Request failed (${res.status}).`);
  }

  return json.listing;
}

async function deleteListing(id) {
  await apiFetch(`/listings/${encodeURIComponent(id)}`, { method: "DELETE" });
  return true;
}

async function placeBid(listingId, amount) {
  const data = await apiJSON(`/listings/${encodeURIComponent(listingId)}/bids`, "POST", { amount });
  return data.listing;
}

async function getListingsBySeller(userId) {
  return getListings({ sellerId: userId });
}

async function getBidsByUser(userId) {
  const data = await apiFetch("/me/bids");
  return data.bids.map((b) => ({
    listing: b.listing,
    highestBid: b.highestBid,
    isWinning: b.isWinning,
    tr: timeRemaining(b.listing.endTime),
  }));
}
