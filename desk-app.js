/* Browser port of api/desk.js: same actions, same replies, state kept in this browser only. */
(function () {
  var E = window.DeskEngine;
  var handleMessage = E.engine.handleMessage;
  var newSession = E.engine.newSession;
  var getClinic = E.clinic.getClinic;
  var withClinic = E.clinic.withClinic;
  var defaultClinic = E.clinic.defaultClinic;

  var sessions = {};
  var bookings = {};
  var order = [];

  // The demo keeps its state in this browser only, but it should survive a reload:
  // a prospect who refreshes the page mid-demo should not lose the booking they just made.
  var KEY = 'deskState.v1';
  function restore() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return;
      var o = JSON.parse(raw) || {};
      sessions = o.sessions || {};
      bookings = o.bookings || {};
      order = o.order || [];
    } catch (e) {}
  }
  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify({ sessions: sessions, bookings: bookings, order: order }));
    } catch (e) {}
  }
  restore();

  function newId() { return 'bk_' + Math.random().toString(36).slice(2, 8) + Date.now().toString(36).slice(-4); }

  function plain(s) {
    return String(s)
      .replace(/([0-9])\uFE0F?\u20E3/g, '$1.')
      .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{1F1E6}-\u{1F1FF}]/gu, '')
      .replace(/[ \t]{2,}/g, ' ')
      .replace(/ +\n/g, '\n')
      .replace(/^[ \t]+/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  function clinicInfo(slug) {
    var c = getClinic(slug) || defaultClinic;
    return {
      nameAr: c.nameAr,
      nameEn: c.nameEn,
      emoji: c.emoji,
      typeAr: c.typeAr || 'عيادة أسنان',
      dental: c.dental === true,
      chips: (c.chips || []).map(plain),
      hoursAr: c.hoursAr,
      hoursEn: c.hoursEn,
      greetAr: 'أهلاً بيك. أنا مساعد العيادة هنا على واتساب. أقدر أقولك الأسعار والمواعيد وأحجزلك ميعاد في أقل من دقيقة. اسألني بالعربي أو بالإنجليزي.',
      greetEn: 'Hello. I am the clinic assistant on WhatsApp. I can give you prices and opening hours, and book you an appointment in under a minute. Ask me in Arabic or English.',
      footerAr: 'ديمو تفاعلي من the5vs — محاكاة، مش عيادة حقيقية',
      services: (c.services || []).map(function (s) { return { id: s.id, ar: s.ar, en: s.en, priceAr: s.priceAr, priceEn: s.priceEn }; }),
      branches: (c.branches || []).map(function (b) { return { id: b.id, ar: b.ar, en: b.en }; }),
    };
  }

  function svcOf(slug, id) {
    var c = getClinic(slug) || defaultClinic;
    var s = (c.services || []).filter(function (x) { return x.id === id; })[0];
    return s ? { ar: s.ar, en: s.en, priceAr: s.priceAr, priceEn: s.priceEn } : { ar: '', en: '', priceAr: '', priceEn: '' };
  }

  function brOf(slug, id) {
    var c = getClinic(slug) || defaultClinic;
    var b = (c.branches || []).filter(function (x) { return x.id === id; })[0];
    return b ? { ar: b.ar, en: b.en } : { ar: '', en: '' };
  }

  function listFor(sessionId) {
    return order.slice().reverse()
      .map(function (id) { return bookings[id]; })
      .filter(function (b) { return b && (!sessionId || b.sessionId === sessionId); })
      .map(function (b) { return Object.assign({}, b); });
  }

  function confirmMessage(b) {
    var svc = b.service || {};
    var br = b.branch || {};
    var when = (b.day || '') + (b.time ? ' - ' + b.time : '');
    return {
      ar: 'أهلاً ' + (b.name || '') + '، فريق العيادة أكّد ميعادك.\n' +
        'الخدمة: ' + (svc.ar || '') + '\nالموعد: ' + when + '\nالفرع: ' + (br.ar || '') + '\n' +
        'رقم الحجز: ' + b.ref + '\nلو محتاج تغيّره أو تلغيه، ابعتلي هنا في أي وقت.',
      en: 'Hi ' + (b.name || '') + ', the clinic team confirmed your appointment.\n' +
        'Service: ' + (svc.en || '') + '\nWhen: ' + when + '\nBranch: ' + (br.en || '') + '\n' +
        'Reference: ' + b.ref + '\nIf you need to change or cancel it, just message me here.',
    };
  }

  window.DeskLocal = function (body) {
    body = body || {};
    var action = String(body.action || 'chat');
    var slug = String(body.slug || 'default').slice(0, 40);
    var sessionId = String(body.sessionId || 'anon').slice(0, 80);
    try {
      if (action === 'clinic') return clinicInfo(slug);

      if (action === 'chat') {
        var text = String(body.text || '').slice(0, 1000);
        var key = sessionId + ':' + slug;
        var session = sessions[key] || (sessions[key] = newSession());
        var before = Object.assign({}, session.booking || {});
        var prevRef = session.lastRef || null;
        // handleMessage is async in the engine, so the reply comes back on a promise.
        return Promise.resolve(withClinic(slug, function () { return handleMessage(session, text); })).then(function (out) {
          var booking = null;
          if (session.lastRef && session.lastRef !== prevRef) {
            booking = {
              id: newId(),
              ref: session.lastRef,
              sessionId: sessionId,
              name: before.name || '',
              phone: before.phone || '',
              serviceId: before.serviceId || '',
              service: svcOf(slug, before.serviceId),
              branch: brOf(slug, before.branchId),
              day: before.day || '',
              time: before.time || '',
              lang: session.lang === 'en' ? 'en' : 'ar',
              status: 'pending',
              createdAt: Date.now(),
            };
            bookings[booking.id] = booking;
            order.push(booking.id);
          }
          save();
          var replies = ((out && out.replies) || []).map(plain);
          return { replies: replies, booking: booking, lang: session.lang || 'ar' };
        });
      }

      if (action === 'bookings') return { bookings: listFor(sessionId) };

      if (action === 'confirm') {
        var id = String(body.id || '').slice(0, 40);
        var b = bookings[id];
        if (b) { b.status = 'confirmed'; b.confirmedAt = Date.now(); save(); }
        return { ok: true, id: id, status: b ? 'confirmed' : 'unknown', message: b ? confirmMessage(b) : null };
      }

      return { error: 'unknown action' };
    } catch (e) {
      return { replies: ['حصل خطأ مؤقت، جرّب تاني. / Something went wrong, please try again.'], error: true };
    }
  };
})();
