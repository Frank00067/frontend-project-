(function ($) {
  let currentEventId = null;
  let eventsPage = 1;
  const eventsLimit = 9;

  function init() {
    $('#btn-create-event').off('click').on('click', function () {
      if (!Utils.requireAdmin()) return;
      openEventModal();
    });

    $('#events-search').off('input').on('input', Utils.debounce(function () {
      eventsPage = 1;
      loadEvents();
    }, 400));
  }

  function loadEvents() {
    const query = $('#events-search').val();
    const params = { page: eventsPage, limit: eventsLimit };
    if (query) params.search = query;
    const url = $.param(params);

    Utils.showSkeleton('#events-list', eventsLimit);
    Api.get(window.APP_CONFIG.endpoints.events.list + '?' + url).done(function (res) {
      const items = res.data || [];
      const container = $('#events-list');
      container.empty();
      if (!items.length) {
        Utils.showEmpty('#events-list', 'No events found.');
        return;
      }

      items.forEach(function (ev) {
        const imageUrl = ev.metadata && ev.metadata.image_url ? Utils.getFileUrl(ev.metadata.image_url) : '';
        const imageHtml = imageUrl
          ? '<img src="' + Utils.escapeHtml(imageUrl) + '" alt="" loading="lazy" class="h-48 w-full object-cover rounded-t-lg" />'
          : '<div class="h-48 w-full bg-slate-100 rounded-t-lg flex items-center justify-center text-slate-400 text-sm">No image</div>';

        const card = $(
          '<div class="bg-white rounded-xl border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow">' +
            imageHtml +
            '<div class="p-4">' +
              '<h3 class="font-semibold text-slate-900 line-clamp-2">' + Utils.escapeHtml(ev.title) + '</h3>' +
              '<p class="mt-1 text-sm text-slate-500">' + Utils.formatDate(ev.starts_at) + '</p>' +
              '<p class="mt-1 text-sm text-slate-500 line-clamp-2">' + Utils.escapeHtml(ev.description || '') + '</p>' +
              '<div class="mt-3 flex items-center gap-3">' +
                '<a href="#event-detail?id=' + ev.id + '" class="nav-link text-blue-600 text-sm font-medium hover:text-blue-500">View &rarr;</a>' +
                (Auth.isAdmin() ? '<button class="quick-edit-event text-slate-600 text-xs underline" data-id="' + ev.id + '">Quick edit</button>' : '') +
              '</div>' +
            '</div>' +
          '</div>'
        );
        container.append(card);
      });

      $('.quick-edit-event').off('click').on('click', function () { openEventModal($(this).data('id')); });
    }).fail(function () {
      $('#events-list').html('<p class="text-red-600">Failed to load events. Please try again.</p>');
    });
  }

  function loadEvent(params) {
    const id = params && params.id ? params.id : currentEventId;
    if (!id) return;
    currentEventId = id;

    $.when(
      Api.get(window.APP_CONFIG.endpoints.events.detail(id)),
      Api.get(window.APP_CONFIG.endpoints.events.feedbackByEvent(id)),
      Api.get(window.APP_CONFIG.endpoints.events.registrants(id))
    ).done(function (evRes, fbRes, regRes) {
      const ev = evRes[0].status === 200 ? evRes[0].data : null;
      const feedbacks = (fbRes && fbRes[0] && fbRes[0].status === 200) ? fbRes[0].data : [];
      const registrants = (regRes && regRes[0] && regRes[0].status === 200) ? regRes[0].data : [];
      renderEventDetail(ev, feedbacks, registrants);
    }).fail(function () {
      Utils.showToast('Failed to load event', 'error');
    });
  }

  function renderEventDetail(ev, feedbacks, registrants) {
    if (!ev) return $('#event-detail-container').html('<p class="text-slate-500">Event not found.</p>');
    const user = Auth.getUser();
    const isAdmin = Auth.isAdmin();
    const imageUrl = ev.metadata && ev.metadata.image_url ? Utils.getFileUrl(ev.metadata.image_url) : '';
    const imageHtml = imageUrl
      ? '<img src="' + Utils.escapeHtml(imageUrl) + '" alt="' + Utils.escapeHtml(ev.title) + ' image" class="w-full h-64 object-cover rounded-lg mb-4" />'
      : '';

    let html = '';
    html += '<div class="flex items-start justify-between gap-3">';
    html += '<div>';
    html += imageHtml;
    html += '<h1 class="text-2xl font-bold text-slate-900">' + Utils.escapeHtml(ev.title) + '</h1>';
    html += '<div class="mt-2 text-sm text-slate-500">' + Utils.formatDate(ev.starts_at) + ' &mdash; ' + Utils.formatDate(ev.ends_at) + ' &middot; ' + Utils.escapeHtml(ev.location || '') + '</div>';
    html += '</div>';
    if (isAdmin) {
      html += '<div class="flex gap-2">';
      html += '<button class="edit-event-btn rounded-lg border border-slate-300 px-3 py-2 text-sm" data-id="' + ev.id + '">Edit</button>';
      html += '<button class="delete-event-btn rounded-lg border border-red-200 text-red-600 px-3 py-2 text-sm" data-id="' + ev.id + '">Delete</button>';
      html += '</div>';
    }
    html += '</div>';
    html += '<p class="mt-4 text-slate-700 whitespace-pre-wrap">' + Utils.escapeHtml(ev.description || '') + '</p>';

    if (user && !isAdmin) {
      html += '<div class="mt-4"><button id="register-event-btn" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Register</button></div>';
    }

    $('#event-detail-container').html(html);

    renderFeedbackSection(feedbacks, ev.id, user, isAdmin);
    renderRegistrantsSection(registrants, isAdmin);

    $('.edit-event-btn').off('click').on('click', function () { openEventModal($(this).data('id')); });
    $('.delete-event-btn').off('click').on('click', function () { deleteEvent($(this).data('id')); });
    if ($('#register-event-btn').length) {
      $('#register-event-btn').off('click').on('click', function () { registerForEvent(ev.id); });
    }
  }

  function renderFeedbackSection(feedbacks, eventId, user, isAdmin) {
    const container = $('#feedback-list');
    container.empty();
    if (!feedbacks.length) {
      Utils.showEmpty('#feedback-list', 'No feedback yet.');
      return;
    }

    let html = '<div class="divide-y divide-slate-200">';
    feedbacks.forEach(function (fb) {
      html += '<div class="py-3">';
      html += '<div class="flex items-center gap-2">';
      html += '<span class="text-amber-500 text-sm">' + Utils.stars(fb.rating) + '</span>';
      html += '<span class="text-xs text-slate-500">' + Utils.escapeHtml(fb.user && fb.user.full_name ? fb.user.full_name : 'User') + '</span>';
      html += '</div>';
      html += '<p class="mt-1 text-sm text-slate-700">' + Utils.escapeHtml(fb.comment || '') + '</p>';
      html += '</div>';
    });
    html += '</div>';
    container.html(html);

    const avg = feedbacks.reduce(function (s, f) { return s + (parseInt(f.rating, 10) || 0); }, 0);
    const avgText = feedbacks.length ? 'Average: ' + (avg / feedbacks.length).toFixed(1) + '/5' : '';
    $('#feedback-average').text(avgText);

    const mine = user && feedbacks.some(function (f) { return f.user_id === user.id; });
    if (!mine && user && !isAdmin) {
      $('#feedback-form').removeClass('hidden');
    }
  }

  function renderRegistrantsSection(registrants, isAdmin) {
    const container = $('#registrants-list');
    if (!isAdmin) {
      container.html('<p class="text-sm text-slate-500">Admin only.</p>');
      return;
    }
    if (!registrants || !registrants.length) {
      Utils.showEmpty('#registrants-list', 'No registrants yet.');
      return;
    }
    let html = '<ul class="divide-y divide-slate-200">';
    registrants.forEach(function (r) {
      html += '<li class="py-2 text-sm text-slate-700">' + Utils.escapeHtml(r.user && r.user.full_name ? r.user.full_name : 'User') + ' &middot; <span class="text-slate-500">' + Utils.formatDate(r.created_at) + '</span></li>';
    });
    html += '</ul>';
    container.html(html);
  }

  function submitFeedback(eventId) {
    const rating = $('#feedback-rating').val();
    const comment = $('#feedback-comment').val();
    if (!rating) return Utils.showToast('Please select a rating', 'warning');
    Api.post(window.APP_CONFIG.endpoints.events.feedback, {
      event_id: eventId,
      rating: parseInt(rating, 10),
      comment: comment,
    }).done(function () {
      Utils.showToast('Feedback submitted', 'success');
      $('#feedback-form')[0].reset();
      loadEvent({ id: eventId });
    }).fail(function () {});
  }

  function registerForEvent(eventId) {
    Api.post(window.APP_CONFIG.endpoints.events.register, { event_id: eventId }).done(function () {
      Utils.showToast('Registered successfully', 'success');
      if ($('#register-event-btn').length) {
        $('#register-event-btn').replaceWith('<span class="text-sm text-green-700 font-medium">Registered</span>');
      }
    }).fail(function () {});
  }

  function deleteEvent(id) {
    if (!confirm('Delete this event?')) return;
    Api.delete(window.APP_CONFIG.endpoints.events.delete(id)).done(function () {
      Utils.showToast('Event deleted', 'success');
      window.location.hash = 'events';
    }).fail(function () {});
  }

  function openEventModal(id) {
    const isEdit = !!id;
    const title = isEdit ? 'Edit Event' : 'Create Event';
    const content = `
      <form id="event-form" class="space-y-3">
        <div>
          <label class="block text-sm font-medium text-slate-700">Title</label>
          <input id="event-title" type="text" required class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label class="block text-sm font-medium text-slate-700">Description</label>
          <textarea id="event-description" rows="3" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"></textarea>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-slate-700">Location</label>
            <input id="event-location" type="text" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700">Image</label>
            <input id="event-image" type="file" accept="image/*" class="mt-1 block w-full text-sm" />
            <img id="event-image-preview" class="mt-2 h-32 w-full object-cover rounded-lg hidden" alt="" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-sm font-medium text-slate-700">Starts at</label>
            <input id="event-starts" type="datetime-local" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label class="block text-sm font-medium text-slate-700">Ends at</label>
            <input id="event-ends" type="datetime-local" class="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
        <div class="flex items-center gap-2">
          <input id="event-published" type="checkbox" checked class="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500" />
          <label for="event-published" class="text-sm text-slate-700">Published</label>
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" id="close-event-modal" class="rounded-lg border border-slate-300 px-4 py-2 text-sm hover:bg-slate-50">Cancel</button>
          <button type="submit" class="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500">Save</button>
        </div>
      </form>
    `;
    openModal(title, content);
    $('#close-event-modal').on('click', closeModal);

    const preview = $('#event-image-preview');
    $('#event-image').off('change').on('change', function (e) {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      if (!file.type.startsWith('image/')) return Utils.showToast('Please select an image file', 'warning');
      if (file.size > 5 * 1024 * 1024) return Utils.showToast('Image must be under 5MB', 'warning');
      const reader = new FileReader();
      reader.onload = function (ev) { preview.attr('src', ev.target.result).removeClass('hidden'); };
      reader.readAsDataURL(file);
    });

    if (isEdit) {
      Api.get(window.APP_CONFIG.endpoints.events.detail(id)).done(function (res) {
        const ev = res.data;
        $('#event-title').val(ev.title || '');
        $('#event-description').val(ev.description || '');
        $('#event-location').val(ev.location || '');
        $('#event-starts').val(ev.starts_at ? ev.starts_at.slice(0, 16) : '');
        $('#event-ends').val(ev.ends_at ? ev.ends_at.slice(0, 16) : '');
        $('#event-published').prop('checked', ev.published !== false);
        if (ev.metadata && ev.metadata.image_url) preview.attr('src', Utils.getFileUrl(ev.metadata.image_url)).removeClass('hidden');
      }).fail(function () { closeModal(); });
    }

    $('#event-form').off('submit').on('submit', function (e) {
      e.preventDefault();
      saveEvent(id, isEdit);
    });
  }

  function saveEvent(id, isEdit) {
    const formData = new FormData();
    const payload = {
      title: $('#event-title').val(),
      description: $('#event-description').val(),
      location: $('#event-location').val(),
      starts_at: $('#event-starts').val(),
      ends_at: $('#event-ends').val(),
      published: $('#event-published').is(':checked'),
    };
    const fileInput = document.getElementById('event-image');
    if (fileInput && fileInput.files && fileInput.files[0]) {
      if (fileInput.files[0].size > 5 * 1024 * 1024) return Utils.showToast('Image must be under 5MB', 'warning');
      formData.append('image', fileInput.files[0]);
    }
    if (!isEdit) formData.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

    const promise = isEdit
      ? Api.put(window.APP_CONFIG.endpoints.events.update(id), formData, { silent: true })
      : Api.post(window.APP_CONFIG.endpoints.events.create, formData, { silent: true });

    promise.done(function () {
      Utils.showToast('Event saved', 'success');
      closeModal();
      loadEvents();
      if (currentEventId) loadEvent({ id: currentEventId });
    }).fail(function () {});
  }

  // Role guard: event routing uses explicit view handling below
  window.AppViewHandlers.events = function (params) {
    init();
    currentEventId = params && params.id ? params.id : null;
    if (currentEventId) {
      $('.view-section').addClass('hidden');
      $('#view-event-detail').removeClass('hidden');
      loadEvent({ id: currentEventId });
    } else {
      loadEvents();
    }
  };
  window.AppViewHandlers['event-detail'] = function (params) {
    window.AppViewHandlers.events(params);
  };
})(jQuery);
