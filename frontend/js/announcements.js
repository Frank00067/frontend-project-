(function ($) {
  function init() {
    $('#btn-create-announcement').off('click').on('click', function () {
      if (!Utils.requireAdmin()) return;
      openAnnouncementModal();
    });
  }

  function load() {
    init();
    $('#announcements-list').empty();
    Api.get(window.APP_CONFIG.endpoints.announcements.list).done(function (res) {
      const items = res.data || [];
      if (!items.length) {
        Utils.showEmpty('#announcements-list', 'No announcements.');
        return;
      }
      items.forEach(function (item) {
        const card = $(
          '<div class="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">' +
            '<div>' +
              '<h3 class="font-semibold text-slate-900">' + Utils.escapeHtml(item.title) + '</h3>' +
              '<p class="text-sm text-slate-500">' + Utils.formatDate(item.created_at) + '</p>' +
            '</div>' +
            '<div class="flex items-center gap-3">' +
              '<audio controls src="' + Utils.getFileUrl(item.audio_url) + '" class="audio-custom max-w-xs" preload="metadata"></audio>' +
              '<a href="#announcement-detail?id=' + item.id + '" class="nav-link text-blue-600 text-sm font-medium">Details</a>' +
              '<button class="delete-announcement-btn text-red-600 text-sm" data-id="' + item.id + '">Delete</button>' +
            '</div>' +
          '</div>'
        );
        $('#announcements-list').append(card);
      });

      $('.delete-announcement-btn').off('click').on('click', function () {
        if (!Utils.requireAdmin()) return;
        if (!confirm('Delete announcement?')) return;
        const id = $(this).data('id');
        Api.delete(window.APP_CONFIG.endpoints.announcements.delete(id)).done(function () {
          Utils.showToast('Deleted', 'success');
          load();
        }).fail(function () {});
      });
    }).fail(function () {
      $('#announcements-list').html('<p class="text-red-600">Failed to load announcements.</p>');
    });
  }

  function loadDetail(params) {
    const id = params && params.id ? params.id : null;
    if (!id) return;
    Api.get(window.APP_CONFIG.endpoints.announcements.detail(id)).done(function (res) {
      const item = res.data;
      if (!item) return $('#announcement-detail-container').html('<p class=\'text-slate-500\'>Not found.</p>');
      let html = '<h1 class=\"text-xl font-bold text-slate-900\">' + Utils.escapeHtml(item.title) + '</h1>';
      html += '<p class=\"text-sm text-slate-500 mt-1\">' + Utils.formatDate(item.created_at) + '</p>';
      html += '<div class=\"mt-4\">';
      html += '<audio controls src=\"' + Utils.getFileUrl(item.audio_url) + '\" class=\"audio-custom mt-4\" preload=\"metadata\"></audio>';
      html += '<p class=\"mt-2 text-sm text-slate-500\">Use the controls above to play or download the audio.</p>';
      html += '</div>';
      if (Utils.requireAdmin()) {
        html += '<div class=\"mt-4\"><button class=\"delete-announcement-btn rounded-lg border border-red-200 text-red-600 px-3 py-2 text-sm\" data-id=\"' + item.id + '\">Delete</button></div>';
      }
      $('#announcement-detail-container').html(html);
      $('.delete-announcement-btn').off('click').on('click', function () {
        if (!confirm('Delete announcement?')) return;
        Api.delete(window.APP_CONFIG.endpoints.announcements.delete($(this).data('id'))).done(function () {
          Utils.showToast('Deleted', 'success');
          window.location.hash = 'announcements';
        }).fail(function () {});
      });
    }).fail(function () {
      $('#announcement-detail-container').html('<p class="text-red-600">Failed to load announcement.</p>');
    });
  }

  function openAnnouncementModal() {
    const content = `
      <form id="announcement-form" class="space-y-3">
        <div>
          <label class="block text-sm font-medium text-slate-700">Title</label>
          <input id="ann-title" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Audio file</label>
          <input id="ann-audio" type="file" accept="audio/*" required class="mt-1 block w-full text-sm" />
          <p class="text-xs text-slate-500 mt-1">Max 20MB.</p>
        </div>
        <div class="flex items-center gap-2">
          <input id="ann-published" type="checkbox" checked class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <label for="ann-published" class="text-sm text-slate-700">Published</label>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" id="close-ann-modal" class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Cancel</button>
          <button type="submit" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Save</button>
        </div>
      </form>
    `;
    openModal('Create Announcement', content);
    $('#close-ann-modal').on('click', closeModal);
    $('#announcement-form').off('submit').on('submit', function (e) {
      e.preventDefault();
      const fileInput = document.getElementById('ann-audio');
      const file = fileInput && fileInput.files && fileInput.files[0];
      if (!file) return Utils.showToast('Audio file is required', 'warning');
      if (file.size > 20 * 1024 * 1024) return Utils.showToast('Audio file must be under 20MB', 'warning');
      const formData = new FormData();
      formData.append('audio', file);
      formData.append('title', $('#ann-title').val());
      formData.append('published', $('#ann-published').is(':checked') ? 'true' : 'false');
      Api.upload(window.APP_CONFIG.endpoints.announcements.create, formData).done(function () {
        Utils.showToast('Announcement created', 'success');
        closeModal();
        load();
      }).fail(function () {});
    });
  }

  window.AppViewHandlers.announcements = load;
  window.AppViewHandlers['announcement-detail'] = loadDetail;
})(jQuery);
