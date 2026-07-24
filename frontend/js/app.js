(function ($) {
  $(document).ready(function () {
    window.router = {
      currentView: 'home',
      show: function (viewName, params) {
        this.currentView = viewName;
        $('.view-section').addClass('hidden');
        const $target = $('#view-' + viewName);
        if ($target.length) $target.removeClass('hidden');
        window.scrollTo(0, 0);
        if (window.AppViewHandlers && window.AppViewHandlers[viewName]) {
          window.AppViewHandlers[viewName](params);
        }
      },
    };

    initAuthUI();
    initNavigation();
    initNotificationDrawer();
    initSearch();
    handleRouting();

    $(window).on('hashchange', function () {
      handleRouting();
    });
  });

  function handleRouting() {
    const hash = window.location.hash.replace('#', '') || 'home';
    const params = {};
    if (hash.includes('?')) {
      const query = hash.split('?')[1];
      query.split('&').forEach(function (part) {
        const [k, v] = part.split('=');
        params[decodeURIComponent(k)] = decodeURIComponent(v || '');
      });
    }
    const viewName = hash.split('?')[0] || 'home';
    if (Auth.isAuthenticated()) {
      $('#auth-section').addClass('hidden');
      $('#app-section').removeClass('hidden');
      updateNavForRole();
      window.router.show(viewName, params);
    } else {
      $('#app-section').addClass('hidden');
      $('#auth-section').removeClass('hidden');
      if (viewName === 'signup') showAuthView('signup');
      else showAuthView('login');
    }
  }

  function showAuthView(view) {
    $('#login-view, #signup-view').addClass('hidden');
    $('#' + view + '-view').removeClass('hidden');
  }

  function initAuthUI() {
    $('#link-to-signup').on('click', function (e) {
      e.preventDefault();
      showAuthView('signup');
    });
    $('#link-to-login').on('click', function (e) {
      e.preventDefault();
      showAuthView('login');
    });
    $('#logout-btn').on('click', function (e) {
      e.preventDefault();
      Auth.clearAuth();
      showToast('Logged out successfully', 'success');
      window.location.hash = 'login';
    });
  }

  function updateNavForRole() {
    if (Auth.isAdmin()) {
      $('.admin-only').removeClass('hidden');
    } else {
      $('.admin-only').addClass('hidden');
    }
    const user = Auth.getUser();
    if (user) {
      $('#nav-user-name').text(user.full_name || 'User');
    }
  }

  function initNavigation() {
    $('.nav-link').on('click', function (e) {
      e.preventDefault();
      const view = $(this).data('view');
      if (view) window.location.hash = view;
    });

    $('#mobile-menu-btn').on('click', function () {
      $('#mobile-menu').toggleClass('hidden');
    });

    $('#profile-dropdown-btn').on('click', function (e) {
      e.stopPropagation();
      $('#profile-dropdown').toggleClass('hidden');
    });
    $(document).on('click', function () {
      $('#profile-dropdown').addClass('hidden');
    });

    $('#btn-view-my-registrations').on('click', function (e) {
      e.preventDefault();
      window.location.hash = 'my-registrations';
    });
    $('#btn-view-dashboard').on('click', function (e) {
      e.preventDefault();
      window.location.hash = 'dashboard';
    });
    $('#btn-view-events').on('click', function (e) {
      e.preventDefault();
      window.location.hash = 'events';
    });
  }

  function initNotificationDrawer() {
    $('#notification-bell-btn').on('click', function (e) {
      e.stopPropagation();
      $('#notification-drawer').removeClass('hidden');
      $('#notification-drawer aside').removeClass('translate-x-full');
      if (window.AppViewHandlers && window.AppViewHandlers.notifications) {
        window.AppViewHandlers.notifications();
      }
    });
    $('#notification-drawer-backdrop, #close-notification-drawer').on('click', function () {
      $('#notification-drawer aside').addClass('translate-x-full');
      setTimeout(function () { $('#notification-drawer').addClass('hidden'); }, 220);
    });
    $(document).on('click', function (e) {
      if (!$(e.target).closest('#notification-drawer, #notification-bell-btn').length) {
        $('#notification-drawer aside').addClass('translate-x-full');
        setTimeout(function () { $('#notification-drawer').addClass('hidden'); }, 220);
      }
    });
  }

  function initSearch() {
    let timeout;
    $('#global-search').on('input', function () {
      clearTimeout(timeout);
      const query = $(this).val().trim();
      timeout = setTimeout(function () {
        if (query.length >= 2) {
          window.location.hash = 'events?search=' + encodeURIComponent(query);
        }
      }, 400);
    });
  }

  window.AppViewHandlers = {};
})(jQuery);
