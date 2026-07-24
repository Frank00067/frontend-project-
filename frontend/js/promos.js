(function ($) {
  function init() {
    $('#btn-create-promo').off('click').on('click', function () {
      if (!Utils.requireAdmin()) return;
      openPromoModal();
    });
  }

  function load() {
    init();
    $('#promos-list').empty();
    Api.get(window.APP_CONFIG.endpoints.promos.list).done(function (res) {
      const items = res.data || [];
      if (!items.length) {
        Utils.showEmpty('#promos-list', 'No promos found.');
        return;
      }
      items.forEach(function (item) {
        const thumb = item.metadata && item.metadata.thumbnail_url
          ? '<img src="' + Utils.getFileUrl(item.metadata.thumbnail_url) + '" alt="" loading="lazy" class="h-48 w-full object-cover rounded-t-lg" />'
          : '<div class="h-48 w-full bg-slate-100 rounded-t-lg flex items-center justify-center text-slate-400">Video</div>';
        const card = $(
          '<div class="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow">' +
            thumb +
            '<div class="p-4">' +
              '<h3 class="font-semibold text-slate-900 line-clamp-2">' + Utils.escapeHtml(item.title) + '</h3>' +
              '<p class="mt-1 text-sm text-slate-500 line-clamp-2">' + Utils.escapeHtml(item.description || '') + '</p>' +
              '<div class="mt-3">' +
                '<a href="#promo-detail?id=' + item.id + '" class="nav-link text-blue-600 text-sm font-medium hover:text-blue-500">Watch &rarr;</a>' +
              '</div>' +
            '</div>' +
          '</div>'
        );
        $('#promos-list').append(card);
      });
    }).fail(function () {
      $('#promos-list').html('<p class="text-red-600">Failed to load promos.</p>');
    });
  }

  function loadDetail(params) {
    const id = params && params.id ? params.id : null;
    if (!id) return;
    Api.get(window.APP_CONFIG.endpoints.promos.detail(id)).done(function (res) {
      const item = res.data;
      if (!item) return $('#promo-detail-container').html('<p class=\'text-slate-500\'>Not found.</p>');
      let html = '<h1 class=\"text-xl font-bold text-slate-900\">' + Utils.escapeHtml(item.title) + '</h1>';
      html += '<p class=\"text-sm text-slate-500 mt-1\">' + Utils.escapeHtml(item.description || '') + '</p>';
      html += '<div class=\"mt-4\">';
      html += '<video controls class=\"video-custom\" preload=\"metadata\">';
      html += '<source src=\"' + Utils.getFileUrl(item.video_url) + '\" type=\"video/mp4\" />';
      html += 'Your browser does not support the video tag.';
      html += '</video>';
      if (item.caption_text) {
        html += '<details class=\"mt-3\">';
        html += '<summary class=\"text-sm font-medium text-slate-700 cursor-pointer\">Captions</summary>';
        html += '<p class=\"mt-2 text-sm text-slate-700 whitespace-pre-wrap\">' + Utils.escapeHtml(item.caption_text) + '</p>';
        html += '</details>';
      }
      html += '</div>';
      if (Utils.requireAdmin()) {
        html += '<div class=\"mt-4\"><button class=\"delete-promo-btn rounded-lg border border-red-200 text-red-600 px-3 py-2 text-sm\" data-id=\"' + item.id + '\">Delete</button></div>';
      }
      $('#promo-detail-container').html(html);
      $('.delete-promo-btn').off('click').on('click', function () {
        if (!confirm('Delete promo?')) return;
        Api.delete(window.APP_CONFIG.endpoints.promos.delete($(this).data('id'))).done(function () {
          Utils.showToast('Deleted', 'success');
          window.location.hash = 'promos';
        }).fail(function () {});
      });
    }).fail(function () {
      $('#promo-detail-container').html('<p class="text-red-600">Failed to load promo.</p>');
    });
  }

  function openPromoModal() {
    const content = `
      <form id="promo-form" class="space-y-3">
        <div>
          <label class="block text-sm font-medium text-slate-700">Title</label>
          <input id="promo-title" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Description</label>
          <textarea id="promo-description" rows="3" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Video</label>
          <input id="promo-video" type="file" accept="video/*" required class="mt-1 block w-full text-sm" />
          <p class="text-xs text-slate-500 mt-1">Max 50MB.</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Caption text</label>
          <textarea id="promo-caption" rows="2" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>
        </div>
        <div class="flex items-center gap-2">
          <input id="promo-published" type="checkbox" checked class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <label for="promo-published" class="text-sm text-slate-700">Published</label>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" id="close-promo-modal" class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Cancel</button>
          <button type="submit" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Save</button>
        </div>
      </form>
    `;
    openModal('Create Promo', content);
    $('#close-promo-modal').on('click', closeModal);
    $('#promo-form').off('submit').on('submit', function (e) {
      e.preventDefault();
      const fileInput = document.getElementById('promo-video');
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) return Utils.showToast('Video file is required', 'warning');
      if (file.size > 50 * 1024 * 1024) return Utils.showToast('Video must be under 50MB', 'warning');
      const formData = new FormData();
      formData.append('video', file);
      formData.append('title', $('#promo-title').val());
      formData.append('description', $('#promo-description').val());
      formData.append('caption_text', $('#promo-caption').val());
      formData.append('published', $('#promo-published').is(':checked') ? 'true' : 'false');
      Api.upload(window.APP_CONFIG.endpoints.promos.create, formData).done(function () {
        Utils.showToast('Promo created', 'success');
        closeModal();
        load();
      }).fail(function () {});
    });
  }

  window.AppViewHandlers.promos = load;
  window.AppViewHandlers['promo-detail'] = loadDetail;
})(jQuery);
