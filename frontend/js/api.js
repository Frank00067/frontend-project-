window.Api = (function ($) {
  function buildUrl(endpoint) {
    if (typeof endpoint === 'function') {
      endpoint = endpoint();
    }
    return window.APP_CONFIG.apiBaseUrl + endpoint;
  }

  function request(method, endpoint, data, options) {
    options = options || {};
    const url = buildUrl(endpoint);
    const headers = Object.assign({}, Auth.getAuthHeader(), options.headers || {});
    const isFormData = data instanceof FormData;

    return $.ajax({
      url: url,
      method: method,
      data: isFormData ? data : JSON.stringify(data),
      contentType: isFormData ? false : 'application/json',
      processData: !isFormData,
      headers: headers,
      ...options,
    }).fail(function (jqXHR) {
      handleError(jqXHR);
      if (options.error) options.error(jqXHR);
    });
  }

  function handleError(jqXHR) {
    let message = 'An unexpected error occurred.';
    if (jqXHR.status === 401) {
      Auth.clearAuth();
      window.location.href = '?view=login';
      message = 'Session expired. Please log in again.';
    } else if (jqXHR.status === 403) {
      message = 'Access denied. Contact administrator.';
    } else if (jqXHR.responseJSON && jqXHR.responseJSON.message) {
      message = jqXHR.responseJSON.message;
    } else if (jqXHR.responseJSON && jqXHR.responseJSON.error) {
      message = jqXHR.responseJSON.error;
    }
    if (!jqXHR.options || !jqXHR.options.silent) {
      showToast(message, 'error');
    }
  }

  return {
    get: function (endpoint, options) {
      return request('GET', endpoint, null, options);
    },
    post: function (endpoint, data, options) {
      return request('POST', endpoint, data, options);
    },
    put: function (endpoint, data, options) {
      return request('PUT', endpoint, data, options);
    },
    patch: function (endpoint, data, options) {
      return request('PATCH', endpoint, data, options);
    },
    delete: function (endpoint, options) {
      return request('DELETE', endpoint, null, options);
    },
    upload: function (endpoint, formData, options) {
      return request('POST', endpoint, formData, Object.assign({}, options, {
        contentType: false,
        processData: false,
      }));
    },
  };
})(jQuery);
