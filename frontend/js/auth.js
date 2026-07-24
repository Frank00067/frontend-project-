(function ($) {
  $(document).ready(function () {
    const passwordInput = $('#signup-password');
    const confirmInput = $('#signup-confirm-password');
    const strengthBar = $('#password-strength-bar');
    const strengthText = $('#password-strength-text');

    passwordInput.on('input', function () {
      const val = $(this).val();
      const info = Utils.passwordStrength(val);
      strengthBar.css({ width: info.width + '%', backgroundColor: '' });
      strengthBar.removeClass('bg-red-500 bg-red-400 bg-amber-400 bg-amber-500 bg-green-500 bg-green-600 bg-slate-300').addClass(info.color);
      strengthText.text(info.label);
    });

    $('#signup-form').on('submit', function (e) {
      e.preventDefault();
      $('#signup-name-error, #signup-email-error, #signup-password-error, #signup-confirm-error').addClass('hidden');

      const name = $('#signup-name').val().trim();
      const email = $('#signup-email').val().trim();
      const password = $('#signup-password').val();
      const confirm = $('#signup-confirm-password').val();

      let valid = true;
      if (!name) { $('#signup-name-error').removeClass('hidden'); valid = false; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('#signup-email-error').removeClass('hidden'); valid = false; }

      const strength = Utils.passwordStrength(password);
      if (strength.score < 4) {
        $('#signup-password-error').removeClass('hidden');
        valid = false;
      }
      if (password !== confirm) {
        $('#signup-confirm-error').removeClass('hidden');
        valid = false;
      }
      if (!valid) return;

      Api.post(window.APP_CONFIG.endpoints.auth.register, { full_name: name, email, password }).done(function () {
        showToast('Account created. Please sign in.', 'success');
        $('#signup-form')[0].reset();
        strengthBar.css('width', '0%');
        strengthText.text('Enter a password');
        showAuthView('login');
      }).fail(function (jqXHR) {
        const msg = (jqXHR.responseJSON && jqXHR.responseJSON.message) || 'Signup failed';
        showToast(msg, 'error');
      });
    });

    $('#login-form').on('submit', function (e) {
      e.preventDefault();
      $('#login-email-error, #login-password-error').addClass('hidden');
      const email = $('#login-email').val().trim();
      const password = $('#login-password').val();
      let valid = true;
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { $('#login-email-error').removeClass('hidden'); valid = false; }
      if (!password) { $('#login-password-error').removeClass('hidden'); valid = false; }
      if (!valid) return;

      Api.post(window.APP_CONFIG.endpoints.auth.login, { email, password }).done(function (res) {
        // Auth response assumed { token, user: { id, full_name, role } }
        const token = res.token || res.data && res.data.token;
        const user = res.user || (res.data && res.data.user);
        if (!token || !user) {
          return showToast('Unexpected login response', 'error');
        }
        Auth.setAuth({ token: token, user: user });
        showToast('Welcome, ' + Utils.escapeHtml(user.full_name || 'User'), 'success');
        window.location.hash = 'events';
      }).fail(function (jqXHR) {
        if (jqXHR.status === 401) {
          $('#login-password-error').removeClass('hidden').text('Invalid email or password.');
        } else {
          showToast('Login failed', 'error');
        }
      });
    });
  });

  function showAuthView(view) {
    $('#login-view, #signup-view').addClass('hidden');
    $('#' + view + '-view').removeClass('hidden');
  }

  window.showAuthView = showAuthView;
})(jQuery);
