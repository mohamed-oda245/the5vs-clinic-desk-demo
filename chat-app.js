/* Browser port of the /api/chat function: the same handler, called in this page instead of over the network.
   Session state lives in this tab only. Nothing is sent anywhere. */
(function () {
  var handler = window.DeskEngine.chat;

  // Sessions live in this browser only, but a reload should not wipe the conversation.
  var KEY = 'chatSessions.v1';
  function restore() {
    try {
      var m = window.__demoSessions;
      if (!m || typeof m.forEach !== 'function') return;
      var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {};
      Object.keys(o).forEach(function (k) { if (o[k] && o[k].session) m.set(k, { session: o[k].session, touched: Date.now() }); });
    } catch (e) {}
  }
  function save() {
    try {
      var m = window.__demoSessions;
      if (!m || typeof m.forEach !== 'function') return;
      var o = {};
      m.forEach(function (v, k) { if (v && v.session) o[k] = { session: v.session }; });
      localStorage.setItem(KEY, JSON.stringify(o));
    } catch (e) {}
  }
  restore();

  function call(method, query, body) {
    return new Promise(function (resolve) {
      var res = {
        status: function () { return res; },
        setHeader: function () { return res; },
        json: function (o) { resolve(o); return res; },
        send: function (s) { resolve(s); return res; },
      };
      try {
        handler({ method: method, query: query || {}, body: body, headers: {} }, res);
      } catch (e) {
        resolve({ replies: ['عذراً، حصل خطأ. جرب تاني من فضلك. / Sorry, something went wrong, please try again.'] });
      }
    });
  }

  window.ChatLocal = {
    config: function (slug) { return call('GET', { slug: slug || 'default' }); },
    post: function (body) { return call('POST', {}, body).then(function (r) { save(); return r; }); },
  };
})();
