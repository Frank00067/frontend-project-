(function ($) {
  function init() {
    $('#mark-all-read').off('click').on('click', markAllRead);
    $('#mark-all-read-page').off('click').on('click', markAllRead);
  }

  function markAllRead() {
    const ids = [];
    $('.notification-item').each(function () { ids.push($(this).data('id')); });
    if (!ids.length) return Utils.showToast('No notifications to update', 'info');
    // Role guard: notifications actions respect user role via API; UI supports admin delete below
    $.when.apply($, ids.map(function (id) {
      return Api.patch(window.APP_CONFIG.endpoints.notifications.delete(id), { read: true });
    })).done(function () {
      Utils.showToast('Notifications updated', 'success');
      loadNotifications();
      updateBadge();
    }).fail(function () {});
  }

  function updateBadge(count) {
    if (typeof count === 'undefined') {
      Api.get(window.APP_CONFIG.endpoints.notifications.list).done(function (res) {
        const items = res.data || [];
        const unread = items.filter(function (n) { return !n.read; }).length;
        setBadge(unread);
      }).fail(function () {});
      return;
    }
    setBadge(count);
  }

  function setBadge(count) {
    const badge = $('#notification-badge');
    if (count > 0) {
      badge.text(count > 99 ? '99+' : count);
      badge.removeClass('hidden');
    } else {
      badge.addClass('hidden');
    }
  }

  function loadNotifications() {
    init();
    $('#notification-drawer-list').empty();
    $('#notifications-list').empty();
    Api.get(window.APP_CONFIG.endpoints.notifications.list).done(function (res) {
      const items = res.data || [];
      if (!items.length) {
        const empty = '<p class="text-sm text-slate-500">No notifications.</p>';
        $('#notification-drawer-list').html(empty);
        $('#notifications-list').html(empty);
        return;
      }
      const drawer = $('#notification-drawer-list');
      const page = $('#notifications-list');
      items.forEach(function (n) {
        const relLinks = renderNotificationLinks(n.metadata);
        const html = $(`
          <div class="notification-item p-3 rounded-lg border border-slate-200 bg-white ${n.read ? 'opacity-75' : 'bg-blue-50'}" data-id="${n.id}">
            <div class="flex items-start justify-between gap-2">
              <div>
                <p class="text-sm font-medium text-slate-900">${Utils.escapeHtml(n.title)}</p>
                <p class="text-xs text-slate-500 mt-0.5">${Utils.escapeHtml(n.message)}</p>
                <p class="text-[11px] text-slate-400 mt-1">${Utils.formatDate(n.created_at)}</p>
                ${relLinks}
              </div>
              ${Auth.isAdmin() ? '<button class="delete-notification-btn text-red-600 text-xs" data-id="' + n.id + '">Delete</button>' : ''}
            </div>
          </div>
        `);
        drawer.append(html.clone());
        page.append(html);
      });

      $('.delete-notification-btn').off('click').on('click', function () {
        if (!Utils.requireAdmin()) return;
        const id = $(this).data('id');
        Api.delete(window.APP_CONFIG.endpoints.notifications.delete(id)).done(function () {
          Utils.showToast('Notification deleted', 'success');
          loadNotifications();
          updateBadge();
        }).fail(function () {});
      });
    }).fail(function () {
      const err = '<p class="text-sm text-red-600">Failed to load notifications.</p>';
      $('#notification-drawer-list').html(err);
      $('#notifications-list').html(err);
    });
  }

  function renderNotificationLinks(metadata) {
    if (!metadata) return '';
    let html = '';
    if (metadata.event_id) html += ' <a href="#event-detail?id=' + metadata.event_id + '" class="nav-link text-blue-600 text-xs">View event</a>';
    if (metadata.announcement_id) html += ' <a href="#announcement-detail?id=' + metadata.announcement_id + '" class="nav-link text-blue-600 text-xs">View announcement</a>';
    if (metadata.promo_id) html += ' <a href="#promo-detail?id=' + metadata.promo_id + '" class="nav-link text-blue-600 text-xs">View promo</a>';
    return html;
  }

  window.AppViewHandlers.notifications = function () {
    loadNotifications();
  };

  $(document).ready(function () {
    updateBadge();
    setInterval(updateBadge, 30000);
  });
})(jQuery);
