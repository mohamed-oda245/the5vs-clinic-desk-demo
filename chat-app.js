/* Browser port of the /api/chat function: the same handler, called in this page instead of over the network.
   Session state lives in this tab only. Nothing is sent anywhere. */
(function () {
  var handler = window.DeskEngine.chat;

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
    post: function (body) { return call('POST', {}, body); },
  };
})();
