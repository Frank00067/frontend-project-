(function ($) {
  function init() {
    $('#my-registrations-list').empty();
    if (!Utils.requireAuth()) return;
    Api.get(window.APP_CONFIG.endpoints.events.myRegistrations).done(function (res) {
      const items = res.data || [];
      if (!items.length) {
        Utils.showEmpty('#my-registrations-list', 'You have no registrations.');
        return;
      }
      items.forEach(function (reg) {
        const ev = reg.event || {};
        const html = $(
          '<div class=\"bg-white rounded-xl border border-slate-200 p-4\">' +
            '<div class=\"flex items-center justify-between\">' +
              '<div>' +
                '<h3 class=\"font-semibold text-slate-900\">' + Utils.escapeHtml(ev.title || 'Event') + '</h3>' +
                '<p class=\"text-sm text-slate-500\">' + Utils.formatDate(ev.starts_at) + ' &middot; ' + Utils.escapeHtml(ev.location || '') + '</p>' +
              '</div>' +
              '<div class=\"flex items-center gap-2\">' +
                '<a href=\"#event-detail?id=' + ev.id + '\" class=\"nav-link text-blue-600 text-sm font-medium\">View</a>' +
                '<button class=\"cancel-registration-btn text-red-600 text-sm\" data-id=\"' + reg.id + '\">Cancel</button>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
        $('#my-registrations-list').append(html);
      });
      $('.cancel-registration-btn').off('click').on('click', function () {
        if (!confirm('Cancel registration?')) return;
        const id = $(this).data('id');
        Api.delete(window.APP_CONFIG.endpoints.events.cancelRegistration(id)).done(function () {
          Utils.showToast('Registration cancelled', 'success');
          init();
        }).fail(function () {});
      });
    }).fail(function () {
      $('#my-registrations-list').html('<p class="text-red-600">Failed to load registrations.</p>');
    });
  }

  window.AppViewHandlers['my-registrations'] = init;
})(jQuery);
