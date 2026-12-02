/**
 * TECHSTORE - Main Application UI Helpers and Shared Components
 * Modern Minimalist Computer & Laptop Accessories
 */

const TechUI = {
  getRootPrefix() {
    return TechAuth.getRootPrefix();
  },

  resolveImagePath(imgPath) {
    if (!imgPath) return `${this.getRootPrefix()}assets/images/products/default.svg`;
    if (imgPath.startsWith('http://') || imgPath.startsWith('https://') || imgPath.startsWith('data:')) {
      return imgPath;
    }
    const clean = imgPath.replace(/^(\.\.\/)+/, '').replace(/^\.\//, '').replace(/^\//, '');
    return `${this.getRootPrefix()}${clean}`;
  },

  handleImageError(imgEl, fallback = 'assets/images/products/default.svg') {
    if (!imgEl) return;
    const cleanFallback = fallback.replace(/^(\.\.\/)+/, '').replace(/^\.\//, '').replace(/^\//, '');
    const fallbackPath = `${this.getRootPrefix()}${cleanFallback}`;
    if (imgEl.src !== fallbackPath) {
      imgEl.src = fallbackPath;
    }
  },

  formatRupiah(amount) {
    return TechStorage.formatRupiah(amount);
  },

  formatDate(dateStr) {
    if (!dateStr) return '-';
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  },

  showToast(message, type = 'success') {
    let container = document.getElementById('toastContainer');
    if (!container) {
      container = document.createElement('div');
      container.id = 'toastContainer';
      container.className = 'toast-container position-fixed top-0 end-0 p-3';
      container.style.zIndex = '99999';
      document.body.appendChild(container);
    }

    const toastEl = document.createElement('div');
    const bgClass = type === 'error' ? 'bg-danger' : type === 'warning' ? 'bg-warning text-dark' : 'bg-midnight text-white';
    const iconClass = type === 'error' ? 'bi-exclamation-triangle-fill text-white' : type === 'warning' ? 'bi-exclamation-circle text-dark' : 'bi-check-circle-fill text-teal';

    toastEl.className = `toast align-items-center ${bgClass} border-0 show shadow-lg mb-2`;
    toastEl.setAttribute('role', 'alert');
    toastEl.innerHTML = `
      <div class="d-flex align-items-center p-2">
        <div class="toast-body d-flex align-items-center gap-2 py-1">
          <i class="bi ${iconClass} fs-5"></i>
          <div class="fw-semibold small">${message}</div>
        </div>
        <button type="button" class="btn-close ${type === 'warning' ? '' : 'btn-close-white'} me-2 m-auto" data-bs-dismiss="toast"></button>
      </div>
    `;

    container.appendChild(toastEl);

    // Trigger cart bounce & badge sync if adding/updating cart
    if (message.toLowerCase().includes('keranjang')) {
      if (typeof this.updateCartBadges === 'function') {
        this.updateCartBadges();
      }
      if (typeof TechMotion !== 'undefined') {
        TechMotion.triggerCartBounce();
      }
    }

    setTimeout(() => {
      toastEl.classList.remove('show');
      setTimeout(() => toastEl.remove(), 300);
    }, 3500);
  },

  /**
   * Sync all cart badges (Desktop Navbar, Mobile Topbar, Mobile Bottom Nav)
   */
  updateCartBadges() {
    let count = 0;
    try {
      if (typeof TechStorage !== 'undefined' && typeof TechStorage.getCartCount === 'function') {
        count = TechStorage.getCartCount() || 0;
      }
    } catch (e) {
      count = 0;
    }

    ['navCartBadge', 'navCartBadgeMobile', 'mobileCartBadge'].forEach(id => {
      const el = document.getElementById(id);
      if (el) {
        el.textContent = count > 99 ? '99+' : count;
        if (count > 0) {
          el.classList.remove('d-none');
        } else {
          el.classList.add('d-none');
        }
      }
    });
  },

  /**
   * Handle Marketplace Search from Navbar (Desktop & Mobile)
   */
  handleNavbarSearch(event, inputId) {
    if (event) event.preventDefault();
    const input = document.getElementById(inputId);
    const keyword = input ? input.value.trim() : '';
    const root = this.getRootPrefix();
    const path = window.location.pathname.replace(/\\/g, '/');

    if (path.includes('/pages/customer/products.html')) {
      const catalogInput = document.getElementById('searchKeyword');
      if (catalogInput) {
        catalogInput.value = keyword;
        if (typeof window.applyFilters === 'function') {
          window.applyFilters();
          const grid = document.getElementById('catalogProductsGrid');
          if (grid) grid.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
    }

    const query = keyword ? `?q=${encodeURIComponent(keyword)}` : '';
    window.location.href = `${root}pages/customer/products.html${query}`;
  },

  /**
   * Render Mobile Bottom Navigation Bar (Smartphone Marketplace UX)
   */
  renderMobileBottomNav(activePage = 'home') {
    const root = this.getRootPrefix();
    let user = null;
    try {
      user = TechAuth.getCurrentUser();
    } catch (e) {
      user = null;
    }

    let cartCount = 0;
    try {
      if (typeof TechStorage !== 'undefined' && typeof TechStorage.getCartCount === 'function') {
        cartCount = TechStorage.getCartCount() || 0;
      }
    } catch (e) {
      cartCount = 0;
    }

    const accountHref = user && user.role ? TechAuth.getRedirectUrl(user.role) : `${root}login.html`;
    const accountLabel = user && user.role ? 'Akun' : 'Masuk';

    let navEl = document.getElementById('mobileBottomNav');
    if (!navEl) {
      navEl = document.createElement('nav');
      navEl.id = 'mobileBottomNav';
      navEl.className = 'mobile-bottom-nav d-lg-none no-print';
      navEl.setAttribute('aria-label', 'Navigasi Utama Smartphone');
      document.body.appendChild(navEl);
    }

    document.body.classList.add('has-bottom-nav');

    navEl.innerHTML = `
      <ul class="mobile-bottom-nav-list">
        <li>
          <a href="${root}index.html" class="mobile-bottom-nav-item ${activePage === 'home' ? 'active' : ''}">
            <i class="bi ${activePage === 'home' ? 'bi-house-door-fill' : 'bi-house-door'}"></i>
            <span>Beranda</span>
          </a>
        </li>
        <li>
          <a href="${root}pages/customer/products.html" class="mobile-bottom-nav-item ${activePage === 'catalog' ? 'active' : ''}">
            <i class="bi ${activePage === 'catalog' ? 'bi-grid-fill' : 'bi-grid'}"></i>
            <span>Kategori</span>
          </a>
        </li>
        <li>
          <a href="${root}pages/customer/cart.html" class="mobile-bottom-nav-item ${activePage === 'cart' ? 'active' : ''}">
            <i class="bi ${activePage === 'cart' ? 'bi-bag-check-fill' : 'bi-bag-check'}"></i>
            <span>Keranjang</span>
            <span id="mobileCartBadge" class="mobile-bottom-badge ${cartCount > 0 ? '' : 'd-none'}">${cartCount > 99 ? '99+' : cartCount}</span>
          </a>
        </li>
        <li>
          <a href="${accountHref}" class="mobile-bottom-nav-item ${activePage === 'account' ? 'active' : ''}">
            <i class="bi ${user ? 'bi-person-circle' : 'bi-person'}"></i>
            <span>${accountLabel}</span>
          </a>
        </li>
      </ul>
    `;
  },

  /**
   * Render Main Public Navbar
   */
  renderNavbar(activePage = 'home') {
    const root = this.getRootPrefix();
    let user = null;
    try {
      user = TechAuth.getCurrentUser();
    } catch (e) {
      console.warn('[TechUI] Error retrieving current user for navbar:', e);
      user = null;
    }

    let cartCount = 0;
    try {
      if (typeof TechStorage !== 'undefined' && typeof TechStorage.getCartCount === 'function') {
        cartCount = TechStorage.getCartCount() || 0;
      }
    } catch (e) {
      cartCount = 0;
    }

    const navbarContainer = document.getElementById('navbarContainer');
    if (!navbarContainer) return;

    const urlParams = new URLSearchParams(window.location.search);
    const currentQuery = (urlParams.get('q') || '').replace(/"/g, '&quot;');

    let userMenuHtml = '';
    if (user && user.role) {
      const dashboardLink = TechAuth.getRedirectUrl(user.role);
      const roleBadge = user.role === 'admin' 
        ? '<span class="badge bg-danger ms-1">Admin</span>' 
        : user.role === 'supplier' 
        ? '<span class="badge bg-teal ms-1">Supplier</span>' 
        : '<span class="badge bg-electric ms-1">Customer</span>';

      const displayName = user.name || user.username || user.companyName || 'User';

      userMenuHtml = `
        <div class="dropdown">
          <button class="btn btn-midnight btn-sm dropdown-toggle d-flex align-items-center gap-2 py-2 px-3" type="button" data-bs-toggle="dropdown">
            <i class="bi bi-person-circle fs-6 text-teal"></i>
            <span class="d-none d-xl-inline fw-semibold text-truncate" style="max-width: 110px;">${displayName}</span>
            ${roleBadge}
          </button>
          <ul class="dropdown-menu dropdown-menu-end shadow-lg border-0 rounded-3 mt-2">
            <li class="dropdown-header text-navy">Login sebagai <strong>${user.role.toUpperCase()}</strong></li>
            <li><a class="dropdown-item" href="${dashboardLink}"><i class="bi bi-speedometer2 me-2 text-electric"></i>Dashboard</a></li>
            ${user.role === 'customer' ? `<li><a class="dropdown-item" href="${root}pages/customer/history.html"><i class="bi bi-clock-history me-2 text-warning"></i>Riwayat Pesanan</a></li>` : ''}
            ${user.role === 'supplier' ? `<li><a class="dropdown-item" href="${root}pages/supplier/submissions.html"><i class="bi bi-box-seam me-2 text-teal"></i>Penawaran Barang</a></li>` : ''}
            <li><hr class="dropdown-divider"></li>
            <li><a class="dropdown-item text-danger fw-semibold" href="javascript:void(0)" onclick="TechAuth.logout()"><i class="bi bi-box-arrow-right me-2"></i>Keluar (Logout)</a></li>
          </ul>
        </div>
      `;
    } else {
      userMenuHtml = `
        <div class="d-flex align-items-center gap-2">
          <a href="${root}login.html" class="btn btn-outline-electric btn-sm px-3">Masuk</a>
          <a href="${root}register.html" class="btn btn-electric btn-sm px-3 shadow-sm">Daftar</a>
        </div>
      `;
    }

    navbarContainer.innerHTML = `
      <nav class="navbar navbar-expand-lg navbar-tech sticky-top py-lg-2">
        <div class="container flex-wrap">
          <div class="d-flex align-items-center justify-content-between w-100 w-lg-auto gap-2 pb-2 pb-lg-0">
            <a class="navbar-brand-logo text-decoration-none flex-shrink-0" href="${root}index.html">
              <img src="${root}assets/images/logo.svg" alt="TechStore Logo" height="36" onerror="this.src='https://placehold.co/180x45/17243A/FFFFFF?text=TECHSTORE'">
            </a>

            <!-- Mobile Quick Actions (Cart + Menu) -->
            <div class="d-flex d-lg-none align-items-center gap-2">
              <a href="${root}pages/customer/cart.html" class="cart-nav-btn text-decoration-none" title="Keranjang Belanja" style="width: 38px; height: 38px;">
                <i class="bi bi-bag-check fs-6 text-midnight"></i>
                <span id="navCartBadgeMobile" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger ${cartCount > 0 ? '' : 'd-none'}" style="font-size: 0.65rem;">
                  ${cartCount > 99 ? '99+' : cartCount}
                </span>
              </a>
              <button class="navbar-toggler border border-lightblue rounded-3 px-2 py-1 shadow-none" type="button" data-bs-toggle="collapse" data-bs-target="#navMain" aria-label="Buka Menu Navigasi">
                <i class="bi bi-list fs-4 text-midnight"></i>
              </button>
            </div>
          </div>

          <!-- Desktop Center Search Bar -->
          <form class="navbar-search-form d-none d-lg-block mx-lg-3" onsubmit="TechUI.handleNavbarSearch(event, 'desktopNavSearchInput')" role="search">
            <input type="search" class="form-control" id="desktopNavSearchInput" value="${currentQuery}" placeholder="Cari keyboard, mouse, headset, SSD, monitor..." aria-label="Cari produk aksesoris">
            <button type="submit" class="navbar-search-btn" aria-label="Cari produk">
              <i class="bi bi-search"></i>
            </button>
          </form>

          <div class="collapse navbar-collapse flex-grow-0" id="navMain">
            <ul class="navbar-nav align-items-lg-center gap-lg-1 mb-2 mb-lg-0 me-lg-3">
              <li class="nav-item">
                <a class="nav-link nav-link-tech ${activePage === 'home' ? 'active fw-bold' : ''}" href="${root}index.html">
                  <i class="bi bi-house-door me-1 d-lg-none"></i>Beranda
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link nav-link-tech ${activePage === 'catalog' ? 'active fw-bold' : ''}" href="${root}pages/customer/products.html">
                  <i class="bi bi-grid me-1 d-lg-none"></i>Katalog
                </a>
              </li>
              <li class="nav-item">
                <a class="nav-link nav-link-tech ${activePage === 'supplier-info' ? 'active fw-bold' : ''}" href="${root}register.html?role=supplier">
                  <i class="bi bi-truck me-1 d-lg-none"></i>Supplier
                </a>
              </li>
            </ul>

            <div class="d-flex align-items-center justify-content-between justify-content-lg-end gap-2 pt-2 pt-lg-0 border-top border-lg-0">
              <!-- Desktop Cart Icon -->
              <a href="${root}pages/customer/cart.html" class="cart-nav-btn text-decoration-none d-none d-lg-flex" title="Keranjang Belanja">
                <i class="bi bi-bag-check fs-5 text-midnight"></i>
                <span id="navCartBadge" class="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger ${cartCount > 0 ? '' : 'd-none'}">
                  ${cartCount > 99 ? '99+' : cartCount}
                </span>
              </a>

              <!-- User Profile / Auth Action -->
              ${userMenuHtml}
            </div>
          </div>
        </div>

        <!-- Mobile & Tablet Search Bar Strip -->
        <div class="mobile-search-bar-wrap d-lg-none w-100">
          <div class="container">
            <form class="navbar-search-form" onsubmit="TechUI.handleNavbarSearch(event, 'mobileNavSearchInput')" role="search">
              <input type="search" class="form-control" id="mobileNavSearchInput" value="${currentQuery}" placeholder="Cari keyboard, mouse, headset, SSD..." aria-label="Cari produk aksesoris">
              <button type="submit" class="navbar-search-btn" aria-label="Cari">
                <i class="bi bi-search"></i>
              </button>
            </form>
          </div>
        </div>
      </nav>
    `;

    // Render Mobile Bottom Navigation Bar automatically on storefront pages
    this.renderMobileBottomNav(activePage);
  },

  /**
   * Render Public Footer
   */
  renderFooter() {
    const root = this.getRootPrefix();
    const footerContainer = document.getElementById('footerContainer');
    if (!footerContainer) return;

    footerContainer.innerHTML = `
      <footer class="footer-tech">
        <div class="container">
          <div class="row g-4">
            <div class="col-lg-4 col-md-6">
              <div class="d-flex align-items-center gap-2 mb-3">
                <div class="bg-electric p-2 rounded text-white d-flex align-items-center justify-content-center shadow-sm" style="width:38px; height:38px; border-radius:10px;">
                  <i class="bi bi-cpu-fill fs-5"></i>
                </div>
                <h5 class="fw-bold mb-0 text-white tracking-wide font-heading">TECHSTORE</h5>
              </div>
              <p class="small mb-3 text-secondary" style="line-height:1.7;">
                Pusat aksesoris komputer dan laptop premium. Pilihan setup profesional, gaming enthusiast, dan peripheral resmi bergaransi distributor Indonesia.
              </p>
              <div class="d-flex gap-2">
                <a href="#" class="footer-social-btn"><i class="bi bi-facebook"></i></a>
                <a href="#" class="footer-social-btn"><i class="bi bi-instagram"></i></a>
                <a href="#" class="footer-social-btn"><i class="bi bi-twitter-x"></i></a>
                <a href="#" class="footer-social-btn"><i class="bi bi-whatsapp"></i></a>
              </div>
            </div>

            <div class="col-lg-2 col-md-6 col-6">
              <h6 class="fw-bold text-white mb-3 font-heading">Kategori Populer</h6>
              <ul class="list-unstyled small">
                <li class="mb-2"><a href="${root}pages/customer/products.html?cat=Keyboard" class="text-decoration-none">Keyboard Mechanical</a></li>
                <li class="mb-2"><a href="${root}pages/customer/products.html?cat=Mouse" class="text-decoration-none">Mouse Gaming & Office</a></li>
                <li class="mb-2"><a href="${root}pages/customer/products.html?cat=Headset" class="text-decoration-none">Headset & Audio</a></li>
                <li class="mb-2"><a href="${root}pages/customer/products.html?cat=SSD%20%26%20Storage" class="text-decoration-none">SSD & Storage</a></li>
                <li class="mb-2"><a href="${root}pages/customer/products.html?cat=Monitor" class="text-decoration-none">Monitor Arm & Display</a></li>
              </ul>
            </div>

            <div class="col-lg-2 col-md-6 col-6">
              <h6 class="fw-bold text-white mb-3 font-heading">Akses Cepat</h6>
              <ul class="list-unstyled small">
                <li class="mb-2"><a href="${root}index.html" class="text-decoration-none">Beranda Toko</a></li>
                <li class="mb-2"><a href="${root}pages/customer/products.html" class="text-decoration-none">Semua Produk</a></li>
                <li class="mb-2"><a href="${root}login.html" class="text-decoration-none">Portal Login</a></li>
                <li class="mb-2"><a href="${root}register.html?role=supplier" class="text-decoration-none">Gabung Mitra Supplier</a></li>
              </ul>
            </div>

            <div class="col-lg-4 col-md-6">
              <h6 class="fw-bold text-white mb-3 font-heading">Kontak & Layanan</h6>
              <ul class="list-unstyled small mb-3">
                <li class="mb-2 d-flex gap-2"><i class="bi bi-geo-alt-fill text-electric"></i> Gedung TechStore Hub, Jl. Teknologi Digital No. 88, Jakarta</li>
                <li class="mb-2 d-flex gap-2"><i class="bi bi-envelope-fill text-electric"></i> support@techstore.com</li>
                <li class="mb-2 d-flex gap-2"><i class="bi bi-telephone-fill text-electric"></i> (021) 555-8900 / 0812-3456-7890</li>
              </ul>
              <div class="bg-charcoal p-3 rounded-3 d-flex align-items-center gap-3 border border-secondary border-opacity-25">
                <i class="bi bi-patch-check-fill fs-2 text-teal"></i>
                <div class="small">
                  <div class="fw-bold text-white">100% Produk Original</div>
                  <div class="text-secondary" style="font-size:0.75rem;">Garansi Resmi Distributor Terpercaya</div>
                </div>
              </div>
            </div>
          </div>

          <hr class="border-secondary my-4 opacity-25">

          <div class="d-flex flex-column flex-md-row justify-content-between align-items-center small text-secondary">
            <div>&copy; 2026 <strong class="text-white">TECHSTORE</strong>. Seluruh hak cipta dilindungi. Sistem Informasi Penjualan Aksesoris Komputer.</div>
            <div class="mt-2 mt-md-0">
              <span class="badge bg-charcoal text-electric border border-secondary px-3 py-1">Modern UI/UX &bull; LocalStorage Client</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  },

  /**
   * Render Sidebar for Admin Dashboard
   */
  renderAdminSidebar(activeMenu = 'dashboard') {
    const root = this.getRootPrefix();
    const container = document.getElementById('sidebarContainer');
    if (!container) return;

    // Get pending supplier submissions count
    const pendingCount = TechStorage.getSupplierSubmissions().filter(s => s.status === 'Menunggu Review' || s.status === 'Sedang Ditinjau').length;

    container.innerHTML = `
      <div class="sidebar d-flex flex-column h-100 bg-navy text-white">
        <div class="sidebar-header p-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
          <a href="${root}pages/admin/dashboard.html" class="d-flex align-items-center gap-2 text-decoration-none text-white">
            <div class="bg-electric p-2 rounded text-white d-flex align-items-center justify-content-center" style="width:34px;height:34px;border-radius:10px;">
              <i class="bi bi-cpu-fill fs-5"></i>
            </div>
            <div>
              <div class="fw-bold fs-6">TECHSTORE</div>
              <div class="text-secondary small" style="font-size:0.7rem; color:#8BA8C8 !important;">ADMIN PANEL</div>
            </div>
          </a>
        </div>

        <div class="sidebar-menu flex-grow-1 p-2 overflow-y-auto">
          <div class="menu-label text-uppercase text-secondary px-3 pt-2 pb-1" style="font-size:0.7rem; font-weight:700;">Menu Utama</div>
          <ul class="nav nav-pills flex-column gap-1">
            <li class="nav-item">
              <a href="${root}pages/admin/dashboard.html" class="nav-link ${activeMenu === 'dashboard' ? 'active' : ''}">
                <i class="bi bi-speedometer2 me-2"></i> Dashboard
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/admin/products.html" class="nav-link ${activeMenu === 'products' ? 'active' : ''}">
                <i class="bi bi-box-seam me-2"></i> Kelola Produk
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/admin/categories.html" class="nav-link ${activeMenu === 'categories' ? 'active' : ''}">
                <i class="bi bi-tags me-2"></i> Kategori Aksesoris
              </a>
            </li>
          </ul>

          <div class="menu-label text-uppercase text-secondary px-3 pt-3 pb-1" style="font-size:0.7rem; font-weight:700;">Pengadaan & Mitra</div>
          <ul class="nav nav-pills flex-column gap-1">
            <li class="nav-item">
              <a href="${root}pages/admin/supplier-submissions.html" class="nav-link ${activeMenu === 'supplier-submissions' ? 'active' : ''} d-flex justify-content-between align-items-center">
                <span><i class="bi bi-inbox-fill me-2"></i> Pengadaan Supplier</span>
                ${pendingCount > 0 ? `<span class="badge bg-warning text-dark rounded-pill">${pendingCount}</span>` : ''}
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/admin/suppliers.html" class="nav-link ${activeMenu === 'suppliers' ? 'active' : ''}">
                <i class="bi bi-truck me-2"></i> Data Mitra Supplier
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/admin/customers.html" class="nav-link ${activeMenu === 'customers' ? 'active' : ''}">
                <i class="bi bi-people me-2"></i> Data Customer
              </a>
            </li>
          </ul>

          <div class="menu-label text-uppercase text-secondary px-3 pt-3 pb-1" style="font-size:0.7rem; font-weight:700;">Transaksi & Laporan</div>
          <ul class="nav nav-pills flex-column gap-1">
            <li class="nav-item">
              <a href="${root}pages/admin/transactions.html" class="nav-link ${activeMenu === 'transactions' ? 'active' : ''}">
                <i class="bi bi-receipt me-2"></i> Data Transaksi
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/admin/reports.html" class="nav-link ${activeMenu === 'reports' ? 'active' : ''}">
                <i class="bi bi-bar-chart-line-fill me-2"></i> Laporan Keuangan
              </a>
            </li>
          </ul>
        </div>

        <div class="sidebar-footer p-3 border-top border-secondary border-opacity-25">
          <a href="${root}index.html" class="btn btn-outline-light btn-sm w-100 mb-2">
            <i class="bi bi-shop me-1"></i> Buka Toko
          </a>
          <button onclick="TechAuth.logout()" class="btn btn-danger btn-sm w-100">
            <i class="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Render Sidebar for Customer Dashboard
   */
  renderCustomerSidebar(activeMenu = 'dashboard') {
    const root = this.getRootPrefix();
    const container = document.getElementById('sidebarContainer');
    if (!container) return;

    container.innerHTML = `
      <div class="sidebar d-flex flex-column h-100 bg-navy text-white">
        <div class="sidebar-header p-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center justify-content-between">
          <a href="${root}pages/customer/dashboard.html" class="d-flex align-items-center gap-2 text-decoration-none text-white">
            <div class="bg-electric p-2 rounded text-white d-flex align-items-center justify-content-center" style="width:34px;height:34px;border-radius:10px;">
              <i class="bi bi-person-fill fs-5"></i>
            </div>
            <div>
              <div class="fw-bold fs-6">TECHSTORE</div>
              <div class="text-secondary small" style="font-size:0.7rem; color: #8BA8C8 !important;">CUSTOMER HUB</div>
            </div>
          </a>
        </div>

        <div class="sidebar-menu flex-grow-1 p-2">
          <div class="menu-label text-uppercase text-secondary px-3 pt-2 pb-1" style="font-size:0.7rem; font-weight:700;">Menu Pelanggan</div>
          <ul class="nav nav-pills flex-column gap-1">
            <li class="nav-item">
              <a href="${root}pages/customer/dashboard.html" class="nav-link ${activeMenu === 'dashboard' ? 'active' : ''}">
                <i class="bi bi-speedometer2 me-2"></i> Dashboard Customer
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/customer/products.html" class="nav-link ${activeMenu === 'products' ? 'active' : ''}">
                <i class="bi bi-grid me-2"></i> Belanja Aksesoris
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/customer/cart.html" class="nav-link ${activeMenu === 'cart' ? 'active' : ''}">
                <i class="bi bi-cart3 me-2"></i> Keranjang Belanja
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/customer/history.html" class="nav-link ${activeMenu === 'history' ? 'active' : ''}">
                <i class="bi bi-clock-history me-2"></i> Riwayat Transaksi
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/customer/profile.html" class="nav-link ${activeMenu === 'profile' ? 'active' : ''}">
                <i class="bi bi-person-gear me-2"></i> Profil & Alamat
              </a>
            </li>
          </ul>
        </div>

        <div class="sidebar-footer p-3 border-top border-secondary border-opacity-25">
          <a href="${root}index.html" class="btn btn-outline-light btn-sm w-100 mb-2">
            <i class="bi bi-house me-1"></i> Beranda Toko
          </a>
          <button onclick="TechAuth.logout()" class="btn btn-danger btn-sm w-100">
            <i class="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Render Sidebar for Supplier Dashboard
   */
  renderSupplierSidebar(activeMenu = 'dashboard') {
    const root = this.getRootPrefix();
    const container = document.getElementById('sidebarContainer');
    if (!container) return;

    container.innerHTML = `
      <div class="sidebar d-flex flex-column h-100 bg-navy text-white">
        <div class="sidebar-header p-3 border-bottom border-secondary border-opacity-25 d-flex align-items-center gap-2">
          <div class="bg-teal p-2 rounded text-white d-flex align-items-center justify-content-center" style="width:34px;height:34px;border-radius:10px;">
            <i class="bi bi-truck fs-5"></i>
          </div>
          <div>
            <div class="fw-bold fs-6">TECHSTORE</div>
            <div class="text-secondary small" style="font-size:0.7rem; color: #8BA8C8 !important;">MITRA SUPPLIER</div>
          </div>
        </div>

        <div class="sidebar-menu flex-grow-1 p-2">
          <div class="menu-label text-uppercase text-secondary px-3 pt-2 pb-1" style="font-size:0.7rem; font-weight:700;">Menu Pengadaan</div>
          <ul class="nav nav-pills flex-column gap-1">
            <li class="nav-item">
              <a href="${root}pages/supplier/dashboard.html" class="nav-link ${activeMenu === 'dashboard' ? 'active' : ''}">
                <i class="bi bi-speedometer2 me-2"></i> Dashboard Supplier
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/supplier/create-submission.html" class="nav-link ${activeMenu === 'create-submission' ? 'active' : ''}">
                <i class="bi bi-plus-circle-fill me-2"></i> Ajukan Penawaran Baru
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/supplier/submissions.html" class="nav-link ${activeMenu === 'submissions' ? 'active' : ''}">
                <i class="bi bi-list-check me-2"></i> Daftar Penawaran & Status
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/supplier/history.html" class="nav-link ${activeMenu === 'history' ? 'active' : ''}">
                <i class="bi bi-cash-stack me-2"></i> Riwayat & Pembayaran
              </a>
            </li>
            <li class="nav-item">
              <a href="${root}pages/supplier/profile.html" class="nav-link ${activeMenu === 'profile' ? 'active' : ''}">
                <i class="bi bi-building-gear me-2"></i> Profil Perusahaan & Bank
              </a>
            </li>
          </ul>
        </div>

        <div class="sidebar-footer p-3 border-top border-secondary border-opacity-25">
          <a href="${root}index.html" class="btn btn-outline-light btn-sm w-100 mb-2">
            <i class="bi bi-shop me-1"></i> Katalog Toko
          </a>
          <button onclick="TechAuth.logout()" class="btn btn-danger btn-sm w-100">
            <i class="bi bi-box-arrow-right me-1"></i> Logout
          </button>
        </div>
      </div>
    `;
  },

  /**
   * Render Topbar for Dashboard Pages
   */
  renderTopbar(pageTitle = 'Dashboard') {
    const user = TechAuth.getCurrentUser();
    const container = document.getElementById('topbarContainer');
    if (!container || !user) return;

    const displayName = user.name || user.username || user.companyName || 'Pengguna';
    const initial = displayName.charAt(0).toUpperCase();
    const root = this.getRootPrefix();

    container.innerHTML = `
      <header class="dashboard-topbar bg-white border-bottom py-3 px-4 d-flex align-items-center justify-content-between">
        <div class="d-flex align-items-center gap-3">
          <button class="btn btn-light d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#mobileSidebar">
            <i class="bi bi-list fs-5"></i>
          </button>
          <h4 class="mb-0 fw-bold text-navy font-heading">${pageTitle}</h4>
        </div>
        <div class="d-flex align-items-center gap-3">
          <a href="${root}index.html" class="btn btn-outline-midnight btn-sm d-none d-md-inline-flex" title="Lihat Toko Publik">
            <i class="bi bi-shop me-1"></i> Buka Toko
          </a>
          <div class="text-end d-none d-sm-block">
            <div class="fw-bold text-navy small">${displayName}</div>
            <div class="text-secondary text-uppercase" style="font-size:0.7rem;">
              <span class="badge ${user.role === 'admin' ? 'bg-danger' : user.role === 'supplier' ? 'bg-electric' : 'bg-midnight'} py-1 px-2">${user.role || 'user'}</span>
            </div>
          </div>
          <div class="avatar bg-electric text-white rounded-circle d-flex align-items-center justify-content-center fw-bold shadow-sm" style="width:40px;height:40px;font-size:1rem;border:2px solid #ffffff;box-shadow:var(--shadow-glow);">
            ${initial}
          </div>
        </div>
      </header>
    `;
  },

  /**
   * Helper: Badge for Supplier 8 Statuses
   */
  getSupplierStatusBadge(status) {
    let bgClass = 'bg-secondary';
    switch (status) {
      case 'Menunggu Review':
        bgClass = 'bg-warning text-dark';
        break;
      case 'Sedang Ditinjau':
        bgClass = 'bg-info text-dark';
        break;
      case 'Negosiasi':
        bgClass = 'bg-primary text-white';
        break;
      case 'Disetujui':
        bgClass = 'bg-success text-white';
        break;
      case 'Ditolak':
        bgClass = 'bg-danger text-white';
        break;
      case 'Barang Diterima':
        bgClass = 'bg-indigo text-white';
        break;
      case 'Menunggu Pembayaran':
        bgClass = 'bg-secondary text-white';
        break;
      case 'Sudah Dibayar':
        bgClass = 'bg-teal text-white';
        break;
    }
    return `<span class="badge ${bgClass} py-1 px-2">${status}</span>`;
  },

  /**
   * Helper: Badge for Customer Order Status
   */
  getOrderStatusBadge(status) {
    let bgClass = 'bg-secondary text-white';
    let icon = 'bi-info-circle';
    const s = (status || '').trim();

    if (s === 'Menunggu Pembayaran' || s === 'Pending' || s.toLowerCase() === 'pending') {
      bgClass = 'bg-warning text-dark border';
      icon = 'bi-clock-history';
    } else if (s === 'Pembayaran Berhasil') {
      bgClass = 'bg-success text-white';
      icon = 'bi-check-circle-fill';
    } else if (s === 'Sedang Diproses' || s === 'Diproses' || s.toLowerCase() === 'processing') {
      bgClass = 'bg-info text-dark border';
      icon = 'bi-gear-fill';
    } else if (s === 'Pesanan Dikirim' || s === 'Dikirim' || s.toLowerCase() === 'shipped') {
      bgClass = 'bg-primary text-white';
      icon = 'bi-truck';
    } else if (s === 'Pesanan Selesai' || s === 'Selesai' || s.toLowerCase() === 'completed') {
      bgClass = 'bg-success text-white';
      icon = 'bi-check-all';
    } else if (s === 'Dibatalkan oleh Pembeli') {
      bgClass = 'bg-danger text-white';
      icon = 'bi-person-x-fill';
    } else if (s === 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis' || s.includes('Dibatalkan Otomatis') || s.includes('Batas Waktu Habis')) {
      bgClass = 'bg-dark text-white border';
      icon = 'bi-hourglass-bottom';
    } else if (s.includes('Dibatalkan') || s.toLowerCase() === 'cancelled') {
      bgClass = 'bg-danger text-white';
      icon = 'bi-x-circle-fill';
    }

    return `<span class="badge ${bgClass} py-1 px-2 d-inline-flex align-items-center gap-1"><i class="bi ${icon}"></i>${status}</span>`;
  },

  /**
   * Format countdown given milliseconds remaining
   */
  formatCountdown(remainingMs) {
    if (remainingMs <= 0) return 'Batas Waktu Habis';
    const totalSec = Math.floor(remainingMs / 1000);
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    return `${hours} jam ${minutes.toString().padStart(2, '0')} menit ${seconds.toString().padStart(2, '0')} detik`;
  }
};

window.TechUI = TechUI;
