/**
 * ==============================================================================
 * TECHSTORE – CLIENT STORAGE ENGINE (PURE LOCALSTORAGE & VANILLA JS)
 * Mendukung 3 Aktor: Admin, Customer, Supplier
 * Tanpa Database Server, Tanpa PHP, Tanpa MySQL, Tanpa Supabase
 * ==============================================================================
 */

const TechStorage = (function () {
  'use strict';

  // Storage Keys
  const KEYS = {
    USERS: 'techstore_users',
    SESSION: 'techstore_session',
    CATEGORIES: 'techstore_categories',
    PRODUCTS: 'techstore_products',
    CART: 'techstore_cart',
    TRANSACTIONS: 'techstore_transactions',
    SUPPLIER_SUBMISSIONS: 'techstore_supplier_submissions',
    SUPPLIER_PAYMENTS: 'techstore_supplier_payments',
    SETTINGS: 'techstore_settings'
  };

  // Helper untuk membaca dari LocalStorage dengan safe JSON parse
  function getRaw(key, defaultValue) {
    try {
      const data = localStorage.getItem(key);
      if (data === null || data === undefined) return defaultValue;
      return JSON.parse(data);
    } catch (e) {
      console.warn(`[TechStorage] Error reading ${key}:`, e);
      return defaultValue;
    }
  }

  // Helper untuk menulis ke LocalStorage
  function setRaw(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      console.error(`[TechStorage] Error writing ${key}:`, e);
      return false;
    }
  }

  // Generate Unique ID
  function generateId(prefix = 'ID') {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`.toUpperCase();
  }

  // ============================================================================
  // SEED INITIAL DATA (Hanya dijalankan jika data kosong)
  // ============================================================================
  function init() {
    // 1. Akun Demo Default (Admin, Customer, Supplier)
    const existingUsers = getRaw(KEYS.USERS, null);
    if (!existingUsers || !Array.isArray(existingUsers) || existingUsers.length === 0) {
      const defaultUsers = [
        {
          id: 'USR-ADMIN-01',
          username: 'admin',
          email: 'admin@techstore.com',
          password: 'admin123', // Demo purpose
          role: 'admin',
          name: 'Super Administrator',
          phone: '0812-3456-7890',
          address: 'TechStore HQ, Jakarta Pusat',
          createdAt: new Date().toISOString()
        },
        {
          id: 'USR-CUST-01',
          username: 'customer',
          email: 'customer@techstore.com',
          password: 'customer123',
          role: 'customer',
          name: 'Budi Santoso',
          phone: '0812-9876-5432',
          address: 'Jl. Merdeka No. 45, Jakarta Selatan',
          createdAt: new Date().toISOString()
        },
        {
          id: 'USR-SUPP-01',
          username: 'supplier',
          email: 'supplier@techstore.com',
          password: 'supplier123',
          role: 'supplier',
          name: 'Hendra Wijaya',
          companyName: 'PT Nusantara Peripheral Utama',
          phone: '0813-1122-3344',
          address: 'Kawasan Industri Cikarang Blok B4, Bekasi',
          bankName: 'BCA',
          bankAccount: '8270-1928-11',
          bankAccountNumber: '8270-1928-11 a/n PT Nusantara Peripheral Utama',
          bankHolder: 'Hendra Wijaya / PT Nusantara Peripheral Utama',
          createdAt: new Date().toISOString()
        }
      ];
      setRaw(KEYS.USERS, defaultUsers);
    } else {
      // Backfill supplier fields if needed
      let usersUpdated = false;
      existingUsers.forEach(u => {
        if (u.role === 'supplier') {
          if (!u.bankAccountNumber && u.bankAccount) {
            u.bankAccountNumber = u.bankAccount + (u.bankHolder ? ' a/n ' + u.bankHolder : '');
            usersUpdated = true;
          }
          if (!u.bankAccount && u.bankAccountNumber) {
            u.bankAccount = u.bankAccountNumber;
            usersUpdated = true;
          }
        }
      });
      if (usersUpdated) setRaw(KEYS.USERS, existingUsers);
    }

    // 2. Kategori Aksesoris Komputer & Laptop (14 Kategori Terpisah & Lengkap)
    const defaultCategories = [
      { id: 'cat-keyboard', name: 'Keyboard', slug: 'keyboard', icon: 'bi-keyboard', desc: 'Mechanical, Wireless & Ergonomic Gaming Keyboard' },
      { id: 'cat-mouse', name: 'Mouse', slug: 'mouse', icon: 'bi-mouse2', desc: 'Wireless & Ultra-light Gaming Precision Mouse' },
      { id: 'cat-headset', name: 'Headset', slug: 'headset', icon: 'bi-headphones', desc: 'Studio Fidelity & 7.1 Surround Gaming Headset' },
      { id: 'cat-monitor', name: 'Monitor', slug: 'monitor', icon: 'bi-display', desc: 'Monitor Arm Stand, Screenbar LED & Desk Mount' },
      { id: 'cat-webcam', name: 'Webcam', slug: 'webcam', icon: 'bi-camera-video', desc: 'Full HD 1080p & 4K Streaming Web Camera' },
      { id: 'cat-flashdisk', name: 'Flashdisk', slug: 'flashdisk', icon: 'bi-usb-symbol', desc: 'High Speed Dual USB 3.2 Type-C & Type-A Flash Drive' },
      { id: 'cat-ssd', name: 'SSD', slug: 'ssd', icon: 'bi-device-ssd', desc: 'NVMe PCIe 4.0 Internal M.2 & High-Speed Portable SSD' },
      { id: 'cat-hdd', name: 'HDD', slug: 'hdd', icon: 'bi-hdd', desc: 'External Portable & 2.5 Inch SATA Internal Hard Drive' },
      { id: 'cat-ram', name: 'RAM', slug: 'ram', icon: 'bi-memory', desc: 'DDR4 & DDR5 Dual Channel Overclocking RGB Memory' },
      { id: 'cat-stand', name: 'Laptop Stand', slug: 'laptop-stand', icon: 'bi-laptop', desc: 'Ergonomic Foldable Aluminum Laptop & Vertical Dock' },
      { id: 'cat-cooling', name: 'Cooling Pad', slug: 'cooling-pad', icon: 'bi-fan', desc: 'Turbo High-RPM Vacuum Cooler & Multi-Fan Cooling Pad' },
      { id: 'cat-cable', name: 'Kabel dan Connector', slug: 'kabel-connector', icon: 'bi-plugin', desc: 'USB-C Docking Hub, 100W PD Cable, 4K HDMI Braided' },
      { id: 'cat-acc-pc', name: 'Aksesoris Komputer', slug: 'aksesoris-komputer', icon: 'bi-pc-display', desc: 'RGB Gaming Deskmat, Headphone Stand & Cable Organizer' },
      { id: 'cat-acc-laptop', name: 'Aksesoris Laptop', slug: 'aksesoris-laptop', icon: 'bi-briefcase', desc: 'GaN Fast Charger, Protective Laptop Sleeve & Keyboard Cover' }
    ];

    const existingCategories = getRaw(KEYS.CATEGORIES, null);
    const needsCategoryUpgrade = !existingCategories || !Array.isArray(existingCategories) ||
      existingCategories.length < 14 ||
      existingCategories.some(c => c.id === 'cat-ssd-hdd' || c.id === 'cat-accessories');

    if (needsCategoryUpgrade) {
      setRaw(KEYS.CATEGORIES, defaultCategories);
    }

    // 3. Produk Aksesoris Komputer (28 Produk dengan Gambar SVG Spesifik Masing-Masing)
    const defaultProducts = [
      // 1. Keyboard
      {
        id: 'prod-01',
        name: 'Keychron K2 Pro Wireless Mechanical Keyboard',
        categoryId: 'cat-keyboard',
        categoryName: 'Keyboard',
        brand: 'Keychron',
        price: 1599000,
        costPrice: 1250000,
        stock: 22,
        image: 'assets/images/products/keyboard-keychron-k2.jpg',
        fallbackImage: 'assets/images/products/keyboard.svg',
        desc: 'Keyboard mekanikal compact 75% nirkabel Bluetooth 5.1 dan Type-C kabel. Full support QMK/VIA kustomisasi tombol. Switch Gateron G Pro Red hot-swappable dengan RGB backlight.',
        condition: 'Baru',
        sku: 'ACC-KBD-001',
        status: 'active',
        soldCount: 38
      },
      {
        id: 'prod-02',
        name: 'Logitech G915 TKL Tenkeyless Lightspeed Wireless RGB',
        categoryId: 'cat-keyboard',
        categoryName: 'Keyboard',
        brand: 'Logitech',
        price: 2499000,
        costPrice: 1950000,
        stock: 14,
        image: 'assets/images/products/keyboard-logitech-g915.jpg',
        fallbackImage: 'assets/images/products/keyboard.svg',
        desc: 'Keyboard gaming mechanical low-profile nirkabel kelas profesional. Switch GL Tactile dengan daya tahan baterai hingga 40 jam non-stop.',
        condition: 'Baru',
        sku: 'ACC-KBD-002',
        status: 'active',
        soldCount: 19
      },

      // 2. Mouse
      {
        id: 'prod-03',
        name: 'Logitech MX Master 3S Performance Wireless Mouse',
        categoryId: 'cat-mouse',
        categoryName: 'Mouse',
        brand: 'Logitech',
        price: 1649000,
        costPrice: 1320000,
        stock: 35,
        image: 'assets/images/products/mouse-mx-master-3s.jpg',
        fallbackImage: 'assets/images/products/mouse.svg',
        desc: 'Mouse nirkabel ergonomis flagship dengan sensor 8000 DPI Darkfield, roda scroll MagSpeed elektromagnetik, dan klik senyap (quiet click). Konektivitas Bluetooth & Logi Bolt.',
        condition: 'Baru',
        sku: 'ACC-MOU-003',
        status: 'active',
        soldCount: 52
      },
      {
        id: 'prod-04',
        name: 'Razer DeathAdder V3 Pro Ultra-lightweight Gaming',
        categoryId: 'cat-mouse',
        categoryName: 'Mouse',
        brand: 'Razer',
        price: 2199000,
        costPrice: 1750000,
        stock: 18,
        image: 'assets/images/products/mouse-razer-deathadder.jpg',
        fallbackImage: 'assets/images/products/mouse.svg',
        desc: 'Mouse gaming ultra-ringan 63 gram kelas esports dengan Focus Pro 30K Optical Sensor dan Gen-3 Optical Mouse Switches.',
        condition: 'Baru',
        sku: 'ACC-MOU-004',
        status: 'active',
        soldCount: 24
      },

      // 3. Headset
      {
        id: 'prod-05',
        name: 'SteelSeries Arctis Nova 7 Wireless Gaming Headset',
        categoryId: 'cat-headset',
        categoryName: 'Headset',
        brand: 'SteelSeries',
        price: 2799000,
        costPrice: 2200000,
        stock: 15,
        image: 'assets/images/products/headset-arctis-nova7.jpg',
        fallbackImage: 'assets/images/products/headset.svg',
        desc: 'Headset gaming nirkabel simultan 2.4GHz dan Bluetooth. Driver akustik Nova fidelity tinggi, 360 Spatial Audio, ClearCast Gen 2 mic AI Noise Cancelling.',
        condition: 'Baru',
        sku: 'ACC-HDS-005',
        status: 'active',
        soldCount: 31
      },
      {
        id: 'prod-06',
        name: 'HyperX Cloud Alpha Wireless Gaming Headset 300H',
        categoryId: 'cat-headset',
        categoryName: 'Headset',
        brand: 'HyperX',
        price: 2399000,
        costPrice: 1850000,
        stock: 20,
        image: 'assets/images/products/headset-hyperx-cloud.jpg',
        fallbackImage: 'assets/images/products/headset.svg',
        desc: 'Headset gaming nirkabel dengan daya tahan baterai fenomenal hingga 300 jam sekali isi daya. Dual Chamber Drivers 50mm dengan kenyamanan busa memori legendaris.',
        condition: 'Baru',
        sku: 'ACC-HDS-006',
        status: 'active',
        soldCount: 16
      },

      // 4. Monitor
      {
        id: 'prod-07',
        name: 'North Bayou NB-F80 Gas Spring Single Monitor Arm 17-30"',
        categoryId: 'cat-monitor',
        categoryName: 'Monitor',
        brand: 'North Bayou',
        price: 295000,
        costPrice: 210000,
        stock: 48,
        image: 'assets/images/products/monitor-arm-nbf80.jpg',
        fallbackImage: 'assets/images/products/monitor.svg',
        desc: 'Bracket monitor meja gas-spring mekanik untuk layar 17 hingga 30 inci. Beban maksimal 9 kg, VESA 75x75 dan 100x100mm. Rotasi 360 derajat.',
        condition: 'Baru',
        sku: 'ACC-MON-007',
        status: 'active',
        soldCount: 45
      },
      {
        id: 'prod-08',
        name: 'Baseus i-wok Series 3 LED Screenbar Desk Lamp',
        categoryId: 'cat-monitor',
        categoryName: 'Monitor',
        brand: 'Baseus',
        price: 385000,
        costPrice: 275000,
        stock: 40,
        image: 'assets/images/products/monitor-lightbar-baseus.jpg',
        fallbackImage: 'assets/images/products/monitor.svg',
        desc: 'Lampu monitor gantung asimetris anti-silau mata. Temperatur warna 2800K-5500K stepless dimming, touch control magnetik, daya via port USB.',
        condition: 'Baru',
        sku: 'ACC-MON-008',
        status: 'active',
        soldCount: 29
      },

      // 5. Webcam
      {
        id: 'prod-09',
        name: 'Logitech C922 Pro Stream Webcam Full HD 1080p 60fps',
        categoryId: 'cat-webcam',
        categoryName: 'Webcam',
        brand: 'Logitech',
        price: 1350000,
        costPrice: 1020000,
        stock: 24,
        image: 'assets/images/products/webcam-logitech-c922.jpg',
        fallbackImage: 'assets/images/products/webcam.svg',
        desc: 'Webcam streaming populer dengan autofocus kaca presisi tinggi, koreksi pencahayaan otomatis RightLight, dual stereo mic, dan tripod desktop fleksibel.',
        condition: 'Baru',
        sku: 'ACC-CAM-009',
        status: 'active',
        soldCount: 33
      },
      {
        id: 'prod-10',
        name: 'Razer Kiyo Pro Streaming Webcam Adaptive Light Sensor',
        categoryId: 'cat-webcam',
        categoryName: 'Webcam',
        brand: 'Razer',
        price: 1899000,
        costPrice: 1450000,
        stock: 16,
        image: 'assets/images/products/webcam-razer-kiyo.jpg',
        fallbackImage: 'assets/images/products/webcam.svg',
        desc: 'Webcam broadcast USB kelas profesional dengan sensor cahaya adaptif CMOS ultra-sensitif Type 1/2.8 STARVIS. Video HDR tanpa kompresi 1080p 60fps.',
        condition: 'Baru',
        sku: 'ACC-CAM-010',
        status: 'active',
        soldCount: 18
      },

      // 6. Flashdisk
      {
        id: 'prod-11',
        name: 'SanDisk Extreme Pro Dual Drive USB Type-C 256GB',
        categoryId: 'cat-flashdisk',
        categoryName: 'Flashdisk',
        brand: 'SanDisk',
        price: 465000,
        costPrice: 360000,
        stock: 50,
        image: 'assets/images/products/flashdisk-sandisk-extreme.jpg',
        fallbackImage: 'assets/images/products/flashdisk.svg',
        desc: 'Flashdisk dual konektor USB Type-A dan USB Type-C bodi logam premium. Kecepatan baca super kencang hingga 400 MB/s untuk transfer data instan antar laptop dan smartphone.',
        condition: 'Baru',
        sku: 'ACC-FDD-011',
        status: 'active',
        soldCount: 60
      },
      {
        id: 'prod-12',
        name: 'Kingston DataTraveler Max Type-C USB 3.2 Gen 2 512GB',
        categoryId: 'cat-flashdisk',
        categoryName: 'Flashdisk',
        brand: 'Kingston',
        price: 890000,
        costPrice: 690000,
        stock: 32,
        image: 'assets/images/products/flashdisk-kingston-dtmax.jpg',
        fallbackImage: 'assets/images/products/flashdisk.svg',
        desc: 'Flashdisk performa ekstrem rekor kecepatan hingga 1000 MB/s baca dan 900 MB/s tulis berbasis protokol USB 3.2 Gen 2. Casing geser bergaris pelindung konektor.',
        condition: 'Baru',
        sku: 'ACC-FDD-012',
        status: 'active',
        soldCount: 22
      },

      // 7. SSD
      {
        id: 'prod-13',
        name: 'Samsung 980 Pro PCIe 4.0 NVMe M.2 SSD 1TB Heatsink',
        categoryId: 'cat-ssd',
        categoryName: 'SSD',
        brand: 'Samsung',
        price: 1950000,
        costPrice: 1550000,
        stock: 25,
        image: 'assets/images/products/ssd-samsung-980pro.jpg',
        fallbackImage: 'assets/images/products/ssd.svg',
        desc: 'Solid State Drive NVMe internal PCIe Gen 4.0 x4 flagship dengan kecepatan baca hingga 7.000 MB/s. Dilengkapi heatsink aluminium terintegrasi untuk kontrol suhu optimal.',
        condition: 'Baru',
        sku: 'ACC-SSD-013',
        status: 'active',
        soldCount: 41
      },
      {
        id: 'prod-14',
        name: 'SanDisk Extreme Portable SSD V2 1TB Rugged USB 3.2',
        categoryId: 'cat-ssd',
        categoryName: 'SSD',
        brand: 'SanDisk',
        price: 1799000,
        costPrice: 1450000,
        stock: 28,
        image: 'assets/images/products/ssd-sandisk-portable.jpg',
        fallbackImage: 'assets/images/products/ssd.svg',
        desc: 'SSD eksternal portabel tangguh dengan sertifikasi IP65 tahan air dan debu serta proteksi jatuh hingga 2 meter. Kecepatan baca NVMe hingga 1050 MB/s.',
        condition: 'Baru',
        sku: 'ACC-SSD-014',
        status: 'active',
        soldCount: 27
      },

      // 8. HDD
      {
        id: 'prod-15',
        name: 'Seagate BarraCuda 2.5 Inch SATA Internal HDD 2TB 128MB',
        categoryId: 'cat-hdd',
        categoryName: 'HDD',
        brand: 'Seagate',
        price: 950000,
        costPrice: 750000,
        stock: 30,
        image: 'assets/images/products/hdd-seagate-barracuda.jpg',
        fallbackImage: 'assets/images/products/hdd.svg',
        desc: 'Hard disk drive internal 2.5 inci SATA 6Gb/s dengan cache 128MB Multi-Tier Caching. Penyimpanan kapasitas besar yang andal untuk laptop dan PC backup.',
        condition: 'Baru',
        sku: 'ACC-HDD-015',
        status: 'active',
        soldCount: 19
      },
      {
        id: 'prod-16',
        name: 'WD My Passport External Portable HDD 2TB USB 3.2',
        categoryId: 'cat-hdd',
        categoryName: 'HDD',
        brand: 'Western Digital',
        price: 1150000,
        costPrice: 920000,
        stock: 35,
        image: 'assets/images/products/hdd-wd-mypassport.jpg',
        fallbackImage: 'assets/images/products/hdd.svg',
        desc: 'Hard disk eksternal portabel ramping dengan enkripsi perangkat keras AES 256-bit dan software otomatis backup WD Discovery. Koneksi USB 3.2 Gen 1 super cepat.',
        condition: 'Baru',
        sku: 'ACC-HDD-016',
        status: 'active',
        soldCount: 36
      },

      // 9. RAM
      {
        id: 'prod-17',
        name: 'Corsair Vengeance RGB DDR5 32GB (2x16GB) 6000MHz Black',
        categoryId: 'cat-ram',
        categoryName: 'RAM',
        brand: 'Corsair',
        price: 2150000,
        costPrice: 1720000,
        stock: 16,
        image: 'assets/images/products/ram-corsair-vengeance.jpg',
        fallbackImage: 'assets/images/products/ram.svg',
        desc: 'Memori RAM gaming DDR5 performa tinggi dengan pencahayaan RGB dinamis sepuluh zona terintegrasi Corsair iCUE. Dukungan Intel XMP 3.0 dan AMD EXPO.',
        condition: 'Baru',
        sku: 'ACC-RAM-017',
        status: 'active',
        soldCount: 14
      },
      {
        id: 'prod-18',
        name: 'Kingston FURY Beast DDR4 16GB (2x8GB) 3200MHz Low Profile',
        categoryId: 'cat-ram',
        categoryName: 'RAM',
        brand: 'Kingston',
        price: 725000,
        costPrice: 560000,
        stock: 44,
        image: 'assets/images/products/ram-kingston-fury.jpg',
        fallbackImage: 'assets/images/products/ram.svg',
        desc: 'Modul RAM DDR4 dual-channel hemat biaya dengan heatspreader aluminium hitam low-profile. Plug and Play otomatis overclocking pada 3200MHz Intel XMP Ready.',
        condition: 'Baru',
        sku: 'ACC-RAM-018',
        status: 'active',
        soldCount: 48
      },

      // 10. Laptop Stand
      {
        id: 'prod-19',
        name: 'Nillkin ProDesk Adjustable Aluminum Laptop Stand Ergonomic',
        categoryId: 'cat-stand',
        categoryName: 'Laptop Stand',
        brand: 'Nillkin',
        price: 375000,
        costPrice: 260000,
        stock: 38,
        image: 'assets/images/products/stand-nillkin-prodesk.jpg',
        fallbackImage: 'assets/images/products/stand.svg',
        desc: 'Stand dudukan laptop berbahan aluminium kokoh tahan beban hingga 12.5 kg. Desain dual pivot adjustable untuk mengatur ketinggian dan kemiringan demi ergonomi leher.',
        condition: 'Baru',
        sku: 'ACC-STN-019',
        status: 'active',
        soldCount: 39
      },
      {
        id: 'prod-20',
        name: 'UGREEN Vertical Laptop Stand Dual Slot Aluminum Dock',
        categoryId: 'cat-stand',
        categoryName: 'Laptop Stand',
        brand: 'UGREEN',
        price: 289000,
        costPrice: 195000,
        stock: 42,
        image: 'assets/images/products/stand-ugreen-vertical.jpg',
        fallbackImage: 'assets/images/products/stand.svg',
        desc: 'Dudukan laptop vertikal dual-slot hemat tempat meja kerja. Ketebalan slot dapat disetel dengan kunci L dari 12mm hingga 26mm dengan bantalan silikon anti-gores.',
        condition: 'Baru',
        sku: 'ACC-STN-020',
        status: 'active',
        soldCount: 26
      },

      // 11. Cooling Pad
      {
        id: 'prod-21',
        name: 'IETS GT500 Powerful Turbo-Fan Laptop Cooling Pad 5000 RPM',
        categoryId: 'cat-cooling',
        categoryName: 'Cooling Pad',
        brand: 'IETS',
        price: 1050000,
        costPrice: 810000,
        stock: 14,
        image: 'assets/images/products/coolingpad-iets-gt500.jpg',
        fallbackImage: 'assets/images/products/coolingpad.svg',
        desc: 'Cooling pad laptop monster kelas industri dengan kipas turbofan bertenaga 5000 RPM berpenutup busa seal vakum kedap udara. Menurunkan suhu laptop hingga 20 derajat Celsius.',
        condition: 'Baru',
        sku: 'ACC-COL-021',
        status: 'active',
        soldCount: 12
      },
      {
        id: 'prod-22',
        name: 'DeepCool Multi Core X6 Quad Fan Laptop Cooling Pad',
        categoryId: 'cat-cooling',
        categoryName: 'Cooling Pad',
        brand: 'DeepCool',
        price: 395000,
        costPrice: 290000,
        stock: 26,
        image: 'assets/images/products/coolingpad-deepcool-x6.jpg',
        fallbackImage: 'assets/images/products/coolingpad.svg',
        desc: 'Cooling pad 4 kipas dengan teknologi Multi-Core Control Technology (MCT) untuk 4 status kontrol status kipas. Panel jala logam hitam pendinginan maksimal hingga laptop 15.6".',
        condition: 'Baru',
        sku: 'ACC-COL-022',
        status: 'active',
        soldCount: 21
      },

      // 12. Kabel dan Connector
      {
        id: 'prod-23',
        name: 'Anker 555 USB-C Hub 8-in-1 PowerExpand Multi-Port Dock',
        categoryId: 'cat-cable',
        categoryName: 'Kabel dan Connector',
        brand: 'Anker',
        price: 999000,
        costPrice: 780000,
        stock: 30,
        image: 'assets/images/products/cable-anker-hub8in1.jpg',
        fallbackImage: 'assets/images/products/cable.svg',
        desc: 'Docking hub portabel premium dengan port 100W Power Delivery, 4K 60Hz HDMI, 10Gbps USB-C & USB-A data port, gigabit Ethernet LAN, serta pembaca kartu SD/microSD.',
        condition: 'Baru',
        sku: 'ACC-HUB-023',
        status: 'active',
        soldCount: 28
      },
      {
        id: 'prod-24',
        name: 'Baseus Cafule USB-C to USB-C 100W PD Cable 2M Braided',
        categoryId: 'cat-cable',
        categoryName: 'Kabel dan Connector',
        brand: 'Baseus',
        price: 85000,
        costPrice: 52000,
        stock: 95,
        image: 'assets/images/products/cable-baseus-100w.jpg',
        fallbackImage: 'assets/images/products/cable.svg',
        desc: 'Kabel charging dan transfer data berdaya tinggi hingga 100W (20V/5A). Chip smart E-Marker menjamin pengisian daya laptop MacBook dan Windows tetap dingin dan aman.',
        condition: 'Baru',
        sku: 'ACC-KBL-024',
        status: 'active',
        soldCount: 88
      },

      // 13. Aksesoris Komputer
      {
        id: 'prod-25',
        name: 'SteelSeries QcK Prism Cloth XL RGB Gaming Mousepad Desk Mat',
        categoryId: 'cat-acc-pc',
        categoryName: 'Aksesoris Komputer',
        brand: 'SteelSeries',
        price: 890000,
        costPrice: 680000,
        stock: 25,
        image: 'assets/images/products/acc-pc-mousepad-xl.jpg',
        fallbackImage: 'assets/images/products/accessories.svg',
        desc: 'Desk mat ukuran besar 900x400x4mm dengan pencahayaan RGB 2-zona dinamis. Kain tenun mikro mikro legendaris QcK untuk kontrol mouse presisi tinggi.',
        condition: 'Baru',
        sku: 'ACC-APC-025',
        status: 'active',
        soldCount: 30
      },
      {
        id: 'prod-26',
        name: 'Razer Base Station V2 Chroma Headphone Stand USB Hub',
        categoryId: 'cat-acc-pc',
        categoryName: 'Aksesoris Komputer',
        brand: 'Razer',
        price: 990000,
        costPrice: 770000,
        stock: 18,
        image: 'assets/images/products/acc-pc-headphone-stand.jpg',
        fallbackImage: 'assets/images/products/accessories.svg',
        desc: 'Stand headset premium dengan konstruksi aluminium hitam kokoh, pencahayaan Razer Chroma RGB 16.8 juta warna, dan 2 port USB 3.1 SuperSpeed dengan output DAC 7.1.',
        condition: 'Baru',
        sku: 'ACC-APC-026',
        status: 'active',
        soldCount: 15
      },

      // 14. Aksesoris Laptop
      {
        id: 'prod-27',
        name: 'Anker 737 GaNPrime 120W 3-Port Wall Charger',
        categoryId: 'cat-acc-laptop',
        categoryName: 'Aksesoris Laptop',
        brand: 'Anker',
        price: 1199000,
        costPrice: 890000,
        stock: 28,
        image: 'assets/images/products/acc-laptop-gan-charger.jpg',
        fallbackImage: 'assets/images/products/accessories.svg',
        desc: 'Charger dinding GaN (Gallium Nitride) berdaya 120W super ringkas dengan teknologi PowerIQ 4.0 dan ActiveShield 2.0 perlindungan suhu konstan. 2 USB-C + 1 USB-A.',
        condition: 'Baru',
        sku: 'ACC-AL-027',
        status: 'active',
        soldCount: 22
      },
      {
        id: 'prod-28',
        name: 'Tomtoc Defender Protective Laptop Sleeve Case 13-14 Inch',
        categoryId: 'cat-acc-laptop',
        categoryName: 'Aksesoris Laptop',
        brand: 'Tomtoc',
        price: 365000,
        costPrice: 240000,
        stock: 34,
        image: 'assets/images/products/acc-laptop-sleeve-bag.jpg',
        fallbackImage: 'assets/images/products/accessories.svg',
        desc: 'Tas sleeve laptop pelindung kelas militer dengan teknologi bantalan sudut CornerArmor anti-benturan 360 derajat. Bahan kain tahan percikan air dan ritsleting YKK.',
        condition: 'Baru',
        sku: 'ACC-AL-028',
        status: 'active',
        soldCount: 43
      }
    ];

    const existingProducts = getRaw(KEYS.PRODUCTS, null);
    const needsProductUpgrade = !existingProducts || !Array.isArray(existingProducts) ||
      existingProducts.length < 28 ||
      existingProducts.some(p => p.categoryId === 'cat-ssd-hdd' || p.categoryId === 'cat-accessories' || (p.image && p.image.endsWith('.svg')));

    if (needsProductUpgrade) {
      setRaw(KEYS.PRODUCTS, defaultProducts);
    }

    // 4. Sample Transaksi Customer Awal (Untuk demo grafik & laporan)
    const existingTransactions = getRaw(KEYS.TRANSACTIONS, null);
    if (!existingTransactions || existingTransactions.length === 0) {
      const defaultTransactions = [
        {
          id: 'TRX-20261114-0001',
          invoiceCode: 'INV-CUST-20261114-001',
          userId: 'USR-CUST-01',
          recipientName: 'Budi Santoso',
          recipientPhone: '0812-9876-5432',
          shippingAddress: 'Jl. Merdeka No. 45, Jakarta Selatan',
          courier: 'JNE Regular',
          shippingCost: 20000,
          subtotal: 1649000,
          discount: 0,
          grandTotal: 1669000,
          paymentMethod: 'Bank Transfer (BCA)',
          paymentStatus: 'paid',
          status: 'completed',
          items: [
            { productId: 'prod-03', name: 'Logitech MX Master 3S Performance Wireless Mouse', price: 1649000, quantity: 1, subtotal: 1649000 }
          ],
          createdAt: new Date(Date.now() - 86400000 * 2).toISOString()
        },
        {
          id: 'TRX-20261115-0002',
          invoiceCode: 'INV-CUST-20261115-002',
          userId: 'USR-CUST-01',
          recipientName: 'Budi Santoso',
          recipientPhone: '0812-9876-5432',
          shippingAddress: 'Jl. Merdeka No. 45, Jakarta Selatan',
          courier: 'SiCepat Best',
          shippingCost: 25000,
          subtotal: 1974000,
          discount: 0,
          grandTotal: 1999000,
          paymentMethod: 'QRIS (Simulasi Instan)',
          paymentStatus: 'paid',
          status: 'shipped',
          items: [
            { productId: 'prod-01', name: 'Keychron K2 Pro Wireless Mechanical Keyboard', price: 1599000, quantity: 1, subtotal: 1599000 },
            { productId: 'prod-14', name: 'Nillkin ProDesk Adjustable Aluminum Laptop Stand', price: 375000, quantity: 1, subtotal: 375000 }
          ],
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      setRaw(KEYS.TRANSACTIONS, defaultTransactions);
    }

    // 5. Sample Pengajuan Supplier Awal (Mencakup variasi 8 status penawaran)
    const existingSubmissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, null);
    if (!existingSubmissions || existingSubmissions.length === 0) {
      const defaultSubmissions = [
        {
          id: 'SUB-20261116-0001',
          supplierId: 'USR-SUPP-01',
          supplierName: 'Hendra Wijaya',
          companyName: 'PT Nusantara Peripheral Utama',
          phone: '0813-1122-3344',
          email: 'supplier@techstore.com',
          itemName: 'Razer BlackShark V2 Pro Wireless Gaming Headset',
          categoryId: 'cat-headset',
          categoryName: 'Headset',
          brand: 'Razer',
          condition: 'Baru',
          quantity: 15,
          askingPrice: 1650000,
          offerPrice: 1500000,
          status: 'Negosiasi', // Status 3
          description: 'Kondisi barang 100% Brand New In Box (BNIB) bergaransi resmi distributor 2 tahun. Siap kirim dari gudang Cikarang.',
          image: 'assets/images/products/headset.jpg',
          adminNotes: 'Kami tawar Rp 1.500.000/unit untuk pengambilan borongan 15 unit.',
          supplierNotes: 'Harga grosir distributor, segel pabrik aman.',
          createdAt: new Date(Date.now() - 86400000 * 3).toISOString()
        },
        {
          id: 'SUB-20261117-0002',
          supplierId: 'USR-SUPP-01',
          supplierName: 'Hendra Wijaya',
          companyName: 'PT Nusantara Peripheral Utama',
          phone: '0813-1122-3344',
          email: 'supplier@techstore.com',
          itemName: 'Corsair K70 RGB PRO Mechanical Gaming Keyboard',
          categoryId: 'cat-keyboard',
          categoryName: 'Keyboard',
          brand: 'Corsair',
          condition: 'Baru',
          quantity: 20,
          askingPrice: 1800000,
          offerPrice: 1700000,
          status: 'Sudah Dibayar', // Status 8
          description: 'Cherry MX Red Switches, layout ANSI US, PBT double-shot keycaps.',
          image: 'assets/images/products/keyboard.jpg',
          adminNotes: 'Barang diterima lengkap dan pembayaran ditransfer lunas.',
          supplierNotes: 'Terima kasih atas kerjasamanya.',
          targetProductId: 'prod-01',
          paymentAmount: 34000000,
          paidAt: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date(Date.now() - 86400000 * 5).toISOString()
        },
        {
          id: 'SUB-20261117-0003',
          supplierId: 'USR-SUPP-01',
          supplierName: 'Hendra Wijaya',
          companyName: 'PT Nusantara Peripheral Utama',
          phone: '0813-1122-3344',
          email: 'supplier@techstore.com',
          itemName: 'Elgato Stream Deck MK.2 White Studio Controller',
          categoryId: 'cat-accessories',
          categoryName: 'Aksesoris Lainnya',
          brand: 'Elgato',
          condition: 'Baru',
          quantity: 10,
          askingPrice: 1950000,
          offerPrice: null,
          status: 'Menunggu Review', // Status 1
          description: '15 tombol LCD kustomisasi stream, unit baru segel plastik.',
          image: 'assets/images/products/accessories.jpg',
          adminNotes: '',
          supplierNotes: 'Stok terbatas sisa 10 unit.',
          createdAt: new Date().toISOString()
        }
      ];
      setRaw(KEYS.SUPPLIER_SUBMISSIONS, defaultSubmissions);
    }

    // 6. Sample Supplier Payments (Pembelian / Payout)
    const existingPayments = getRaw(KEYS.SUPPLIER_PAYMENTS, null);
    if (!existingPayments || existingPayments.length === 0) {
      const defaultPayments = [
        {
          id: 'PAY-SUPP-20261115-01',
          submissionId: 'SUB-20261117-0002',
          supplierId: 'USR-SUPP-01',
          companyName: 'PT Nusantara Peripheral Utama',
          itemName: 'Corsair K70 RGB PRO Mechanical Gaming Keyboard (20 unit)',
          amount: 34000000,
          method: 'Bank Transfer (BCA)',
          bankName: 'BCA',
          bankAccount: '8270-1928-11',
          bankHolder: 'Hendra Wijaya / PT Nusantara Peripheral',
          status: 'paid',
          notes: 'Pelunasan PO pengadaan 20 unit keyboard',
          paidAt: new Date(Date.now() - 86400000).toISOString(),
          createdAt: new Date(Date.now() - 86400000).toISOString()
        }
      ];
      setRaw(KEYS.SUPPLIER_PAYMENTS, defaultPayments);
    }
  }

  // ============================================================================
  // USER & AUTHENTICATION METHODS
  // ============================================================================
  function getUsers() {
    return getRaw(KEYS.USERS, []);
  }

  function registerUser(userData) {
    const users = getUsers();
    const emailLower = (userData.email || '').trim().toLowerCase();
    const userLower = (userData.username || '').trim().toLowerCase();

    // Cek duplikasi email atau username
    const exists = users.some(u => 
      u.email.toLowerCase() === emailLower || 
      (u.username && u.username.toLowerCase() === userLower)
    );

    if (exists) {
      return { success: false, message: 'Email atau username tersebut sudah terdaftar.' };
    }

    const newUser = {
      id: generateId(userData.role === 'supplier' ? 'USR-SUPP' : 'USR-CUST'),
      username: userData.username || emailLower.split('@')[0],
      email: emailLower,
      password: userData.password,
      role: userData.role || 'customer',
      name: userData.name || 'Pengguna',
      phone: userData.phone || '',
      address: userData.address || '',
      companyName: userData.companyName || '',
      bankName: userData.bankName || 'BCA',
      bankAccount: userData.bankAccountNumber || userData.bankAccount || '',
      bankAccountNumber: userData.bankAccountNumber || userData.bankAccount || '',
      bankHolder: userData.bankHolder || userData.name,
      createdAt: new Date().toISOString()
    };

    users.push(newUser);
    setRaw(KEYS.USERS, users);
    return { success: true, user: newUser };
  }

  function login(usernameOrEmail, password) {
    const users = getUsers();
    const query = (usernameOrEmail || '').trim().toLowerCase();

    const user = users.find(u => 
      (u.email.toLowerCase() === query || (u.username && u.username.toLowerCase() === query)) &&
      u.password === password
    );

    if (!user) {
      return { success: false, message: 'Username/Email atau Password salah.' };
    }

    // Simpan session login aktif
    setRaw(KEYS.SESSION, user);
    return { success: true, user: user };
  }

  function getSession() {
    return getRaw(KEYS.SESSION, null);
  }

  function logout() {
    localStorage.removeItem(KEYS.SESSION);
    return true;
  }

  function updateProfile(userId, updateData) {
    const users = getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index === -1) return { success: false, message: 'User tidak ditemukan' };

    users[index] = { ...users[index], ...updateData };
    setRaw(KEYS.USERS, users);

    // Update active session if it is current user
    const session = getSession();
    if (session && session.id === userId) {
      setRaw(KEYS.SESSION, users[index]);
    }

    return { success: true, user: users[index] };
  }

  // ============================================================================
  // CATEGORIES & PRODUCTS METHODS
  // ============================================================================
  function getCategories() {
    return getRaw(KEYS.CATEGORIES, []);
  }

  function getCategoryById(id) {
    return getCategories().find(c => c.id === id || c.slug === id);
  }

  function addCategory(catData) {
    const categories = getCategories();
    const newCat = {
      id: `cat-${Date.now().toString(36)}`,
      name: catData.name,
      slug: catData.slug || catData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
      icon: catData.icon || 'bi-tags',
      desc: catData.desc || ''
    };
    categories.push(newCat);
    setRaw(KEYS.CATEGORIES, categories);
    return newCat;
  }

  function updateCategory(id, catData) {
    const categories = getCategories();
    const idx = categories.findIndex(c => c.id === id);
    if (idx !== -1) {
      categories[idx] = { ...categories[idx], ...catData };
      setRaw(KEYS.CATEGORIES, categories);
      return categories[idx];
    }
    return null;
  }

  function deleteCategory(id) {
    let categories = getCategories();
    categories = categories.filter(c => c.id !== id);
    setRaw(KEYS.CATEGORIES, categories);
    return true;
  }

  function getProducts(options = {}) {
    let products = getRaw(KEYS.PRODUCTS, []);

    if (options.categoryId) {
      products = products.filter(p => p.categoryId === options.categoryId);
    }
    if (options.search) {
      const q = options.search.toLowerCase().trim();
      products = products.filter(p => 
        p.name.toLowerCase().includes(q) || 
        p.brand?.toLowerCase().includes(q) ||
        p.desc?.toLowerCase().includes(q)
      );
    }
    if (options.sortBy) {
      if (options.sortBy === 'price_asc') products.sort((a, b) => a.price - b.price);
      else if (options.sortBy === 'price_desc') products.sort((a, b) => b.price - a.price);
      else if (options.sortBy === 'name_asc') products.sort((a, b) => a.name.localeCompare(b.name));
      else if (options.sortBy === 'stock_desc') products.sort((a, b) => b.stock - a.stock);
    }
    return products;
  }

  function getProductById(id) {
    return getProducts().find(p => p.id === id);
  }

  function addProduct(prodData) {
    const products = getProducts();
    const newProd = {
      id: generateId('PRD'),
      name: prodData.name,
      categoryId: prodData.categoryId || 'cat-accessories',
      categoryName: prodData.categoryName || 'Aksesoris',
      brand: prodData.brand || 'TechStore',
      price: Number(prodData.price) || 0,
      costPrice: Number(prodData.costPrice) || Math.round((Number(prodData.price) || 0) * 0.75),
      stock: Number(prodData.stock) || 0,
      image: prodData.image || 'assets/images/products/default.svg',
      fallbackImage: prodData.fallbackImage || '',
      desc: prodData.desc || '',
      condition: prodData.condition || 'Baru',
      sku: prodData.sku || `SKU-${Date.now().toString().slice(-6)}`,
      status: 'active',
      soldCount: 0
    };
    products.unshift(newProd);
    setRaw(KEYS.PRODUCTS, products);
    return newProd;
  }

  function updateProduct(id, prodData) {
    const products = getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...prodData };
      setRaw(KEYS.PRODUCTS, products);
      return products[idx];
    }
    return null;
  }

  function deleteProduct(id) {
    let products = getProducts();
    products = products.filter(p => p.id !== id);
    setRaw(KEYS.PRODUCTS, products);
    return true;
  }

  function updateProductStock(id, delta) {
    const products = getProducts();
    const idx = products.findIndex(p => p.id === id);
    if (idx !== -1) {
      products[idx].stock = Math.max(0, (products[idx].stock || 0) + delta);
      setRaw(KEYS.PRODUCTS, products);
      return products[idx];
    }
    return null;
  }

  // ============================================================================
  // CART METHODS
  // ============================================================================
  function getCart() {
    return getRaw(KEYS.CART, []);
  }

  function getCartDetailed() {
    const cart = getCart();
    const products = getProducts();
    return cart.map(item => {
      const product = products.find(p => p.id === item.productId) || {
        id: item.productId,
        name: 'Produk Telah Dihapus',
        price: 0,
        stock: 0,
        image: 'assets/images/products/default.jpg'
      };
      const q = Number(item.quantity || item.qty) || 1;
      const total = (product.price || 0) * q;
      return {
        ...item,
        productId: item.productId,
        product,
        quantity: q,
        qty: q,
        subtotal: total,
        itemTotal: total
      };
    });
  }

  function addToCart(productId, quantity = 1) {
    const product = getProductById(productId);
    if (!product) return { success: false, message: 'Produk tidak ditemukan.' };
    if (product.stock <= 0) return { success: false, message: 'Stok produk ini sedang habis.' };

    const cart = getCart();
    const existing = cart.find(c => c.productId === productId);

    if (existing) {
      if (existing.quantity + quantity > product.stock) {
        return { success: false, message: `Maksimal kuantitas adalah stok yang tersedia (${product.stock} unit).` };
      }
      existing.quantity += quantity;
    } else {
      cart.push({ productId, quantity: Math.min(quantity, product.stock) });
    }

    setRaw(KEYS.CART, cart);
    return { success: true, count: getCartCount() };
  }

  function updateCartQty(productId, quantity) {
    let cart = getCart();
    const product = getProductById(productId);
    if (quantity <= 0) {
      return removeFromCart(productId);
    }
    const item = cart.find(c => c.productId === productId);
    if (item) {
      item.quantity = Math.min(quantity, product ? product.stock : 99);
      setRaw(KEYS.CART, cart);
    }
    return { success: true };
  }

  function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(c => c.productId !== productId);
    setRaw(KEYS.CART, cart);
    return { success: true };
  }

  function clearCart() {
    setRaw(KEYS.CART, []);
  }

  function getCartCount() {
    const cart = getCart();
    return cart.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }

  // ============================================================================
  // SETTINGS & SYSTEM CONFIGURATION
  // ============================================================================
  function getSettings() {
    return getRaw(KEYS.SETTINGS, {
      paymentTimeoutHours: 24, // Default 24 jam batas waktu pembayaran
      siteName: 'TECHSTORE',
      bankBCA: '88708 2026 8800',
      bankMandiri: '9000 0145 2026',
      bankBRI: '0341 0100 2026 501',
      bankBNI: '0821 2026 8800'
    });
  }

  function updateSettings(newSettings) {
    const current = getSettings();
    const merged = { ...current, ...newSettings };
    setRaw(KEYS.SETTINGS, merged);
    return merged;
  }

  function getPaymentTimeoutHours() {
    const s = getSettings();
    return Number(s.paymentTimeoutHours) || 24;
  }

  // ============================================================================
  // CHECK & AUTO-CANCEL EXPIRED ORDERS (BATAS WAKTU PEMBAYARAN HABIS)
  // ============================================================================
  function checkAndAutoCancelExpiredOrders() {
    const rawList = getRaw(KEYS.TRANSACTIONS, []);
    let modified = false;
    let cancelledCount = 0;
    const now = Date.now();

    rawList.forEach(t => {
      // Periksa pesanan yang belum dibayar
      const isUnpaid = t.status === 'Menunggu Pembayaran' || t.status === 'Pending' || t.status === 'pending' || (t.paymentStatus === 'pending' && !['Diproses', 'Dikirim', 'Selesai', 'Dibatalkan', 'Dibatalkan oleh Pembeli', 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis'].includes(t.status));

      if (isUnpaid && t.paymentExpiry) {
        const expiryMs = new Date(t.paymentExpiry).getTime();
        if (now > expiryMs) {
          // Waktu pembayaran habis -> Batalkan otomatis
          t.status = 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis';
          t.paymentStatus = 'expired';
          t.cancellationReason = 'Batas Waktu Pembayaran Habis';
          t.cancelReason = 'Batas Waktu Pembayaran Habis';
          t.cancelledBy = 'Sistem Otomatis';
          t.cancelledAt = new Date().toISOString();
          modified = true;
          cancelledCount++;

          // Kembalikan stok produk ke etalase secara otomatis
          if (t.items && Array.isArray(t.items)) {
            t.items.forEach(it => {
              const pid = it.productId || it.id;
              const qty = Number(it.quantity || it.qty || 1);
              updateProductStock(pid, qty);
              const prod = getProductById(pid);
              if (prod) {
                updateProduct(prod.id, { soldCount: Math.max(0, (prod.soldCount || 0) - qty) });
              }
            });
          }
        }
      }
    });

    if (modified) {
      setRaw(KEYS.TRANSACTIONS, rawList);
    }
    return cancelledCount;
  }

  // ============================================================================
  // MANUAL CANCEL ORDER (DIBATALKAN OLEH PEMBELI)
  // ============================================================================
  function cancelOrder(id, reason = 'Dibatalkan oleh Pembeli', cancelledBy = 'Customer') {
    checkAndAutoCancelExpiredOrders();
    const rawList = getRaw(KEYS.TRANSACTIONS, []);
    const idx = rawList.findIndex(t => t.id === id || t.invoiceCode === id || t.invoiceNumber === id);
    if (idx === -1) {
      return { success: false, message: 'Pesanan tidak ditemukan.' };
    }

    const order = rawList[idx];
    const isCancellable = order.status === 'Menunggu Pembayaran' || order.status === 'Pending' || order.status === 'pending';

    if (!isCancellable) {
      return {
        success: false,
        message: 'Pesanan tidak dapat dibatalkan karena sudah dibayar atau telah diproses.'
      };
    }

    const statusName = (cancelledBy === 'System' || cancelledBy === 'Sistem (Otomatis)')
      ? 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis'
      : 'Dibatalkan oleh Pembeli';

    order.status = statusName;
    order.paymentStatus = 'cancelled';
    order.cancellationReason = reason || (cancelledBy === 'Customer' || cancelledBy === 'Pembeli' ? 'Dibatalkan oleh Pembeli' : 'Batas Waktu Pembayaran Habis');
    order.cancelReason = order.cancellationReason;
    order.cancelledBy = cancelledBy;
    order.cancelledAt = new Date().toISOString();

    // Kembalikan stok produk ke inventaris secara otomatis
    if (order.items && Array.isArray(order.items)) {
      order.items.forEach(it => {
        const pid = it.productId || it.id;
        const qty = Number(it.quantity || it.qty || 1);
        updateProductStock(pid, qty);
        const prod = getProductById(pid);
        if (prod) {
          updateProduct(prod.id, { soldCount: Math.max(0, (prod.soldCount || 0) - qty) });
        }
      });
    }

    rawList[idx] = order;
    setRaw(KEYS.TRANSACTIONS, rawList);

    return {
      success: true,
      message: 'Pesanan berhasil dibatalkan dan stok produk telah dikembalikan.',
      order
    };
  }

  // ============================================================================
  // PAY ORDER / CONFIRM PAYMENT
  // ============================================================================
  function payTransaction(id, method = '') {
    checkAndAutoCancelExpiredOrders();
    const rawList = getRaw(KEYS.TRANSACTIONS, []);
    const idx = rawList.findIndex(t => t.id === id || t.invoiceCode === id || t.invoiceNumber === id);
    if (idx === -1) {
      return { success: false, message: 'Pesanan tidak ditemukan.' };
    }

    const order = rawList[idx];
    if (order.status.includes('Dibatalkan')) {
      return { success: false, message: 'Pesanan sudah dibatalkan dan tidak dapat dibayar kembali.' };
    }

    order.status = 'Sedang Diproses';
    order.paymentStatus = 'paid';
    order.paidAt = new Date().toISOString();
    if (method) order.paymentMethod = method;

    rawList[idx] = order;
    setRaw(KEYS.TRANSACTIONS, rawList);
    return { success: true, message: 'Pembayaran berhasil dikonfirmasi.', order };
  }


  // ============================================================================
  // CUSTOMER TRANSACTIONS & CHECKOUT
  // ============================================================================
  function getTransactions(userId = null) {
    checkAndAutoCancelExpiredOrders();
    let list = getRaw(KEYS.TRANSACTIONS, []);
    if (userId) {
      list = list.filter(t => t.userId === userId);
    }
    list = list.map(t => {
      const inv = t.invoiceNumber || t.invoiceCode || t.id;
      const tot = Number(t.grandTotal !== undefined ? t.grandTotal : t.totalAmount) || 0;
      const d = t.date || t.createdAt || new Date().toISOString();
      return {
        ...t,
        invoiceNumber: inv,
        invoiceCode: inv,
        grandTotal: tot,
        totalAmount: tot,
        date: d,
        createdAt: d,
        customerName: t.customerName || t.recipientName || 'Customer',
        customerPhone: t.customerPhone || t.recipientPhone || '-',
        shippingAddress: t.shippingAddress || '-'
      };
    });
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  function getTransactionById(id) {
    return getTransactions().find(t => t.id === id || t.invoiceCode === id);
  }

  function createTransaction(orderData) {
    let cartItems = getCartDetailed();
    if (cartItems.length === 0 && orderData && orderData.items && orderData.items.length > 0) {
      cartItems = orderData.items.map(it => {
        const prod = getProductById(it.productId || it.id) || { name: it.name, price: it.price, image: it.image };
        const q = Number(it.quantity || it.qty || 1);
        const p = Number(it.price || prod.price || 0);
        return {
          productId: it.productId || it.id,
          product: prod,
          quantity: q,
          qty: q,
          subtotal: it.subtotal || (p * q)
        };
      });
    }

    if (cartItems.length === 0) {
      return { success: false, message: 'Keranjang belanja kosong.' };
    }

    const subtotal = cartItems.reduce((acc, it) => acc + (it.subtotal || ((it.product?.price || 0) * (it.quantity || 1))), 0);
    const shippingCost = Number(orderData.shippingCost) || 20000;
    const discount = Number(orderData.discount) || 0;
    const grandTotal = subtotal + shippingCost - discount;

    const trxId = generateId('TRX');
    const invoiceNum = generateId('INV-CUST');

    // Kurangi stok produk
    cartItems.forEach(it => {
      updateProductStock(it.productId, -it.quantity);
      // Tambah soldCount
      const prod = getProductById(it.productId);
      if (prod) {
        updateProduct(prod.id, { soldCount: (prod.soldCount || 0) + it.quantity });
      }
    });

        const timeoutHours = getPaymentTimeoutHours();
    const createdAtDate = new Date();
    const paymentExpiryDate = new Date(createdAtDate.getTime() + timeoutHours * 3600 * 1000);

    const newTransaction = {
      id: trxId,
      invoiceCode: invoiceNum,
      invoiceNumber: invoiceNum,
      userId: orderData.userId || 'GUEST',
      customerName: orderData.customerName || orderData.recipientName || 'Customer',
      recipientName: orderData.recipientName || orderData.customerName || 'Customer',
      customerPhone: orderData.customerPhone || orderData.recipientPhone || '-',
      recipientPhone: orderData.recipientPhone || orderData.customerPhone || '-',
      shippingAddress: orderData.shippingAddress || '-',
      courier: orderData.courier || 'JNE Regular',
      shippingCost,
      subtotal,
      discount,
      grandTotal,
      totalAmount: grandTotal,
      paymentMethod: orderData.paymentMethod || 'Transfer Bank BCA',
      paymentStatus: 'pending',
      status: 'Menunggu Pembayaran',
      paymentExpiry: paymentExpiryDate.toISOString(),
      paymentExpiryTimestamp: paymentExpiryDate.getTime(),
      timeoutHours: timeoutHours,
      items: cartItems.map(it => ({
        productId: it.productId,
        name: it.product?.name || it.name || 'Aksesoris',
        price: Number(it.product?.price || it.price || 0),
        quantity: Number(it.quantity || it.qty || 1),
        qty: Number(it.quantity || it.qty || 1),
        image: it.product?.image || it.image || 'assets/images/products/acc-pc-mousepad-xl.jpg',
        subtotal: Number(it.subtotal || ((it.product?.price || it.price || 0) * (it.quantity || it.qty || 1)))
      })),
      notes: orderData.notes || '',
      cancelReason: '',
      cancellationReason: '',
      cancelledBy: '',
      cancelledAt: null,
      paidAt: null,
      createdAt: createdAtDate.toISOString(),
      date: createdAtDate.toISOString()
    };

    const transactions = getRaw(KEYS.TRANSACTIONS, []);
    transactions.unshift(newTransaction);
    setRaw(KEYS.TRANSACTIONS, transactions);

    // Kosongkan keranjang
    clearCart();

    return { success: true, transaction: newTransaction, ...newTransaction };
  }

  function updateTransactionStatus(id, newStatus) {
    const transactions = getRaw(KEYS.TRANSACTIONS, []);
    const idx = transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      transactions[idx].status = newStatus;
      setRaw(KEYS.TRANSACTIONS, transactions);
      return transactions[idx];
    }
    return null;
  }

  function updatePaymentStatus(id, paymentStatus) {
    const transactions = getRaw(KEYS.TRANSACTIONS, []);
    const idx = transactions.findIndex(t => t.id === id);
    if (idx !== -1) {
      transactions[idx].paymentStatus = paymentStatus;
      if (paymentStatus === 'paid' && transactions[idx].status === 'pending') {
        transactions[idx].status = 'processing';
      }
      setRaw(KEYS.TRANSACTIONS, transactions);
      return transactions[idx];
    }
    return null;
  }

  // ============================================================================
  // SUPPLIER SUBMISSIONS & PROCUREMENT (8 STATUSES)
  // 1. Menunggu Review
  // 2. Sedang Ditinjau
  // 3. Negosiasi
  // 4. Disetujui
  // 5. Ditolak
  // 6. Barang Diterima
  // 7. Menunggu Pembayaran
  // 8. Sudah Dibayar
  // ============================================================================
  const SUPPLIER_STATUSES = [
    'Menunggu Review',
    'Sedang Ditinjau',
    'Negosiasi',
    'Disetujui',
    'Ditolak',
    'Barang Diterima',
    'Menunggu Pembayaran',
    'Sudah Dibayar'
  ];

  function getSupplierSubmissions(supplierId = null) {
    let list = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    if (supplierId) {
      list = list.filter(s => s.supplierId === supplierId);
    }
    list = list.map(s => {
      const name = s.productName || s.itemName || 'Aksesoris Komputer';
      const q = Number(s.qty !== undefined ? s.qty : s.quantity) || 1;
      const ask = Number(s.offeredPrice !== undefined ? s.offeredPrice : s.askingPrice) || 0;
      const fin = Number(s.finalPrice !== undefined ? s.finalPrice : (s.offerPrice !== undefined && s.offerPrice !== null ? s.offerPrice : ask)) || ask;
      return {
        ...s,
        productName: name,
        itemName: name,
        qty: q,
        quantity: q,
        offeredPrice: ask,
        askingPrice: ask,
        finalPrice: fin,
        offerPrice: fin,
        supplierPhone: s.supplierPhone || s.phone || '-',
        companyName: s.companyName || s.supplierName || 'Mitra Supplier'
      };
    });
    return list.sort((a, b) => new Date(b.createdAt || b.date) - new Date(a.createdAt || a.date));
  }

  function getSubmissionById(id) {
    return getSupplierSubmissions().find(s => s.id === id);
  }

  function createSupplierSubmission(data) {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const subId = generateId('SUB');

    const name = data.productName || data.itemName || 'Aksesoris Komputer';
    const q = Number(data.qty !== undefined ? data.qty : data.quantity) || 1;
    const price = Number(data.offeredPrice !== undefined ? data.offeredPrice : data.askingPrice) || 0;

    const newSub = {
      id: subId,
      supplierId: data.supplierId,
      supplierName: data.supplierName || 'Mitra Supplier',
      companyName: data.companyName || data.supplierName || 'Perusahaan Supplier',
      phone: data.supplierPhone || data.phone || '-',
      email: data.email || '-',
      bankName: data.bankName || 'BCA',
      bankAccountNumber: data.bankAccountNumber || '-',
      itemName: name,
      productName: name,
      categoryId: data.categoryId || 'cat-accessories',
      categoryName: data.categoryName || 'Aksesoris',
      brand: data.brand || 'TechStore',
      warranty: data.warranty || '1 Tahun',
      condition: data.condition || 'Baru',
      quantity: q,
      qty: q,
      askingPrice: price,
      offeredPrice: price,
      finalPrice: Number(data.finalPrice) || price,
      offerPrice: Number(data.offerPrice) || price,
      status: data.status || 'Menunggu Review',
      specs: data.specs || data.description || '',
      description: data.specs || data.description || '',
      image: data.image || 'assets/images/products/default.svg',
      adminNotes: data.adminNotes || '',
      supplierNotes: data.notes || data.supplierNotes || '',
      createdAt: new Date().toISOString()
    };

    submissions.unshift(newSub);
    setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);
    return { success: true, submission: newSub };
  }

  function updateSubmissionStatus(id, newStatus, offerPrice = null, adminNotes = '') {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const idx = submissions.findIndex(s => s.id === id);
    if (idx !== -1) {
      submissions[idx].status = newStatus;
      if (offerPrice !== null && offerPrice !== undefined) {
        submissions[idx].offerPrice = Number(offerPrice);
      }
      if (adminNotes) {
        submissions[idx].adminNotes = adminNotes;
      }
      submissions[idx].updatedAt = new Date().toISOString();
      setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);
      return submissions[idx];
    }
    return null;
  }

  function supplierRespondOffer(id, accept, supplierNotes = '') {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const idx = submissions.findIndex(s => s.id === id);
    if (idx !== -1) {
      // Jika setuju -> Disetujui, jika tolak -> Ditolak
      const nextStatus = accept ? 'Disetujui' : 'Ditolak';
      submissions[idx].status = nextStatus;
      if (supplierNotes) {
        submissions[idx].supplierNotes = supplierNotes;
      }
      submissions[idx].updatedAt = new Date().toISOString();
      setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);
      return { success: true, submission: submissions[idx] };
    }
    return { success: false, message: 'Pengajuan tidak ditemukan' };
  }

  function confirmGoodsReceived(id, targetProductId = null) {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const idx = submissions.findIndex(s => s.id === id);
    if (idx !== -1) {
      const sub = submissions[idx];
      // Status berubah jadi Barang Diterima
      sub.status = 'Barang Diterima';
      sub.receivedAt = new Date().toISOString();

      // Tambah stok ke produk yang dipilih atau buat produk baru
      if (targetProductId) {
        updateProductStock(targetProductId, sub.quantity);
        sub.targetProductId = targetProductId;
      } else {
        // Buat produk baru otomatis di katalog
        const effectiveUnitCost = sub.offerPrice || sub.askingPrice;
        const retailPrice = Math.round(effectiveUnitCost * 1.3); // Margin 30%
        const createdProd = addProduct({
          name: sub.itemName,
          categoryId: sub.categoryId,
          categoryName: sub.categoryName,
          brand: sub.brand,
          price: retailPrice,
          costPrice: effectiveUnitCost,
          stock: sub.quantity,
          image: sub.image,
          desc: sub.description,
          condition: sub.condition
        });
        sub.targetProductId = createdProd.id;
      }

      setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);
      return { success: true, submission: sub };
    }
    return { success: false, message: 'Pengajuan tidak ditemukan' };
  }

  function settleSupplierPayment(id, paymentData = {}) {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const idx = submissions.findIndex(s => s.id === id);
    if (idx !== -1) {
      const sub = submissions[idx];
      sub.status = 'Sudah Dibayar'; // Status 8
      sub.paidAt = new Date().toISOString();

      const unitPrice = sub.offerPrice || sub.askingPrice;
      const totalAmount = unitPrice * sub.quantity;

      // Catat ke daftar pembayaran supplier
      const payments = getRaw(KEYS.SUPPLIER_PAYMENTS, []);
      const payRecord = {
        id: generateId('PAY-SUPP'),
        submissionId: sub.id,
        supplierId: sub.supplierId,
        companyName: sub.companyName,
        itemName: `${sub.itemName} (${sub.quantity} unit)`,
        amount: totalAmount,
        method: paymentData.method || 'Bank Transfer (BCA)',
        bankName: paymentData.bankName || 'BCA',
        bankAccount: paymentData.bankAccount || '-',
        bankHolder: paymentData.bankHolder || sub.companyName,
        status: 'paid',
        notes: paymentData.notes || `Pelunasan pengadaan ${sub.itemName}`,
        paidAt: new Date().toISOString(),
        createdAt: new Date().toISOString()
      };

      payments.unshift(payRecord);
      setRaw(KEYS.SUPPLIER_PAYMENTS, payments);
      setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);

      return { success: true, payment: payRecord };
    }
    return { success: false, message: 'Pengajuan tidak ditemukan' };
  }

  function getSupplierPayments(supplierId = null) {
    let list = getRaw(KEYS.SUPPLIER_PAYMENTS, []);
    if (supplierId) {
      list = list.filter(p => p.supplierId === supplierId);
    }
    return list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  }

  // ============================================================================
  // FINANCIAL REPORTS & ANALYTICS (REAL DYNAMIC AGGREGATION)
  // ============================================================================
  function getFinancialReport(filterPeriod = 'all') {
    const transactions = getTransactions();
    const supplierPayments = getSupplierPayments();

    let filteredTrx = [...transactions];
    let filteredPay = [...supplierPayments];

    const now = new Date();
    if (filterPeriod === 'daily') {
      const todayStr = now.toISOString().split('T')[0];
      filteredTrx = filteredTrx.filter(t => t.createdAt && t.createdAt.startsWith(todayStr));
      filteredPay = filteredPay.filter(p => p.paidAt && p.paidAt.startsWith(todayStr));
    } else if (filterPeriod === 'weekly') {
      const oneWeekAgo = new Date(now.getTime() - 7 * 86400000);
      filteredTrx = filteredTrx.filter(t => new Date(t.createdAt) >= oneWeekAgo);
      filteredPay = filteredPay.filter(p => new Date(p.paidAt) >= oneWeekAgo);
    } else if (filterPeriod === 'monthly') {
      const thisMonth = now.toISOString().slice(0, 7); // YYYY-MM
      filteredTrx = filteredTrx.filter(t => t.createdAt && t.createdAt.startsWith(thisMonth));
      filteredPay = filteredPay.filter(p => p.paidAt && p.paidAt.startsWith(thisMonth));
    } else if (filterPeriod === 'yearly') {
      const thisYear = now.getFullYear().toString();
      filteredTrx = filteredTrx.filter(t => t.createdAt && t.createdAt.startsWith(thisYear));
      filteredPay = filteredPay.filter(p => p.paidAt && p.paidAt.startsWith(thisYear));
    }

    // 1. Total Penjualan & Pendapatan Customer (Hanya transaksi yang valid / tidak dibatalkan)
    const validTrx = filteredTrx.filter(t => !String(t.status || '').toLowerCase().includes('batal') && t.status !== 'cancelled');
    const totalSalesRevenue = validTrx
      .reduce((sum, t) => sum + (t.grandTotal || t.totalAmount || 0), 0);

    const totalOrdersCount = filteredTrx.length;

    // 2. Total Pengeluaran Pengadaan Barang dari Supplier
    const totalSupplierExpense = filteredPay
      .reduce((sum, p) => sum + (p.amount || 0), 0);

    const totalSupplierPurchasesCount = filteredPay.length;

    // 3. Keuntungan Kotor (Gross Profit)
    // Laba Kotor = Total Penjualan - Total Pembelian Supplier
    const grossProfit = totalSalesRevenue - totalSupplierExpense;
    const profitMargin = totalSalesRevenue > 0 ? ((grossProfit / totalSalesRevenue) * 100).toFixed(1) : 0;

    // 4. Produk Terlaris (dari transaksi yang tidak dibatalkan)
    const salesMap = {};
    validTrx.forEach(t => {
      (t.items || []).forEach(it => {
        const pId = it.productId || it.id;
        if (!salesMap[pId]) {
          salesMap[pId] = { id: pId, name: it.name, soldCount: 0, quantity: 0, revenue: 0 };
        }
        const q = it.qty || it.quantity || 1;
        const sub = it.subtotal || ((it.price || 0) * q);
        salesMap[pId].quantity += q;
        salesMap[pId].soldCount += q;
        salesMap[pId].revenue += sub;
      });
    });

    const topSelling = Object.values(salesMap)
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    return {
      period: filterPeriod,
      totalSalesRevenue,
      totalOrdersCount,
      totalSupplierExpense,
      totalSupplierPurchasesCount,
      grossProfit,
      profitMargin,
      topSelling,
      transactions: filteredTrx,
      supplierPayments: filteredPay
    };
  }

  // Format IDR Helper
  function formatRupiah(amount) {
    if (amount === undefined || amount === null || isNaN(Number(amount))) return 'Rp 0';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(Math.round(Number(amount)));
  }

  function formatDate(isoString, withTime = false) {
    if (!isoString) return '-';
    try {
      const d = new Date(isoString);
      const opts = { year: 'numeric', month: 'short', day: 'numeric' };
      if (withTime) {
        opts.hour = '2-digit';
        opts.minute = '2-digit';
      }
      return new Intl.DateTimeFormat('id-ID', opts).format(d);
    } catch {
      return String(isoString);
    }
  }

  // ============================================================================
  // COMPATIBILITY & HELPER ALIASES
  // ============================================================================
  function getCurrentUser() {
    return getSession();
  }

  function setCurrentUser(user) {
    if (!user) {
      logout();
      return true;
    }
    setRaw(KEYS.SESSION, user);
    setRaw('techstore_user', user);
    return true;
  }

  function logoutUser() {
    logout();
    try {
      localStorage.removeItem('techstore_user');
      localStorage.removeItem('techstore_session');
    } catch (e) {}
    return true;
  }

  function saveUser(userData) {
    if (!userData) return { success: false, message: 'Data pengguna tidak valid' };
    const users = getUsers();
    const idx = users.findIndex(u => 
      (userData.id && u.id === userData.id) || 
      (userData.username && u.username === userData.username) || 
      (userData.email && u.email === userData.email)
    );
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...userData };
      setRaw(KEYS.USERS, users);
      const session = getSession();
      if (session && (session.id === userData.id || session.username === userData.username || session.email === userData.email)) {
        setCurrentUser(users[idx]);
      }
      return { success: true, user: users[idx] };
    } else {
      users.push(userData);
      setRaw(KEYS.USERS, users);
      return { success: true, user: userData };
    }
  }

  function saveProduct(productData) {
    if (!productData) return { success: false, message: 'Data produk kosong' };
    const products = getRaw(KEYS.PRODUCTS, []);
    const idx = products.findIndex(p => p.id === productData.id);
    if (idx !== -1) {
      products[idx] = { ...products[idx], ...productData };
      setRaw(KEYS.PRODUCTS, products);
      return { success: true, product: products[idx] };
    } else {
      products.unshift(productData);
      setRaw(KEYS.PRODUCTS, products);
      return { success: true, product: productData };
    }
  }

  function getCartSubtotal() {
    const detailed = getCartDetailed();
    return detailed.reduce((sum, item) => sum + (item.itemTotal || item.subtotal || 0), 0);
  }

  function updateSupplierSubmissionStatus(id, newStatus, extra = {}) {
    const submissions = getRaw(KEYS.SUPPLIER_SUBMISSIONS, []);
    const idx = submissions.findIndex(s => s.id === id);
    if (idx !== -1) {
      submissions[idx].status = newStatus;
      if (typeof extra === 'number') {
        submissions[idx].offerPrice = extra;
        submissions[idx].finalPrice = extra;
      } else if (typeof extra === 'object' && extra !== null) {
        Object.assign(submissions[idx], extra);
      }
      submissions[idx].updatedAt = new Date().toISOString();
      setRaw(KEYS.SUPPLIER_SUBMISSIONS, submissions);
      return submissions[idx];
    }
    return null;
  }

  function confirmPaymentToSupplier(id, paymentData = {}) {
    return settleSupplierPayment(id, paymentData);
  }

  function getFinancialSummary(filterPeriod = 'all') {
    const rep = getFinancialReport(filterPeriod);
    return {
      grossSales: rep.totalSalesRevenue || 0,
      supplierPurchases: rep.totalSupplierExpense || 0,
      grossProfit: rep.grossProfit || 0,
      profitMargin: rep.profitMargin || 0,
      totalOrders: rep.totalOrdersCount || 0,
      topProducts: (rep.topSelling || []).map(p => ({
        id: p.id,
        name: p.name,
        qty: p.soldCount || p.quantity || 0,
        revenue: p.revenue || 0
      })),
      ...rep
    };
  }

  // Inisialisasi awal otomatis saat script dimuat
  init();

  // Public Interface
  return {
    init,
    KEYS,
    // Auth
    getUsers,
    registerUser,
    login,
    getSession,
    getCurrentUser,
    setCurrentUser,
    logout,
    logoutUser,
    saveUser,
    updateProfile,
    // Catalog
    getCategories,
    getCategoryById,
    addCategory,
    updateCategory,
    deleteCategory,
    getProducts,
    getProductById,
    addProduct,
    updateProduct,
    deleteProduct,
    saveProduct,
    updateProductStock,
    // Cart
    getCart,
    getCartDetailed,
    getCartSubtotal,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    getCartCount,
    // Settings
    getSettings,
    updateSettings,
    getPaymentTimeoutHours,
    // Order Cancellation & Expiry
    checkAndAutoCancelExpiredOrders,
    cancelOrder,
    payTransaction,
    // Transactions
    getTransactions,
    getTransactionById,
    createTransaction,
    updateTransactionStatus,
    updatePaymentStatus,
    // Supplier
    SUPPLIER_STATUSES,
    getSupplierSubmissions,
    getSubmissionById,
    createSupplierSubmission,
    updateSubmissionStatus,
    updateSupplierSubmissionStatus,
    supplierRespondOffer,
    confirmGoodsReceived,
    settleSupplierPayment,
    confirmPaymentToSupplier,
    getSupplierPayments,
    // Reports
    getFinancialReport,
    getFinancialSummary,
    // Utilities
    formatRupiah,
    formatDate,
    generateId
  };
})();

// Export ke Window agar dapat diakses oleh semua script HTML vanilla
if (typeof window !== 'undefined') {
  window.TechStorage = TechStorage;
  // Alias TechDB untuk backward-compatibility dengan template lama
  window.TechDB = TechStorage;
}
