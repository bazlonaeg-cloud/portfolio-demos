/* سند للخدمات المنزلية — سكربت الصفحة (بدون أي مكتبات خارجية) */
(function () {
  'use strict';

  var head = document.querySelector('.site-head');
  var toggle = document.getElementById('navToggle');
  var nav = document.getElementById('nav');

  /* ظل الهيدر عند التمرير */
  function onScroll() {
    if (head) head.classList.toggle('scrolled', window.scrollY > 8);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* قائمة الموبايل */
  if (toggle && nav) {
    toggle.addEventListener('click', function () {
      var open = nav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      toggle.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        nav.classList.remove('open');
        toggle.setAttribute('aria-expanded', 'false');
      }
    });
  }

  /* ظهور تدريجي للأقسام */
  var revealItems = [].slice.call(document.querySelectorAll('.reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    revealItems.forEach(function (el, i) {
      el.style.transitionDelay = ((i % 3) * 70) + 'ms';
      io.observe(el);
    });
  } else {
    revealItems.forEach(function (el) { el.classList.add('in'); });
  }

  /* فورم الطلب -> رسالة واتساب */
  var DEMO_WA = '201000000000'; // رقم تجريبي في النموذج
  var form = document.getElementById('reqForm');
  var note = document.getElementById('formNote');

  function setNote(msg, isErr) {
    if (!note) return;
    note.textContent = msg;
    note.classList.toggle('err', !!isErr);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (document.getElementById('fName').value || '').trim();
      var phone = (document.getElementById('fPhone').value || '').trim();
      var service = document.getElementById('fService').value;
      var area = (document.getElementById('fArea').value || '').trim();
      var notes = (document.getElementById('fNotes').value || '').trim();

      if (name.length < 3) { setNote('اكتب اسمك الأول على الأقل.', true); document.getElementById('fName').focus(); return; }
      if (!/^0?1[0-9]{9}$/.test(phone.replace(/[\s-]/g, ''))) {
        setNote('رقم الموبايل مش مظبوط — اكتبه بصيغة 01xxxxxxxxx.', true);
        document.getElementById('fPhone').focus(); return;
      }
      if (area.length < 2) { setNote('اكتب اسم المنطقة.', true); document.getElementById('fArea').focus(); return; }

      var lines = [
        'السلام عليكم، عايز أطلب خدمة من سند.',
        'الاسم: ' + name,
        'الموبايل: ' + phone,
        'الخدمة: ' + service,
        'المنطقة: ' + area
      ];
      if (notes) lines.push('التفاصيل: ' + notes);

      var url = 'https://wa.me/' + DEMO_WA + '?text=' + encodeURIComponent(lines.join('\n'));

      /* بنفتح واتساب في تاب جديد، ومش بنعتمد على القيمة اللي window.open بترجعها:
         في كروم بترجع null مع noopener حتى لو التاب اتفتح فعلًا. */
      try { window.open(url, '_blank', 'noopener'); } catch (err) {}

      if (note) {
        note.classList.remove('err');
        note.innerHTML = '';
        note.appendChild(document.createTextNode(
          'اتفتحت رسالة واتساب فيها بياناتك. (ده رقم تجريبي في نسخة العرض) لو مفتحتش، '));
        var link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener';
        link.textContent = 'اضغط هنا';
        note.appendChild(link);
        note.appendChild(document.createTextNode('.'));
      }

      /* تفريغ الحقول بعد الإرسال */
      form.reset();
    });
  }
})();
