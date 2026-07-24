(function ($) {
  function init() {
    const user = Auth.getUser();
    if (!user) return;
    $('#profile-name').val(user.full_name || '');
    $('#profile-email').val(user.email || '');
    $('#profile-role').val(user.role || 'user');
  }

  function load() {
    init();
    $('#profile-form').off('submit').on('submit', function (e) {
      e.preventDefault();
      const payload = {
        full_name: $('#profile-name').val(),
        email: $('#profile-email').val(),
      };
      // Clientside guard: role and is_active are not editable in UI
      if (!payload.full_name || !payload.email) {
        return Utils.showToast('Please fill in all fields', 'warning');
      }
      Api.put(window.APP_CONFIG.endpoints.users.detail(Auth.getUser().id), payload).done(function () {
        Utils.showToast('Profile updated', 'success');
      }).fail(function (jqXHR) {
        if (jqXHR.status === 409) {
          Utils.showToast('Email already in use', 'error');
        }
      });
    });
  }

  window.AppViewHandlers.profile = load;
})(jQuery);
