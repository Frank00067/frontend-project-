(function ($) {
  function showToast(message, type) {
    type = type || 'info';
    const colors = {
      success: 'bg-green-600 text-white',
      error: 'bg-red-600 text-white',
      info: 'bg-slate-900 text-white',
      warning: 'bg-amber-500 text-white',
    };
    const id = 'toast-' + Date.now();
    const toast = $('<div>')
      .attr('id', id)
      .addClass('px-4 py-3 rounded-lg shadow text-sm font-medium ' + (colors[type] || colors.info))
      .text(message)
      .hide();
    $('#toast-container').append(toast);
    toast.fadeIn(220);
    setTimeout(function () {
      toast.fadeOut(280, function () { $(this).remove(); });
    }, 3200);
  }
  window.showToast = showToast;

  function showSkeleton(selector, count) {
    const container = $(selector);
    container.empty();
    let html = '<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">';
    for (let i = 0; i < count; i++) {
      html += '<div class="skeleton h-56 w-full rounded-xl"></div>';
    }
    html += '</div>';
    container.html(html);
  }

  function showEmpty(selector, message) {
    $(selector).html('<p class="text-slate-500">' + Utils.escapeHtml(message || 'Nothing here yet.') + '</p>');
  }

  function escapeHtml(str) {
    if (!str) return '';
    return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  function getFileUrl(path) {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return window.APP_CONFIG.apiBaseUrl.replace('/api', '') + path;
  }

  function requireAuth() { return Auth.requireAuth(); }
  function requireAdmin() { return Auth.requireAdmin(); }

  function formatDate(dateStr) {
    if (!dateStr) return 'N/A';
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleString();
  }

  function stars(n) {
    n = parseInt(n, 10) || 0;
    return Array.from({ length: 5 }, function (_, i) {
      return i < n ? '★' : '☆';
    }).join(' ');
  }

  function passwordStrength(password) {
    let score = 0;
    if (!password) return { score: 0, label: 'Enter a password', color: 'bg-slate-300' };
    if (password.length >= 8) score += 1;
    if (/[A-Z]/.test(password)) score += 1;
    if (/[a-z]/.test(password)) score += 1;
    if (/[0-9]/.test(password)) score += 1;
    if (/[^A-Za-z0-9]/.test(password)) score += 1;
    const levels = [
      { min: 0, label: 'Very weak', color: 'bg-red-500' },
      { min: 1, label: 'Weak', color: 'bg-red-400' },
      { min: 2, label: 'Fair', color: 'bg-amber-400' },
      { min: 3, label: 'Good', color: 'bg-amber-500' },
      { min: 4, label: 'Strong', color: 'bg-green-500' },
      { min: 5, label: 'Very strong', color: 'bg-green-600' },
    ];
    const level = levels.slice().reverse().find(function (l) { return score >= l.min; }) || levels[0];
    const width = Math.max(8, score * 20);
    return { score: score, label: level.label, color: level.color, width: width };
  }

  function readFileAsDataURL(file) {
    return new Promise(function (resolve) {
      if (!file) return resolve('');
      const reader = new FileReader();
      reader.onload = function (e) { resolve(e.target.result); };
      reader.readAsDataURL(file);
    });
  }

  function debounce(fn, delay) {
    let t;
    return function () {
      const args = arguments;
      clearTimeout(t);
      t = setTimeout(function () { fn.apply(null, args); }, delay);
    };
  }

  function openModal(title, content) {
    $('#modal-content').html('<h3 class=\"text-lg font-semibold text-slate-900 mb-3\">' + Utils.escapeHtml(title) + '</h3>' + content);
    $('#modal-overlay').removeClass('hidden').addClass('flex');
  }
  function closeModal() {
    $('#modal-overlay').addClass('hidden').removeClass('flex');
  }
  window.openModal = openModal;
  window.closeModal = closeModal;

  window.Utils = {
    showToast: showToast,
    showSkeleton: showSkeleton,
    showEmpty: showEmpty,
    escapeHtml: escapeHtml,
    getFileUrl: getFileUrl,
    requireAuth: requireAuth,
    requireAdmin: requireAdmin,
    formatDate: formatDate,
    stars: stars,
    passwordStrength: passwordStrength,
    readFileAsDataURL: readFileAsDataURL,
    debounce: debounce,
    openModal: openModal,
    closeModal: closeModal,
  };
})(jQuery);
