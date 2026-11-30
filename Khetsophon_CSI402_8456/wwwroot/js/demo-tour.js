(function () {
  var LANG_KEY = 'friendhouse_tour_lang';
  var SEEN_PREFIX = 'friendhouse_tour_seen_';
  var activeDriver = null;
  var activeFlowId = null;

  function getLang() {
    try {
      var saved = localStorage.getItem(LANG_KEY);
      if (saved === 'th' || saved === 'en') return saved;
    } catch (e) {}
    return (navigator.language || '').toLowerCase().indexOf('th') === 0 ? 'th' : 'en';
  }

  var lang = getLang();

  var FLOWS = [
    {
      id: 'home',
      label: { th: 'ภาพรวมหน้าร้าน & โมเดล 3D', en: 'Storefront & 3D Viewer Tour' },
      desc: { th: 'ชมสินค้าฟิกเกอร์, โมเดล 3 มิติ และเข้าสู่ระบบ 5 บทบาท', en: 'Explore figures, 3D viewer, and 5-role login' },
      navigateTo: '/',
      steps: [
        {
          element: 'header, nav',
          title: { th: 'ยินดีต้อนรับสู่ FriendHouse Demo', en: 'Welcome to FriendHouse Demo' },
          description: {
            th: 'แพลตฟอร์มพรีออเดอร์และจัดการร้านฟิกเกอร์ครบ 5 บทบาท บนฐานข้อมูล TiDB Cloud และ Cloudflare R2 แยกจากระบบจริง',
            en: '5-role anime figure preorder & shop platform running on isolated TiDB Cloud & Cloudflare R2 Demo storage.',
          },
          side: 'bottom',
        },
        {
          element: 'model-viewer',
          title: { th: 'หมุนชมฟิกเกอร์ 3 มิติ (Interactive 3D)', en: 'Interactive 3D Figure Viewer' },
          description: {
            th: 'ลากหมุนและซูมดูรายละเอียดโมเดลฟิกเกอร์ 3D ได้รอบทิศทางก่อนตัดสินใจสั่งพรีออเดอร์',
            en: 'Drag to rotate and zoom 3D figure models directly in the browser before preordering.',
          },
          side: 'bottom',
        },
        {
          element: 'main',
          title: { th: 'แคตตาล็อกสินค้า 25 รายการ & โปรโมชัน', en: '25-Item Catalog & Preorders' },
          description: {
            th: 'เลือกชมฟิกเกอร์ 8 ซีรีส์ดัง ใส่ตะกร้า สั่งพรีออเดอร์ หรือไปหน้าเข้าสู่ระบบเพื่อลองสลับทั้ง 5 บทบาทได้เลย',
            en: 'Browse 25 figures across 8 anime series, test cart & preorders, or head to Login to try all 5 roles.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'login',
      label: { th: 'เข้าสู่ระบบด่วน 5 บทบาท (Fast Login)', en: '5-Role Fast Login Tour' },
      desc: { th: 'สลับเป็น Customer / Staff / Owner / IT / Accountant', en: '1-click switch across all 5 shop roles' },
      navigateTo: '/Account/Login',
      steps: [
        {
          element: 'button[onclick*="autoFillAndLogin"]',
          title: { th: 'เข้าสู่ระบบด่วนครบ 5 บทบาท', en: '1-Click 5-Role Fast Login' },
          description: {
            th: 'คลิกปุ่มบทบาทใดก็ได้ (ลูกค้า, พนักงานหน้าร้าน, เจ้าของร้าน, ไอที, ฝ่ายบัญชี) ระบบจะกรอกรหัสและพาเข้าแดชบอร์ดของบทบาทนั้นทันที',
            en: 'Click any role button (Customer, Staff, Owner, IT Support, Accountant) to auto-fill and enter that portal immediately.',
          },
          side: 'top',
        },
        {
          element: '#loginEmail',
          title: { th: 'ระบบบัญชีจริงพร้อม BCrypt & Session Auth', en: 'BCrypt & Session Auth' },
          description: {
            th: 'บนเว็บ Live จะซ่อนปุ่มเข้าสู่ระบบด่วนทั้งหมด และตรวจสอบสิทธิ์แบบ 1 เบราว์เซอร์ 1 บทบาทอย่างปลอดภัย',
            en: 'On Live production, Fast Login buttons are hidden and secured with BCrypt + 1-browser-1-role session sync.',
          },
          side: 'bottom',
        },
      ],
    },
    {
      id: 'portal',
      label: { th: 'ภาพรวมแดชบอร์ดหลังบ้านนี้', en: 'Current Backoffice Portal' },
      desc: { th: 'แนะนำเมนูและเครื่องมือของบทบาทที่ล็อกอินอยู่', en: 'Explore tools for your active role' },
      steps: [
        {
          element: 'aside, nav',
          title: { th: 'เมนูการทำงานเฉพาะบทบาท', en: 'Role-Specific Navigation' },
          description: {
            th: 'แต่ละบทบาทเห็นเมนูเฉพาะหน้าที่: Staff จัดการสต็อก/ออเดอร์, Owner ดูโปรโมชัน/แต้ม, Accountant ดูบัญชี, IT ดู Audit Log',
            en: 'Each role sees dedicated tools: Staff (stock/orders), Owner (promos/rewards), Accountant (finance), IT (audit logs).',
          },
          side: 'right',
        },
        {
          element: 'main',
          title: { th: 'พื้นที่ปฏิบัติการบนฐานข้อมูล Demo', en: 'Isolated Demo Workspace' },
          description: {
            th: 'ทดลองเพิ่ม/แก้ไขข้อมูล อัปโหลดรูปขึ้น R2 Demo หรือส่งออกรายงานได้เต็มที่โดยไม่กระทบระบบจริง',
            en: 'Freely create/edit records, test R2 Demo uploads, and inspect reports without affecting Production.',
          },
          side: 'top',
        },
      ],
    },
    {
      id: 'roles-guide',
      label: { th: 'สรุปสิทธิ์ทั้ง 5 บทบาทใน FriendHouse', en: 'All 5 Roles Overview' },
      desc: { th: 'Customer / Staff / Owner / IT / Accountant', en: 'What each of the 5 roles can do' },
      steps: [
        {
          title: { th: '1. ลูกค้า (Customer)', en: '1. Customer' },
          description: {
            th: 'ชมฟิกเกอร์ 3D, สั่งพรีออเดอร์, ใช้โค้ดส่วนลด, สะสมแต้มแลกรางวัล และติดตามสถานะจัดส่ง',
            en: 'Browse 3D figures, place preorders, apply promo codes, redeem loyalty points, and track orders.',
          },
        },
        {
          title: { th: '2. พนักงานหน้าร้าน (Staff) & 3. เจ้าของร้าน (Owner)', en: '2. Staff & 3. Owner' },
          description: {
            th: 'Staff จัดการคิวพรีออเดอร์ รับสินค้าเข้าคลัง และออกใบเสร็จ — Owner จัดการโปรโมชัน ของรางวัล และดูภาพรวมร้าน',
            en: 'Staff manages preorder queues, stock intake, and receipts — Owner manages promotions, rewards, and KPIs.',
          },
        },
        {
          title: { th: '4. ฝ่ายบัญชี (Accountant) & 5. ไอที (IT Support)', en: '4. Accountant & 5. IT Support' },
          description: {
            th: 'Accountant ตรวจสอบรายรับ-รายจ่ายและสรุปยอดขาย — IT Support ดูแลบัญชีผู้ใช้และตรวจสอบ System Audit Logs',
            en: 'Accountant audits revenue/expenses and sales reports — IT Support manages users and System Audit Logs.',
          },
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

  function detectPageKey() {
    var p = (window.location.pathname || '/').toLowerCase();
    if (p.indexOf('/account/login') !== -1) return 'login';
    if (p === '/' || p.indexOf('/home') === 0) return 'home';
    return 'portal';
  }

  function startFlow(flowId, startIndex) {
    var flow = FLOWS.find(function (f) { return f.id === flowId; }) || FLOWS[0];
    var p = (window.location.pathname || '/').toLowerCase();
    if (flow.navigateTo && p !== flow.navigateTo.toLowerCase()) {
      window.location.href = flow.navigateTo + '?tour=' + encodeURIComponent(flow.id);
      return;
    }

    loadDriver(function (driverFn) {
      if (activeDriver) {
        activeDriver.destroy();
        activeDriver = null;
      }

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

      if (!steps.length) return;
      activeFlowId = flow.id;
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
    menuEl.style.cssText = 'display:none;width:300px;border-radius:16px;border:1px solid #c7d2fe;background:rgba(255,255,255,0.97);padding:12px;box-shadow:0 20px 40px rgba(0,0,0,0.18);backdrop-filter:blur(12px);';

    var header = document.createElement('div');
    header.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding-bottom:8px;margin-bottom:8px;border-bottom:1px solid #f1f5f9;';
    header.innerHTML =
      '<span style="font-size:12px;font-weight:700;color:#1e1b4b;">🧭 ' +
      (lang === 'th' ? 'คู่มือทดลองใช้งาน (Demo)' : 'Interactive Demo Guide') +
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

    FLOWS.forEach(function (flow) {
      var item = document.createElement('button');
      item.type = 'button';
      item.style.cssText = 'width:100%;text-align:left;border:1px solid transparent;background:transparent;border-radius:12px;padding:8px 10px;cursor:pointer;display:block;margin-bottom:4px;';
      item.onmouseenter = function () { item.style.background = '#eef2ff'; item.style.borderColor = '#c7d2fe'; };
      item.onmouseleave = function () { item.style.background = 'transparent'; item.style.borderColor = 'transparent'; };
      item.innerHTML =
        '<div style="font-size:12px;font-weight:700;color:#1e1b4b;">▶ ' + flow.label[lang] + '</div>' +
        '<div style="font-size:11px;color:#64748b;margin-top:2px;">' + flow.desc[lang] + '</div>';
      item.onclick = function () { startFlow(flow.id); };
      menuEl.appendChild(item);
    });

    btnEl = document.createElement('button');
    btnEl.type = 'button';
    btnEl.style.cssText = 'display:flex;align-items:center;gap:6px;border:1px solid #a5b4fc;background:rgba(255,255,255,0.96);color:#2F39A9;border-radius:999px;padding:8px 14px;font-size:12px;font-weight:700;cursor:pointer;box-shadow:0 8px 20px rgba(47,57,169,0.2);';
    btnEl.innerHTML =
      '🧭 <span>' + (lang === 'th' ? 'คู่มือทัวร์' : 'Tour Guide') + '</span>' +
      '<span style="background:#e0e7ff;color:#2F39A9;border-radius:999px;padding:1px 6px;font-size:10px;text-transform:uppercase;">' + lang + '</span>';
    btnEl.onclick = function () {
      setMenuVisible(menuEl.style.display === 'none');
    };

    rootEl.appendChild(menuEl);
    rootEl.appendChild(btnEl);
  }

  function init() {
    renderUI();
    var pageKey = detectPageKey();
    var params = new URLSearchParams(window.location.search);
    var requested = params.get('tour');
    var seen = false;
    try { seen = localStorage.getItem(SEEN_PREFIX + pageKey) === '1'; } catch (e) {}

    if (requested || !seen) {
      setTimeout(function () {
        try { localStorage.setItem(SEEN_PREFIX + pageKey, '1'); } catch (e) {}
        startFlow(requested || pageKey);
      }, 700);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
