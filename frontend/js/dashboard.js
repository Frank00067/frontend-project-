(function ($) {
  function init() {
    $('#dashboard-stats').empty();
    $('#admin-users-table').empty();

    if (!Utils.requireAdmin()) {
      $('#dashboard-role-notice').removeClass('hidden');
      return;
    }
    $('#dashboard-role-notice').addClass('hidden');

    Api.get(window.APP_CONFIG.endpoints.dashboard.admin).done(function (res) {
      const data = res.data || {};
      const stats = [
        { label: 'Events', value: data.totalEvents ?? 0 },
        { label: 'Promos', value: data.totalPromos ?? 0 },
        { label: 'Users', value: data.totalUsers ?? 0 },
        { label: 'Registrations', value: data.totalRegistrations ?? 0 },
        { label: 'Announcements', value: data.totalAnnouncements ?? 0 },
        { label: 'Unread Notifications', value: data.unreadNotifications ?? 0 },
      ];

      let html = '';
      stats.forEach(function (s) {
        html += '<div class="bg-white rounded-xl border border-slate-200 p-4">';
        html += '<p class=\"text-sm text-slate-500\">' + Utils.escapeHtml(s.label) + '</p>';
        html += '<p class=\"text-2xl font-bold text-slate-900 mt-1\">' + s.value + '</p>';
        html += '</div>';
      });
      $('#dashboard-stats').html(html);
    }).fail(function () {
      $('#dashboard-stats').html('<p class="text-red-600">Failed to load dashboard stats.</p>');
    });

    Api.get(window.APP_CONFIG.endpoints.users.list).done(function (res) {
      const items = res.data || [];
      if (!items.length) {
        $('#admin-users-table').html('<p class=\"text-slate-500 text-sm\">No users found.</p>');
        return;
      }
      let html = '<div class=\"overflow-x-auto\"><table class=\"min-w-full text-sm text-left\">';
      html += '<thead class=\"bg-slate-50 text-slate-600\"><tr><th class=\"px-3 py-2\">Name</th><th class=\"px-3 py-2\">Email</th><th class=\"px-3 py-2\">Role</th><th class=\"px-3 py-2\">Status</th><th class=\"px-3 py-2\">Action</th></tr></thead><tbody class=\"divide-y divide-slate-200\">';
      items.forEach(function (u) {
        const statusClass = u.is_active ? 'text-green-700' : 'text-red-600';
        const actionLabel = u.is_active ? 'Disable' : 'Enable';
        html += '<tr>';
        html += '<td class=\"px-3 py-2 text-slate-900\">' + Utils.escapeHtml(u.full_name) + '</td>';
        html += '<td class=\"px-3 py-2 text-slate-600\">' + Utils.escapeHtml(u.email) + '</td>';
        html += '<td class=\"px-3 py-2 text-slate-600\">' + Utils.escapeHtml(u.role) + '</td>';
        html += '<td class=\"px-3 py-2 ' + statusClass + ' font-medium\">' + (u.is_active ? 'Active' : 'Disabled') + '</td>';
        html += '<td class=\"px-3 py-2\"><button class=\"toggle-user-btn border border-slate-300 px-2 py-1 rounded text-xs hover:bg-slate-50\" data-id=\"' + u.id + '\">' + actionLabel + '</button></td>';
        html += '</tr>';
      });
      html += '</tbody></table></div>';
      $('#admin-users-table').html(html);

      $('.toggle-user-btn').off('click').on('click', function () {
        const id = $(this).data('id');
        const current = $(this).text().trim();
        const nextActive = current === 'Disable' ? false : true;
        // Role guard: dashboards/toggles are admin-only UI
        if (!Utils.requireAdmin()) return;
        Api.patch(window.APP_CONFIG.endpoints.users.toggleActive(id), { is_active: nextActive }).done(function () {
          Utils.showToast('User updated', 'success');
          init();
        }).fail(function () {});
      });
    }).fail(function () {
      $('#admin-users-table').html('<p class="text-red-600">Failed to load users.</p>');
    });
  }

  window.AppViewHandlers.dashboard = init;
})(jQuery);
