(function () {
  var LANG_KEY = 'friendhouse_tour_lang';
  var SEEN_PREFIX = 'friendhouse_tour_seen_v2_';
  var PENDING_KEY = 'friendhouse_pending_tour';
  var activeDriver = null;
  var activeFlowId = null;

  function getLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === 'th' || saved === 'en') return saved;
    } catch (e) {}
    return (navigator.language || '').toLowerCase().indexOf('th') === 0 ? 'th' : 'en';
  }

  function detectActiveRole() {
    var attr = (document.body && document.body.getAttribute('data-session-role')) || '';
    var r = attr.toLowerCase();
    if (r && r !== 'guest') return r;
    var p = (window.location.pathname || '/').toLowerCase();
    if (p.indexOf('/owner') === 0) return 'owner';
    if (p.indexOf('/staff') === 0) return 'staff';
    if (p.indexOf('/accountant') === 0) return 'accountant';
    if (p.indexOf('/itsupport') === 0) return 'itsupport';
    return 'customer';
  }

  var ROLE_EMAILS = {
    customer: 'customer@friendhouse.com',
    staff: 'staff@friendhouse.com',
    owner: 'owner@friendhouse.com',
    accountant: 'account@friendhouse.com',
    itsupport: 'it@friendhouse.com',
  };

  var lang = getLang();
  var activeTab = detectActiveRole();

  var TABS = [
    { id: 'all', label: { th: 'ทั้งหมด', en: 'All' } },
    { id: 'customer', label: { th: 'Customer (6)', en: 'Customer (6)' } },
    { id: 'staff', label: { th: 'Staff (2)', en: 'Staff (2)' } },
    { id: 'owner', label: { th: 'Owner (3)', en: 'Owner (3)' } },
    { id: 'accountant', label: { th: 'Accountant (3)', en: 'Accountant (3)' } },
    { id: 'itsupport', label: { th: 'IT (3)', en: 'IT (3)' } },
  ];

  var FLOWS = [
    {
      id: 'login',
      role: 'login',
      route: '/Account/Login',
      label: { th: 'เข้าสู่ระบบด่วน 5 บทบาท (Fast Login)', en: '5-Role Fast Login' },
      desc: { th: 'สลับเป็น Customer / Staff / Owner / IT / Accountant ใน 1 คลิก', en: '1-click switch across all 5 shop roles' },
      steps: [
        {
          element: 'button[onclick*="autoFillAndLogin"]',
          title: { th: 'เข้าสู่ระบบด่วนครบ 5 บทบาท', en: '1-Click 5-Role Fast Login' },
          description: {
            th: 'คลิกปุ่มบทบาทใดก็ได้ ระบบจะกรอกอีเมล/รหัสผ่านและพาเข้าสู่พอร์ทัลของบทบาทนั้นทันที (บน Live ปุ่มเหล่านี้ถูกซ่อนไว้)',
            en: 'Click any role button to auto-fill credentials and enter that portal instantly (hidden on Live).',
          },
          side: 'top',
        },
        {
          element: '#loginEmail',
          title: { th: 'ระบบ Auth 1 เบราว์เซอร์ 1 บทบาท', en: '1-Browser-1-Role Session Auth' },
          description: {
            th: 'ใช้รหัสผ่าน BCrypt + Session Sync ข้ามแท็บอย่างปลอดภัยบน ASP.NET Core MVC (.NET 10)',
            en: 'BCrypt hashing + cross-tab session sync on ASP.NET Core MVC (.NET 10).',
          },
          side: 'bottom',
        },
      ],
    },
    // ── Customer / Storefront (6 flows) ──
    {
      id: 'cust-home',
      role: 'customer',
      publicAccess: true,
      route: '/',
      label: { th: 'หน้าร้าน & โมเดลฟิกเกอร์ 3D', en: 'Storefront & 3D Figure Viewer' },
      desc: { th: 'หมุนชมฟิกเกอร์ 3 มิติ และดูสินค้าไฮไลท์ประจำร้าน', en: 'Rotate 3D anime figures & explore highlights' },
      steps: [
        {
          element: 'header, nav',
          title: { th: 'ยินดีต้อนรับสู่ FriendHouse Demo', en: 'Welcome to FriendHouse Demo' },
          description: {
            th: 'ระบบร้านฟิกเกอร์และพรีออเดอร์ 5 บทบาท บน TiDB Cloud + Cloudflare R2 แยกจากระบบจริง',
            en: '5-role figure preorder & shop system on isolated TiDB Cloud & Cloudflare R2 Demo storage.',
          },
          side: 'bottom',
        },
        {
          element: 'model-viewer',
          title: { th: 'หมุนชมฟิกเกอร์ 3 มิติ (Interactive 3D)', en: 'Interactive 3D Viewer' },
          description: {
            th: 'ลากหมุน 360° และซูมดูรายละเอียดโมเดลฟิกเกอร์ 3D ได้โดยตรงบนเบราว์เซอร์',
            en: 'Drag to rotate 360° and zoom 3D figure models directly in the browser.',
          },
          side: 'bottom',
        },
        {
          element: 'main',
          title: { th: 'แคตตาล็อก 25 รายการ 8 ซีรีส์ดัง', en: '25 Figures Across 8 Anime Series' },
          description: {
            th: 'กดดูรายละเอียดสินค้า ใส่ตะกร้า สั่งพรีออเดอร์ หรือเปิดเมนูคู่มือมุมขวาล่างเพื่อสลับดูอีก 4 บทบาทหลังบ้านได้เลย',
            en: 'Click any figure to inspect details & preorder, or use the bottom-right menu to tour all 5 roles.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'cust-collection',
      role: 'customer',
      publicAccess: true,
      route: '/Home/Collection',
      label: { th: 'แคตตาล็อกสินค้า & ตัวกรองซีรีส์', en: 'Full Collection & Filters' },
      desc: { th: 'กรองฟิกเกอร์ตามหมวดหมู่ ซีรีส์ และค้นหาสินค้า', en: 'Filter figures by category, series & search' },
      steps: [
        {
          element: 'main',
          title: { th: 'แคตตาล็อกสินค้าทั้งหมด (Collection)', en: 'Complete Figure Catalog' },
          description: {
            th: 'ค้นหาและกรองฟิกเกอร์สเกล แอคชั่นฟิกเกอร์ ของสะสม และรุ่นลิมิเต็ด พร้อมเช็กสต็อกว่างแบบเรียลไทม์',
            en: 'Filter scale figures, action figures, and limited collectibles with live stock availability.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'cust-cart',
      role: 'customer',
      route: '/Home/Cart',
      label: { th: 'ตะกร้าสินค้า & สั่งพรีออเดอร์', en: 'Cart & Preorder Checkout' },
      desc: { th: 'ปรับจำนวน ใช้โค้ดส่วนลด และยืนยันสั่งพรีออเดอร์', en: 'Adjust quantities, apply promo codes & checkout' },
      steps: [
        {
          element: 'main',
          title: { th: 'ตะกร้าสินค้า & ระบบคิดเงินพรีออเดอร์', en: 'Preorder Cart & Promo Checkout' },
          description: {
            th: 'ตรวจสอบรายการในตะกร้า กรอกโค้ดโปรโมชัน คำนวณมัดจำ/ยอดสุทธิ และส่งคำสั่งพรีออเดอร์เข้าคิว Staff ทันที',
            en: 'Review cart items, apply discount codes, calculate deposit/total, and submit preorders to Staff.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'cust-preorder-status',
      role: 'customer',
      route: '/Home/PreorderStatus',
      label: { th: 'ติดตามคิวพรีออเดอร์ของฉัน', en: 'My Preorder Queue & Tracking' },
      desc: { th: 'เช็กสถานะมัดจำ สินค้าเข้าคลัง และเลขพัสดุจัดส่ง', en: 'Track deposit, arrival status & shipment queue' },
      steps: [
        {
          element: 'main',
          title: { th: 'ติดตามสถานะพรีออเดอร์เรียลไทม์', en: 'Live Preorder Status Tracker' },
          description: {
            th: 'ดูลำดับคิวพรีออเดอร์ สถานะชำระเงิน และอัปเดตเมื่อ Staff รับของเข้าคลังพร้อมจัดส่ง',
            en: 'Track your preorder queue position, payment state, and Staff fulfillment updates.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'cust-promo',
      role: 'customer',
      publicAccess: true,
      route: '/Home/Promotion',
      label: { th: 'โปรโมชัน & โค้ดส่วนลดหน้าร้าน', en: 'Promotions & Discount Codes' },
      desc: { th: 'ดูแคมเปญส่วนลดทั้งหมดที่ Owner สร้างไว้', en: 'Browse active campaigns & copy promo codes' },
      steps: [
        {
          element: 'main',
          title: { th: 'รวมโปรโมชันและโค้ดส่วนลด', en: 'Active Store Promotions' },
          description: {
            th: 'คัดลอกโค้ดส่วนลดที่สร้างจากฝั่ง Owner ไปใช้ลดราคาในหน้าตะกร้าสินค้าได้จริง',
            en: 'Copy discount codes managed by the Owner portal and redeem them directly in your cart.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'cust-rewards',
      role: 'customer',
      route: '/Home/Rewards',
      label: { th: 'สะสมแต้ม & แลกของรางวัล (Rewards)', en: 'Loyalty Points & Rewards' },
      desc: { th: 'ดูแต้มสะสมจากการสั่งซื้อและกดแลกของพรีเมียม', en: 'Check loyalty points & redeem exclusive rewards' },
      steps: [
        {
          element: 'main',
          title: { th: 'ระบบสะสมแต้มสมาชิก (Rewards)', en: 'Member Rewards Program' },
          description: {
            th: 'สะสมแต้มจากทุกยอดพรีออเดอร์และกดแลกของรางวัลหรือคูปองส่วนลดได้ทันทีในหน้านี้',
            en: 'Earn points on every preorder and redeem collectibles or discount vouchers here.',
          },
          side: 'top',
        },
      ],
    },
    // ── Staff (2 flows) ──
    {
      id: 'staff-queue',
      role: 'staff',
      route: '/Staff/Index',
      label: { th: 'Staff: คิวพรีออเดอร์ & จัดการสต็อก', en: 'Staff: Preorder Queue & Stock' },
      desc: { th: 'รับออเดอร์ อัปเดตสถานะจัดส่ง และตรวจสต็อกคงเหลือ', en: 'Process preorder queues, update status & stock' },
      steps: [
        {
          element: 'main',
          title: { th: 'ศูนย์จัดการคิวพรีออเดอร์หน้าร้าน (Staff)', en: 'Staff Preorder & Inventory Queue' },
          description: {
            th: 'ตรวจสอบคิวพรีออเดอร์ทั้งหมด อัปเดตสถานะสินค้าเข้าคลัง ตัดสต็อก และส่งมอบสินค้าให้ลูกค้า',
            en: 'Manage incoming preorders, update arrival statuses, adjust stock, and fulfill customer orders.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'staff-pos',
      role: 'staff',
      route: '/Staff/CounterPreorder',
      label: { th: 'Staff: รับพรีออเดอร์หน้าร้าน (POS)', en: 'Staff: Counter POS Preorder' },
      desc: { th: 'เปิดบิลรับจองให้ลูกค้า Walk-in หน้าเคาน์เตอร์', en: 'Create walk-in counter preorders & receipts' },
      steps: [
        {
          element: 'main',
          title: { th: 'หน้าเคาน์เตอร์รับพรีออเดอร์ (Counter POS)', en: 'Walk-In Counter POS' },
          description: {
            th: 'พนักงานสามารถเปิดใบสั่งพรีออเดอร์ให้ลูกค้าหน้าร้าน พร้อมคำนวณมัดจำและส่งข้อมูลเข้าบัญชีอัตโนมัติ',
            en: 'Staff can create walk-in preorders at the counter with automatic deposit calculation and receipt logging.',
          },
          side: 'top',
        },
      ],
    },
    // ── Owner (3 flows) ──
    {
      id: 'owner-promos',
      role: 'owner',
      route: '/Owner/Promotions',
      label: { th: 'Owner: จัดการโปรโมชัน & โค้ดส่วนลด', en: 'Owner: Promotions Manager' },
      desc: { th: 'สร้าง แก้ไข เปิด/ปิด แคมเปญส่วนลดที่แสดงหน้าร้าน', en: 'Create, edit & toggle live storefront campaigns' },
      steps: [
        {
          element: 'main',
          title: { th: 'ศูนย์จัดการแคมเปญโปรโมชัน (Owner)', en: 'Owner Promotion Controls' },
          description: {
            th: 'เพิ่มโค้ดส่วนลดใหม่ กำหนดวันหมดอายุและยอดขั้นต่ำ โปรโมชันที่เปิดใช้งานจะไปแสดงฝั่งลูกค้าทันที',
            en: 'Create promo codes with expiry dates and minimum spend — active campaigns appear live on the storefront.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'owner-catalog',
      role: 'owner',
      route: '/Owner/Catalog',
      label: { th: 'Owner: แคตตาล็อกสินค้า & อัปโหลด R2', en: 'Owner: Catalog & R2 Media' },
      desc: { th: 'เพิ่ม/แก้ไขฟิกเกอร์ ตั้งราคา และอัปโหลดรูปขึ้น R2 Demo', en: 'Manage products, pricing & Cloudflare R2 uploads' },
      steps: [
        {
          element: 'main',
          title: { th: 'จัดการแคตตาล็อกสินค้าและไฟล์สื่อ (R2)', en: 'Product Catalog & R2 Media' },
          description: {
            th: 'เพิ่มฟิกเกอร์ใหม่ ปรับราคาและสต็อก พร้อมอัปโหลดรูปภาพลง Cloudflare R2 bucket (friendhouse-media-demo) แยกจากระบบจริง',
            en: 'Add/edit figures, update prices, and upload images to the isolated friendhouse-media-demo R2 bucket.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'owner-report',
      role: 'owner',
      route: '/Owner/MonthlyReport',
      label: { th: 'Owner: รายงานยอดขายประจำเดือน', en: 'Owner: Monthly Sales Report' },
      desc: { th: 'สรุปรายได้รายเดือน สินค้าขายดี และภาพรวมร้าน', en: 'Monthly revenue breakdown & top-selling figures' },
      steps: [
        {
          element: 'main',
          title: { th: 'รายงานวิเคราะห์ยอดขายประจำเดือน', en: 'Monthly Executive Report' },
          description: {
            th: 'ดูสรุปยอดขายรายเดือน เปรียบเทียบหมวดหมู่สินค้าขายดี และติดตามเป้าหมายรายได้ของร้าน',
            en: 'Analyze monthly sales totals, top categories, and overall shop revenue performance.',
          },
          side: 'top',
        },
      ],
    },
    // ── Accountant (3 flows) ──
    {
      id: 'acc-overview',
      role: 'accountant',
      route: '/Accountant/Index',
      label: { th: 'Accountant: แดชบอร์ดการเงิน', en: 'Accountant: Finance Dashboard' },
      desc: { th: 'สรุปรายรับ-รายจ่าย กระแสเงินสด และยอดรอตรวจ', en: 'Revenue, expenses & cashflow overview' },
      steps: [
        {
          element: 'main',
          title: { th: 'แดชบอร์ดฝ่ายบัญชีและการเงิน', en: 'Accounting & Finance Overview' },
          description: {
            th: 'ตรวจสอบยอดรายรับ รายจ่าย กำไรสุทธิ และสถานะการรับชำระเงินทั้งหมดของร้านในหน้าเดียว',
            en: 'Monitor total revenue, expenses, net balance, and payment verification status at a glance.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'acc-ledger',
      role: 'accountant',
      route: '/Accountant/Ledger',
      label: { th: 'Accountant: สมุดบัญชี (Ledger)', en: 'Accountant: General Ledger' },
      desc: { th: 'บันทึกรายการรับ-จ่ายละเอียดและกระทบยอดบัญชี', en: 'Detailed income/expense entries & reconciliation' },
      steps: [
        {
          element: 'main',
          title: { th: 'สมุดบัญชีรายรับ-รายจ่าย (General Ledger)', en: 'General Ledger Entries' },
          description: {
            th: 'ดูและบันทึกรายการรับ-จ่ายทุกรายการอย่างเป็นระบบ พร้อมกรองตามประเภทและช่วงวันที่',
            en: 'Inspect and record income/expense ledger entries with category and date filtering.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'acc-receipts',
      role: 'accountant',
      route: '/Accountant/Receipts',
      label: { th: 'Accountant: ใบเสร็จรับเงินทั้งหมด', en: 'Accountant: Receipts Archive' },
      desc: { th: 'ตรวจสอบและค้นหาใบเสร็จรับเงินที่ออกให้ลูกค้า', en: 'Search & audit issued customer receipts' },
      steps: [
        {
          element: 'main',
          title: { th: 'คลังใบเสร็จรับเงิน (Receipts)', en: 'Issued Receipts Archive' },
          description: {
            th: 'ค้นหาและตรวจสอบรายละเอียดใบเสร็จรับเงินทุกใบที่ออกทั้งจากหน้าเว็บและ Counter POS',
            en: 'Search and audit every receipt issued across online preorders and Counter POS.',
          },
          side: 'top',
        },
      ],
    },
    // ── IT Support (3 flows) ──
    {
      id: 'it-dashboard',
      role: 'itsupport',
      route: '/ITSupport/Dashboard',
      label: { th: 'IT: แดชบอร์ดสถานะระบบ', en: 'IT: System Health Dashboard' },
      desc: { th: 'ภาพรวมผู้ใช้งาน เหตุการณ์ระบบ และความปลอดภัย', en: 'System health, user counts & security metrics' },
      steps: [
        {
          element: 'main',
          title: { th: 'แดชบอร์ดเจ้าหน้าที่ไอที (IT Support)', en: 'IT Support Operations Dashboard' },
          description: {
            th: 'ตรวจสอบสถานะระบบ จำนวนบัญชีแต่ละบทบาท และสรุปการแจ้งเตือนความปลอดภัยย้อนหลัง',
            en: 'Monitor system status, active user counts per role, and recent security alerts.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'it-users',
      role: 'itsupport',
      route: '/ITSupport/Users',
      label: { th: 'IT: จัดการบัญชีผู้ใช้ทั้ง 5 บทบาท', en: 'IT: 5-Role User Management' },
      desc: { th: 'เพิ่ม แก้ไขสิทธิ์ และรีเซ็ตรหัสผ่านบัญชีในระบบ', en: 'Manage accounts, roles & password resets' },
      steps: [
        {
          element: 'main',
          title: { th: 'ศูนย์จัดการบัญชีผู้ใช้ (Users)', en: 'User Directory & Role Admin' },
          description: {
            th: 'จัดการบัญชีของลูกค้า พนักงาน เจ้าของร้าน บัญชี และไอที รวมถึงระงับ/เปิดใช้งานบัญชีได้ทันที',
            en: 'Manage Customer, Staff, Owner, Accountant, and IT accounts with status and role controls.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'it-logs',
      role: 'itsupport',
      route: '/ITSupport/Logs',
      label: { th: 'IT: System Audit Logs (ตรวจสอบย้อนหลัง)', en: 'IT: System Audit Logs' },
      desc: { th: 'ดูประวัติการล็อกอิน Error และกิจกรรมระบบย้อนหลัง', en: 'Inspect login attempts, errors & audit events' },
      steps: [
        {
          element: 'main',
          title: { th: 'บันทึกตรวจสอบระบบ (System Audit Logs)', en: 'Security & Activity Audit Logs' },
          description: {
            th: 'กรองดู Log ระดับ INFO / WARN / ERROR และการพยายามเข้าสู่ระบบย้อนหลังเพื่อตรวจสอบความปลอดภัย',
            en: 'Filter INFO, WARN, and ERROR logs plus authentication events for full security auditing.',
          },
          side: 'top',
        },
      ],
    },
  ];

  function loadDriver(cb) {
    if (window.driver && window.driver.js && window.driver.js.driver) {
      cb(window.driver.js.driver);
      return;
    }
    if (!document.getElementById('driverjs-css')) {
      var link = document.createElement('link');
      link.id = 'driverjs-css';
      link.rel = 'stylesheet';
      link.href = 'https://cdn.jsdelivr.net/npm/driver.js@1.3.1/dist/driver.css';
      document.head.appendChild(link);
    }
    var script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/driver.js@1.3.1/dist/driver.js.iife.js';
    script.onload = function () {
      if (window.driver && window.driver.js && window.driver.js.driver) {
        cb(window.driver.js.driver);
      }
    };
    document.head.appendChild(script);
  }

  function runSteps(driverFn, steps, flowId, startIndex) {
    if (activeDriver) {
      activeDriver.destroy();
      activeDriver = null;
    }
    if (!steps.length) return;
    activeFlowId = flowId;
    setMenuVisible(false);
    activeDriver = driverFn({
      showProgress: true,
      animate: true,
      allowClose: true,
      overlayOpacity: 0.55,
      stagePadding: 6,
      nextBtnText: lang === 'th' ? 'ถัดไป →' : 'Next →',
      prevBtnText: lang === 'th' ? '← ย้อนกลับ' : '← Back',
      doneBtnText: lang === 'th' ? 'เสร็จสิ้น' : 'Done',
      progressText: lang === 'th' ? '{{current}} / {{total}}' : '{{current}} of {{total}}',
      steps: steps,
      onDestroyed: function () {
        activeDriver = null;
        activeFlowId = null;
      },
    });
    activeDriver.drive(Math.min(startIndex || 0, steps.length - 1));
  }

  function startFlow(flowId, startIndex) {
    var flow = FLOWS.find(function (f) { return f.id === flowId; }) || FLOWS[0];
    var currentRole = (document.body && document.body.getAttribute('data-session-role') || 'guest').toLowerCase();
    var p = (window.location.pathname || '/').toLowerCase();

    var needsRoleSwitch =
      flow.role !== 'login' &&
      !(flow.publicAccess && (currentRole === 'guest' || currentRole === 'customer')) &&
      currentRole !== flow.role;

    if (needsRoleSwitch) {
      try { sessionStorage.setItem(PENDING_KEY, flow.id); } catch (e) {}
      if (p.indexOf('/account/login') === -1) {
        window.location.href = '/Account/Login?needRole=' + encodeURIComponent(flow.role) + '&pending=' + encodeURIComponent(flow.id);
        return;
      }
      var email = ROLE_EMAILS[flow.role] || '';
      var btnSel = email ? 'button[onclick*="' + email + '"]' : 'button[onclick*="autoFillAndLogin"]';
      loadDriver(function (driverFn) {
        runSteps(driverFn, [{
          element: document.querySelector(btnSel) ? btnSel : undefined,
          popover: {
            title: lang === 'th' ? 'คลิกเข้าสู่ระบบ ' + flow.role.toUpperCase() + ' ก่อน' : 'Click ' + flow.role.toUpperCase() + ' Fast Login',
            description: lang === 'th'
              ? 'ฟีเจอร์ "' + flow.label.th + '" อยู่ในสิทธิ์ ' + flow.role + ' — กดปุ่มนี้แล้วระบบจะพาไปหน้านั้นพร้อมเริ่มทัวร์ให้อัตโนมัติ!'
              : '"' + flow.label.en + '" belongs to ' + flow.role + ' — click here and we will auto-open that feature tour!',
            side: 'top',
            align: 'center',
          },
        }], flow.id, 0);
      });
      return;
    }

    if (flow.route && p !== flow.route.toLowerCase()) {
      window.location.href = flow.route + '?tour=' + encodeURIComponent(flow.id);
      return;
    }

    loadDriver(function (driverFn) {
      var steps = flow.steps
        .filter(function (s) { return !s.element || document.querySelector(s.element); })
        .map(function (s) {
          return {
            element: s.element,
            popover: {
              title: s.title[lang],
              description: s.description[lang],
              side: s.side || 'bottom',
              align: 'center',
            },
          };
        });
      runSteps(driverFn, steps, flow.id, startIndex);
    });
  }

  var rootEl, menuEl, btnEl;

  function setMenuVisible(show) {
    if (menuEl) menuEl.style.display = show ? 'block' : 'none';
  }

  function renderUI() {
    if (!rootEl) {
      rootEl = document.createElement('div');
      rootEl.id = 'demo-tour-launcher';
      rootEl.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:9999;display:flex;flex-direction:column;align-items:flex-end;gap:8px;font-family:"Noto Sans Thai",system-ui,sans-serif;';
      document.body.appendChild(rootEl);
    }
    rootEl.innerHTML = '';

    menuEl = document.createElement('div');
    menuEl.style.cssText = 'display:none;width:340px;max-width:calc(100vw - 24px);border-radius:16px;border:1px solid #c7d2fe;background:rgba(255,255,255,0.97);padding:12px;box-shadow:0 20px 40px rgba(0,0,0,0.18);backdrop-filter:blur(12px);';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid #f1f5f9;';
    header.innerHTML =
      '<span style="font-size:12px;font-weight:700;color:#1e1b4b;">🧭 ' +
      (lang === 'th' ? 'คู่มือทุกฟีเจอร์ (18 Flows)' : 'All Features Guide (18 Flows)') +
      '</span>';

    var langBox = document.createElement('div');
    langBox.style.cssText = 'display:flex;gap:2px;background:#f1f5f9;padding:2px;border-radius:999px;';
    ['th', 'en'].forEach(function (code) {
      var b = document.createElement('button');
      b.type = 'button';
      b.textContent = code.toUpperCase();
      b.style.cssText =
        'border:none;cursor:pointer;border-radius:999px;padding:2px 8px;font-size:11px;font-weight:700;' +
        (lang === code ? 'background:#fff;color:#1e1b4b;box-shadow:0 1px 2px rgba(0,0,0,0.08);' : 'background:transparent;color:#64748b;');
      b.onclick = function () {
        lang = code;
        try { localStorage.setItem(LANG_KEY, code); } catch (e) {}
        var wasOpen = menuEl.style.display === 'block';
        renderUI();
        setMenuVisible(wasOpen);
        if (activeFlowId && activeDriver) {
          var idx = activeDriver.getActiveIndex ? activeDriver.getActiveIndex() : 0;
          startFlow(activeFlowId, idx);
        }
      };
      langBox.appendChild(b);
    });
    header.appendChild(langBox);
    menuEl.appendChild(header);

    var tabBar = document.createElement('div');
    tabBar.style.cssText = 'display:flex;gap:4px;overflow-x:auto;margin-bottom:8px;padding-bottom:2px;';
    TABS.forEach(function (t) {
      var tb = document.createElement('button');
      tb.type = 'button';
      tb.textContent = t.label[lang];
      tb.style.cssText =
        'flex-shrink:0;border:none;cursor:pointer;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;' +
        (activeTab === t.id ? 'background:#2F39A9;color:#fff;' : 'background:#f1f5f9;color:#475569;');
      tb.onclick = function () {
        activeTab = t.id;
        renderUI();
        setMenuVisible(true);
      };
      tabBar.appendChild(tb);
    });
    menuEl.appendChild(tabBar);

    var listEl = document.createElement('div');
    listEl.style.cssText = 'max-height:250px;overflow-y:auto;';
    var filtered = activeTab === 'all' ? FLOWS : FLOWS.filter(function (f) { return f.role === activeTab; });
    filtered.forEach(function (flow) {
      var item = document.createElement('button');
      item.type = 'button';
      item.style.cssText = 'width:100%;text-align:left;border:1px solid transparent;background:transparent;border-radius:12px;padding:8px 10px;cursor:pointer;display:block;margin-bottom:4px;';
      item.onmouseenter = function () { item.style.background = '#eef2ff'; item.style.borderColor = '#c7d2fe'; };
      item.onmouseleave = function () { item.style.background = 'transparent'; item.style.borderColor = 'transparent'; };
      item.innerHTML =
        '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;">' +
        '<span style="font-size:12px;font-weight:700;color:#1e1b4b;">▶ ' + flow.label[lang] + '</span>' +
        '<span style="font-size:9px;font-weight:700;text-transform:uppercase;color:#2F39A9;background:#eef2ff;border:1px solid #c7d2fe;border-radius:999px;padding:1px 6px;">' + flow.role + '</span>' +
        '</div>' +
        '<div style="font-size:11px;color:#64748b;margin-top:2px;">' + flow.desc[lang] + '</div>';
      item.onclick = function () { startFlow(flow.id); };
      listEl.appendChild(item);
    });
    menuEl.appendChild(listEl);

    btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.style.cssText = 'display:flex;align-items:center;gap:6px;border:1px solid #a5b4fc;background:rgba(255,255,255,0.96);color:#2F39A9;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 8px 20px rgba(47,57,169,0.2);';
    btnEl.innerHTML =
      '🧭 <span>' + (lang === 'th' ? 'คู่มือทุกฟีเจอร์' : 'Feature Guide') + '</span>' +
      '<span style="background:#e0e7ff;color:#2F39A9;border-radius:999px;padding:1px 6px;font-size:10px;text-transform:uppercase;">' + lang + '</span>';
    btnEl.onclick = function () {
      setMenuVisible(menuEl.style.display === 'none');
    };

    rootEl.appendChild(menuEl);
    rootEl.appendChild(btnEl);
  }

  function init() {
    renderUI();
    var p = (window.location.pathname || '/').toLowerCase();
    var currentRole = (document.body && document.body.getAttribute('data-session-role') || 'guest').toLowerCase();
    var params = new URLSearchParams(window.location.search);
    var needRole = params.get('needRole');
    var pendingParam = params.get('pending');

    if (p.indexOf('/account/login') !== -1 && needRole && pendingParam) {
      var pf = FLOWS.find(function (f) { return f.id === pendingParam; });
      if (pf) {
        var email = ROLE_EMAILS[needRole] || '';
        var btnSel = email ? 'button[onclick*="' + email + '"]' : 'button[onclick*="autoFillAndLogin"]';
        setTimeout(function () {
          loadDriver(function (driverFn) {
            runSteps(driverFn, [{
              element: document.querySelector(btnSel) ? btnSel : undefined,
              popover: {
                title: lang === 'th' ? 'กดปุ่มนี้เพื่อเปิด ' + pf.label.th : 'Click here to open ' + pf.label.en,
                description: lang === 'th'
                  ? 'กดปุ่ม Fast Login นี้เพื่อเข้าสู่ระบบ จากนั้นระบบจะพาไปหน้าฟีเจอร์ที่เลือกพร้อมเริ่มทัวร์ให้อัตโนมัติ!'
                  : 'Click this Fast Login button and we will jump straight into your selected feature tour!',
                side: 'top',
                align: 'center',
              },
            }], pf.id, 0);
          });
        }, 450);
        return;
      }
    }

    var pending = null;
    try { pending = sessionStorage.getItem(PENDING_KEY); } catch (e) {}
    if (pending && currentRole !== 'guest') {
      var pendFlow = FLOWS.find(function (f) { return f.id === pending; });
      if (pendFlow && pendFlow.role === currentRole) {
        if (p !== pendFlow.route.toLowerCase()) {
          window.location.replace(pendFlow.route + '?tour=' + encodeURIComponent(pendFlow.id));
          return;
        }
        try { sessionStorage.removeItem(PENDING_KEY); } catch (e) {}
        setTimeout(function () { startFlow(pendFlow.id); }, 650);
        return;
      }
    }

    var requested = params.get('tour');
    var matching = FLOWS.find(function (f) { return f.route.toLowerCase() === p; });
    var pageKey = matching ? matching.id : 'other';
    var seen = false;
    try { seen = localStorage.getItem(SEEN_PREFIX + pageKey) === '1'; } catch (e) {}

    if (requested || (!seen && matching)) {
      setTimeout(function () {
        try { localStorage.setItem(SEEN_PREFIX + pageKey, '1'); } catch (e) {}
        startFlow(requested || matching.id);
      }, 700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
