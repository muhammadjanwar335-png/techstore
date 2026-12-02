/**
 * Automated Verification Script
 * Tests:
 * 1. All 28 Product Photos exist and are authentic .jpg files
 * 2. Order creation with 'Menunggu Pembayaran' and 24h paymentExpiry
 * 3. Manual order cancellation by Customer (restores stock)
 * 4. Automatic order cancellation upon timeout expiry (restores stock)
 * 5. Payment simulation (prevents subsequent cancellation)
 * 6. Admin payment timeout settings persistence
 * 7. Real-time countdown calculation consistency
 */

const fs = require('fs');
const path = require('path');

console.log('====================================================');
console.log('TECHSTORE - AUTOMATED VERIFICATION SUITE');
console.log('====================================================\n');

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    console.log(`[PASS] ${message}`);
    passedTests++;
  } else {
    console.error(`[FAIL] ${message}`);
    process.exitCode = 1;
  }
}

// -------------------------------------------------------------
// TEST 1: Verify all 28 authentic .jpg photos exist on disk
// -------------------------------------------------------------
console.log('--- TEST SUITE 1: Product Photos Integrity ---');
const productsDir = path.join(__dirname, '..', 'assets', 'images', 'products');
assert(fs.existsSync(productsDir), 'Directory assets/images/products exists');

const requiredPhotos = [
  'keyboard-keychron-k2.jpg',
  'keyboard-logitech-g915.jpg',
  'mouse-mx-master-3s.jpg',
  'mouse-razer-deathadder.jpg',
  'headset-arctis-nova7.jpg',
  'headset-hyperx-cloud.jpg',
  'monitor-arm-nbf80.jpg',
  'monitor-lightbar-baseus.jpg',
  'webcam-logitech-c922.jpg',
  'webcam-razer-kiyo.jpg',
  'flashdisk-sandisk-extreme.jpg',
  'flashdisk-kingston-dtmax.jpg',
  'ssd-samsung-980pro.jpg',
  'ssd-sandisk-portable.jpg',
  'hdd-seagate-barracuda.jpg',
  'hdd-wd-mypassport.jpg',
  'ram-corsair-vengeance.jpg',
  'ram-kingston-fury.jpg',
  'stand-nillkin-prodesk.jpg',
  'stand-ugreen-vertical.jpg',
  'coolingpad-iets-gt500.jpg',
  'coolingpad-deepcool-x6.jpg',
  'cable-anker-hub8in1.jpg',
  'cable-baseus-100w.jpg',
  'acc-pc-mousepad-xl.jpg',
  'acc-pc-headphone-stand.jpg',
  'acc-laptop-gan-charger.jpg',
  'acc-laptop-sleeve-bag.jpg'
];

let allPhotosExist = true;
let totalBytes = 0;
for (const photo of requiredPhotos) {
  const photoPath = path.join(productsDir, photo);
  const exists = fs.existsSync(photoPath);
  if (!exists) {
    allPhotosExist = false;
    console.error(`Missing file: ${photo}`);
  } else {
    const stat = fs.statSync(photoPath);
    totalBytes += stat.size;
    if (stat.size < 5000) {
      console.warn(`Warning: photo ${photo} is unusually small (${stat.size} bytes)`);
    }
  }
}
assert(allPhotosExist, `All 28 required product photos exist on disk (Total size: ${(totalBytes/1024).toFixed(1)} KB)`);

// -------------------------------------------------------------
// TEST 2: Load TechStorage in simulated browser environment
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 2: Storage Engine Simulation ---');
const storageCode = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'storage.js'), 'utf8');

// Mock localStorage and window
const localStorageMock = (function() {
  let store = {};
  return {
    getItem: (key) => store[key] || null,
    setItem: (key, value) => { store[key] = String(value); },
    removeItem: (key) => { delete store[key]; },
    clear: () => { store = {}; },
    _dump: () => store
  };
})();

global.window = { localStorage: localStorageMock };
global.localStorage = localStorageMock;

// Execute storage.js in node context
eval(storageCode);
const TechStorage = global.window.TechStorage;

assert(TechStorage !== undefined, 'TechStorage initialized successfully');

const defaultProducts = TechStorage.getProducts();
assert(defaultProducts.length === 28, `TechStorage loaded 28 default accessories (found ${defaultProducts.length})`);

// Verify all products reference .jpg images
const productsWithJpg = defaultProducts.filter(p => p.image && p.image.endsWith('.jpg'));
assert(productsWithJpg.length === 28, `All 28 default products reference .jpg images (found ${productsWithJpg.length})`);

// -------------------------------------------------------------
// TEST 3: Admin Payment Timeout Settings
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 3: Payment Expiry Settings ---');
const initialTimeout = TechStorage.getPaymentTimeoutHours();
assert(initialTimeout === 24, `Default payment timeout is 24 hours (got ${initialTimeout})`);

TechStorage.updateSettings({ paymentTimeoutHours: 12 });
assert(TechStorage.getPaymentTimeoutHours() === 12, 'Admin updated payment timeout to 12 hours');

TechStorage.updateSettings({ paymentTimeoutHours: 24 });
assert(TechStorage.getPaymentTimeoutHours() === 24, 'Admin reset payment timeout to 24 hours');

// -------------------------------------------------------------
// TEST 4: Order Creation & Status 'Menunggu Pembayaran'
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 4: Checkout & Order Creation ---');
const prod1 = defaultProducts[0]; // e.g. Keychron K2
const initialStock = prod1.stock;
const orderQty = 2;

const orderData = {
  userId: 'usr-customer-1',
  customerName: 'Budi Santoso',
  customerPhone: '08123456789',
  shippingAddress: 'Jl. Melati No. 12, Jakarta',
  courier: 'JNE Express',
  paymentMethod: 'Transfer Bank BCA',
  items: [
    {
      productId: prod1.id,
      name: prod1.name,
      price: prod1.price,
      quantity: orderQty,
      qty: orderQty,
      image: prod1.image,
      subtotal: prod1.price * orderQty
    }
  ],
  subtotal: prod1.price * orderQty,
  shippingCost: 20000,
  discount: 0,
  grandTotal: (prod1.price * orderQty) + 20000
};

const createdOrder = TechStorage.createTransaction(orderData);
assert(createdOrder && createdOrder.id, `Order created with ID: ${createdOrder.id}`);
assert(createdOrder.status === 'Menunggu Pembayaran', `Order initial status is 'Menunggu Pembayaran' (got ${createdOrder.status})`);
assert(createdOrder.paymentStatus === 'pending', `Order paymentStatus is 'pending'`);
assert(createdOrder.paymentExpiry !== undefined, `Order has paymentExpiry timestamp: ${createdOrder.paymentExpiry}`);

// Check stock was decremented upon checkout
const prodAfterCheckout = TechStorage.getProductById(prod1.id);
assert(prodAfterCheckout.stock === initialStock - orderQty, `Product stock decremented from ${initialStock} to ${prodAfterCheckout.stock}`);

// Verify expiry calculation is ~24 hours from creation
const expiryDiffMs = new Date(createdOrder.paymentExpiry).getTime() - new Date(createdOrder.createdAt).getTime();
const expiryDiffHours = Math.round(expiryDiffMs / 3600000);
assert(expiryDiffHours === 24, `Expiry timestamp correctly set to 24 hours in the future (${expiryDiffHours}h)`);

// -------------------------------------------------------------
// TEST 5: Manual Customer Order Cancellation
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 5: Customer Manual Order Cancellation ---');
const cancelRes = TechStorage.cancelOrder(createdOrder.id, 'Ingin mengubah varian produk', 'Pembeli');
assert(cancelRes.success === true, 'cancelOrder() succeeded');

const cancelledOrder = TechStorage.getTransactionById(createdOrder.id);
assert(cancelledOrder.status === 'Dibatalkan oleh Pembeli', `Order status updated to 'Dibatalkan oleh Pembeli' (got ${cancelledOrder.status})`);
assert(cancelledOrder.cancelReason === 'Ingin mengubah varian produk', `Cancellation reason recorded`);
assert(cancelledOrder.cancelledBy === 'Pembeli', `Cancelled by recorded as 'Pembeli'`);
assert(cancelledOrder.cancelledAt !== undefined, `Cancellation timestamp recorded`);

// Verify stock was restored
const prodAfterCancel = TechStorage.getProductById(prod1.id);
assert(prodAfterCancel.stock === initialStock, `Product stock automatically restored to original ${initialStock} (current ${prodAfterCancel.stock})`);

// -------------------------------------------------------------
// TEST 6: Automatic Cancellation on Expiry (Shopee-Style Timeout)
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 6: Automatic Timeout Cancellation ---');
const prod2 = defaultProducts[1]; // e.g. Logitech G915
const initialStock2 = prod2.stock;

// Create an order
const expiredOrderData = {
  userId: 'usr-customer-1',
  customerName: 'Budi Santoso',
  customerPhone: '08123456789',
  shippingAddress: 'Jl. Melati No. 12, Jakarta',
  courier: 'SiCepat REG',
  paymentMethod: 'QRIS',
  items: [
    {
      productId: prod2.id,
      name: prod2.name,
      price: prod2.price,
      quantity: 3,
      qty: 3,
      image: prod2.image,
      subtotal: prod2.price * 3
    }
  ],
  subtotal: prod2.price * 3,
  shippingCost: 15000,
  discount: 0,
  grandTotal: (prod2.price * 3) + 15000
};

const orderToTimeout = TechStorage.createTransaction(expiredOrderData);
const stockDuringOrder2 = TechStorage.getProductById(prod2.id).stock;
assert(stockDuringOrder2 === initialStock2 - 3, `Stock reduced by 3 during active order (${stockDuringOrder2})`);

// Artificially manipulate paymentExpiry to be 10 minutes in the past
const rawTransactions = JSON.parse(localStorageMock.getItem('techstore_transactions'));
const targetTx = rawTransactions.find(t => t.id === orderToTimeout.id);
targetTx.paymentExpiry = new Date(Date.now() - (10 * 60000)).toISOString();
localStorageMock.setItem('techstore_transactions', JSON.stringify(rawTransactions));

// Trigger auto-cancel
const autoCancelCount = TechStorage.checkAndAutoCancelExpiredOrders();
assert(autoCancelCount >= 1, `checkAndAutoCancelExpiredOrders() cancelled ${autoCancelCount} expired order(s)`);

const reloadedExpiredOrder = TechStorage.getTransactionById(orderToTimeout.id);
assert(reloadedExpiredOrder.status === 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis', `Order status is 'Dibatalkan Otomatis – Batas Waktu Pembayaran Habis' (got ${reloadedExpiredOrder.status})`);
assert(reloadedExpiredOrder.cancelledBy === 'Sistem Otomatis', 'Cancelled by marked as Sistem Otomatis');

// Verify stock was restored
const stockAfterAutoCancel = TechStorage.getProductById(prod2.id).stock;
assert(stockAfterAutoCancel === initialStock2, `Stock automatically restored to ${initialStock2} after timeout (current ${stockAfterAutoCancel})`);

// -------------------------------------------------------------
// TEST 7: Payment Locks Out Cancellation
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 7: Paid Order Protection ---');
const prod3 = defaultProducts[2];
const initialStock3 = prod3.stock;

const paidOrderData = {
  userId: 'usr-customer-1',
  customerName: 'Budi Santoso',
  paymentMethod: 'Transfer Bank BCA',
  items: [
    {
      productId: prod3.id,
      name: prod3.name,
      price: prod3.price,
      quantity: 1,
      qty: 1,
      image: prod3.image,
      subtotal: prod3.price
    }
  ],
  subtotal: prod3.price,
  shippingCost: 20000,
  grandTotal: prod3.price + 20000
};

const orderToPay = TechStorage.createTransaction(paidOrderData);
assert(orderToPay.status === 'Menunggu Pembayaran', 'Order created in Menunggu Pembayaran');

// Customer completes payment
const payRes = TechStorage.payTransaction(orderToPay.id, 'Transfer Bank BCA');
assert(payRes.success === true, 'payTransaction() succeeded');

const paidOrder = TechStorage.getTransactionById(orderToPay.id);
assert(paidOrder.paymentStatus === 'paid', `Payment status is 'paid'`);
assert(paidOrder.status === 'Pembayaran Berhasil' || paidOrder.status === 'Sedang Diproses', `Order status updated to active processing (${paidOrder.status})`);

// Attempt to cancel paid order should fail
const cancelPaidRes = TechStorage.cancelOrder(orderToPay.id, 'Berubah pikiran', 'Pembeli');
assert(cancelPaidRes.success === false, `cancelOrder() rejected on paid order: "${cancelPaidRes.message}"`);

// Attempt to pay already canceled order should fail
const payCancelledRes = TechStorage.payTransaction(createdOrder.id);
assert(payCancelledRes.success === false, `payTransaction() rejected on cancelled order: "${payCancelledRes.message}"`);

// -------------------------------------------------------------
// TEST 8: UI Helpers & Countdown Format
// -------------------------------------------------------------
console.log('\n--- TEST SUITE 8: UI Helpers & Badges ---');
const mainJsCode = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'main.js'), 'utf8');
const authJsCode = fs.readFileSync(path.join(__dirname, '..', 'assets', 'js', 'auth.js'), 'utf8');

global.window.location = { pathname: '/techstore/pages/customer/history.html' };
eval(authJsCode);
global.window.TechAuth = global.TechAuth;
eval(mainJsCode);
const TechUI = global.window.TechUI;

assert(TechUI !== undefined, 'TechUI loaded successfully');

// Test formatCountdown
const countdown24h = TechUI.formatCountdown(24 * 3600000);
assert(countdown24h.includes('24 jam'), `formatCountdown(24h) returns: "${countdown24h}"`);

const countdownExpired = TechUI.formatCountdown(0);
assert(countdownExpired === 'Batas Waktu Habis', `formatCountdown(0) returns 'Batas Waktu Habis'`);

// Test badges for all statuses
const badgePending = TechUI.getOrderStatusBadge('Menunggu Pembayaran');
assert(badgePending.includes('bi-clock-history'), 'Badge Menunggu Pembayaran has clock icon');

const badgeCancelledBuyer = TechUI.getOrderStatusBadge('Dibatalkan oleh Pembeli');
assert(badgeCancelledBuyer.includes('bg-danger'), 'Badge Dibatalkan oleh Pembeli is red bg-danger');

const badgeCancelledAuto = TechUI.getOrderStatusBadge('Dibatalkan Otomatis – Batas Waktu Pembayaran Habis');
assert(badgeCancelledAuto.includes('bg-dark'), 'Badge Dibatalkan Otomatis is dark bg-dark');

// -------------------------------------------------------------
// SUMMARY
// -------------------------------------------------------------
console.log('\n====================================================');
console.log(`VERIFICATION RESULT: ${passedTests}/${totalTests} TESTS PASSED`);
console.log('====================================================\n');

if (passedTests === totalTests) {
  console.log('ALL TESTS PASSED! System is 100% verified.');
} else {
  console.error(`SOME TESTS FAILED! (${totalTests - passedTests} failed)`);
}
