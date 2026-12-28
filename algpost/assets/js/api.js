window.AlgPostAPI = (function ($) {
  function request(endpoint, options) {
    const opts = options || {};
    const cfg = window.ALGPOST_CONFIG;
    if (cfg.USE_MOCK_DATA) {
      return $.Deferred().resolve(opts.mockFallback).promise();
    }
    return $.ajax({
      url: cfg.API_BASE_URL + endpoint,
      method: opts.method || "GET",
      contentType: "application/json",
      data: opts.data ? JSON.stringify(opts.data) : undefined
    });
  }

  return {
    // Endpoint proposé, à confirmer avec l’équipe backend
    getStats: p => request(window.ALGPOST_CONFIG.ENDPOINTS.statsComparison + "?" + $.param(p), { mockFallback: window.ALGPOST_CONFIG.USE_MOCK_DATA ? window.AlgPostTestData(p) : null }),
    getDashboard: () => request(window.ALGPOST_CONFIG.ENDPOINTS.dashboard, { mockFallback: window.ALGPOST_MOCK.dashboard }),
    getImportsQueue: () => request(window.ALGPOST_CONFIG.ENDPOINTS.importsQueue, { mockFallback: window.ALGPOST_MOCK.importsQueue }),
    getFiles: () => request(window.ALGPOST_CONFIG.ENDPOINTS.files, { mockFallback: window.ALGPOST_MOCK.files }),
    searchOperations: () => request(window.ALGPOST_CONFIG.ENDPOINTS.operationsSearch, { mockFallback: window.ALGPOST_MOCK.operationsSearch }),
    getBureaux: () => request(window.ALGPOST_CONFIG.ENDPOINTS.bureaux, { mockFallback: window.ALGPOST_MOCK.bureaux }),
    getQuality: () => request(window.ALGPOST_CONFIG.ENDPOINTS.quality, { mockFallback: window.ALGPOST_MOCK.quality }),
    getUsers: () => request(window.ALGPOST_CONFIG.ENDPOINTS.users, { mockFallback: window.ALGPOST_MOCK.users })
  };
})(jQuery);
