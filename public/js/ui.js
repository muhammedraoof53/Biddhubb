/* ============================================================
   BidHub — shared UI components
   ============================================================ */

async function renderNavbar() {
  const mount = document.getElementById("navbar");
  if (!mount) return;

  const user = await getCurrentUser();
  const search = new URLSearchParams(window.location.search).get("q") || "";

  mount.innerHTML = `
    <header class="topbar">
      <div class="topbar-inner">
        <a href="index.html" class="logo">Bid<span class="dot">Hub</span></a>
        <form class="search-form" action="search.html" method="get">
          <input type="text" name="q" placeholder="Search for anything..." value="${escapeHTML(search)}" autocomplete="off">
          <button type="submit" aria-label="Search">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3-3"/></svg>
          </button>
        </form>
        <div class="nav-actions">
          ${user ? `
            <a href="create-listing.html" class="btn btn-primary btn-sm">+ List item</a>
            <div class="user-pill" id="userMenuBtn">
              <span class="avatar" style="width:28px;height:28px;font-size:0.75rem;">${initials(user.name)}</span>
              <span>${escapeHTML(user.name.split(" ")[0])}</span>
            </div>
          ` : `
            <a href="signin.html" class="btn btn-ghost btn-sm">Sign in</a>
            <a href="signup.html" class="btn btn-primary btn-sm">Sign up</a>
          `}
        </div>
      </div>
    </header>
  `;

  const menuBtn = document.getElementById("userMenuBtn");
  if (menuBtn) {
    menuBtn.addEventListener("click", () => {
      window.location.href = "dashboard.html";
    });
  }
}

function renderFooter() {
  const mount = document.getElementById("footer");
  if (!mount) return;
  mount.innerHTML = `
    <footer class="site-footer">
      <div class="container footer-inner">
        <div>© ${new Date().getFullYear()} BidHub. All bids final once accepted.</div>
        <div class="footer-links">
          <a href="index.html">Home</a>
          <a href="search.html">Browse</a>
          <a href="create-listing.html">Sell</a>
          <a href="dashboard.html">Dashboard</a>
        </div>
      </div>
    </footer>
  `;
}

/* ---------------- Listing Card ---------------- */

function listingCardHTML(listing) {
  const tr = timeRemaining(listing.endTime);
  const img = listing.images && listing.images[0];
  return `
    <a class="card" href="listing.html?id=${listing.id}">
      <div class="card-img">
        ${img ? `<img src="${img}" alt="${escapeHTML(listing.title)}">` : `<span>No image</span>`}
        <span class="card-badge ${tr.ended ? "ended" : ""}">${tr.ended ? "Ended" : "Live"}</span>
      </div>
      <div class="card-body">
        <p class="card-title">${escapeHTML(listing.title)}</p>
        <div class="card-meta">
          <div>
            <div class="card-price-label">${listing.bids.length ? "Current bid" : "Starting bid"}</div>
            <div class="card-price">${formatPrice(listing.currentBid)}</div>
          </div>
          <div class="card-timer ${tr.urgent ? "urgent" : ""}">${tr.text}</div>
        </div>
      </div>
    </a>
  `;
}

function renderListingGrid(mountEl, listings, emptyMessage = "No listings found.") {
  if (!listings.length) {
    mountEl.innerHTML = `
      <div class="empty-state">
        <div class="icon">🔍</div>
        <h3>Nothing here yet</h3>
        <p>${escapeHTML(emptyMessage)}</p>
      </div>
    `;
    return;
  }
  mountEl.innerHTML = `<div class="grid">${listings.map(listingCardHTML).join("")}</div>`;
}

/* ---------------- Image Upload Widget ---------------- */

/**
 * Wires up a drag/drop + click image upload zone.
 * @param {string} zoneId - id of the .upload-zone container element
 * @param {string} inputId - id of the file input
 * @param {string} previewId - id of the preview container
 * @param {function} onChange - called with array of File objects whenever images change
 */
function setupImageUpload(zoneId, inputId, previewId, onChange) {
  const zone = document.getElementById(zoneId);
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewId);
  let files = [];
  let previews = [];

  function renderPreview() {
    preview.innerHTML = previews.map((src, i) => `
      <div class="pv">
        <img src="${src}" alt="Preview ${i + 1}">
        <button type="button" class="rm" data-i="${i}" aria-label="Remove image">×</button>
      </div>
    `).join("");

    preview.querySelectorAll(".rm").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        const i = Number(btn.dataset.i);
        files.splice(i, 1);
        previews.splice(i, 1);
        renderPreview();
        onChange(files);
      });
    });
  }

  function handleFiles(fileList) {
    const fileArr = Array.from(fileList).slice(0, 6 - files.length);
    if (!fileArr.length) return;

    let pending = fileArr.length;
    fileArr.forEach(file => {
      if (!file.type.startsWith("image/")) { pending--; return; }
      files.push(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        previews.push(e.target.result);
        pending--;
        if (pending === 0) {
          renderPreview();
          onChange(files);
        }
      };
      reader.readAsDataURL(file);
    });
  }

  zone.addEventListener("click", () => input.click());
  input.addEventListener("change", (e) => handleFiles(e.target.files));

  ["dragenter", "dragover"].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault();
      zone.classList.add("dragover");
    });
  });

  ["dragleave", "drop"].forEach(evt => {
    zone.addEventListener(evt, (e) => {
      e.preventDefault();
      zone.classList.remove("dragover");
    });
  });

  zone.addEventListener("drop", (e) => {
    if (e.dataTransfer.files) handleFiles(e.dataTransfer.files);
  });

  return {
    getFiles: () => files,
  };
}

/* Run on every page */
document.addEventListener("DOMContentLoaded", () => {
  renderNavbar();
  renderFooter();
});
