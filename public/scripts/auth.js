(function () {
  const ROLE_HOME_PATHS = {
    user: '/dashboard',
    collector: '/collector',
    admin: '/admin-dashboard',
  };

  const PAGE_ACCESS = {
    '/dashboard': ['user'],
    '/admin-dashboard': ['admin'],
    '/collector': ['collector'],
    '/collector-dashboard': ['collector'],
    '/profile': ['user', 'collector', 'admin'],
    '/smart-request': ['user'],
    '/request-pickup': ['user'],
    '/pickup-history': ['user'],
    '/route-optimization': ['collector'],
    '/pickup-confirmation': ['user'],
  };

  function getUser() {
    try {
      return JSON.parse(localStorage.getItem('user') || 'null');
    } catch {
      return null;
    }
  }

  function getToken() {
    return localStorage.getItem('accessToken');
  }

  function roleHome(role) {
    return ROLE_HOME_PATHS[role] || '/dashboard';
  }

  function normalizePath(pathname) {
    const path = (pathname || window.location.pathname).split('?')[0].split('#')[0];
    return path.replace(/\.html$/, '').replace(/\/$/, '') || '/';
  }

  function canAccessPath(pathname, user = getUser()) {
    const roles = PAGE_ACCESS[normalizePath(pathname)];
    return !roles || (user && roles.includes(user.role));
  }

  function setSession(payload) {
    if (!payload?.user || !payload?.accessToken) return;
    localStorage.setItem('user', JSON.stringify(payload.user));
    localStorage.setItem('accessToken', payload.accessToken);
    sessionStorage.setItem('cookieSession', 'true');
  }

  function clearSession() {
    localStorage.removeItem('user');
    localStorage.removeItem('accessToken');
    sessionStorage.removeItem('cookieSession');
  }

  function loginPath(nextPath = window.location.pathname) {
    return `/login?next=${encodeURIComponent(nextPath || '/')}`;
  }

  function redirectToLogin(nextPath) {
    clearSession();
    window.location.replace(loginPath(nextPath));
  }

  function redirectAfterLogin(user, fallback) {
    const params = new URLSearchParams(window.location.search);
    const next = fallback || params.get('next');
    if (next && canAccessPath(next, user)) {
      window.location.href = next;
      return;
    }
    window.location.href = roleHome(user?.role);
  }

  async function authFetch(url, options = {}) {
    const { authHeader = true, ...fetchOptions } = options;
    const headers = Object.assign({}, fetchOptions.headers || {});
    const token = authHeader ? getToken() : null;
    if (token) headers.Authorization = `Bearer ${token}`;

    const response = await fetch(url, {
      credentials: 'same-origin',
      ...fetchOptions,
      headers,
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      if (response.status === 401) clearSession();
      const error = new Error(data.message || `Request failed (${response.status})`);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  }

  async function verifySession(options = {}) {
    const requiredRoles = options.roles || [];
    try {
      const data = await authFetch('/api/v1/users/me', { authHeader: options.authHeader === true });
      const user = data.data;
      localStorage.setItem('user', JSON.stringify(user));
      sessionStorage.setItem('cookieSession', 'true');

      if (requiredRoles.length && !requiredRoles.includes(user.role)) {
        window.location.replace(roleHome(user.role));
        return null;
      }

      return user;
    } catch {
      if (options.redirect !== false) redirectToLogin();
      return null;
    }
  }

  async function logout() {
    try {
      await authFetch('/api/v1/users/logout', { method: 'POST' });
    } catch {
      // Local cleanup still matters if the network request fails.
    } finally {
      clearSession();
      window.location.replace('/login');
    }
  }

  function isAuthenticated() {
    return Boolean(getUser() && sessionStorage.getItem('cookieSession') === 'true');
  }

  function updateNav() {
    const user = getUser();
    const authed = isAuthenticated();
    const authLinks = document.querySelectorAll('#navAuthLink, .nav-link[href="/login"]');

    authLinks.forEach((link) => {
      if (authed) {
        link.textContent = user?.role === 'collector' ? 'Collector' : user?.role === 'admin' ? 'Admin' : 'Dashboard';
        link.setAttribute('href', roleHome(user?.role));
      } else {
        link.textContent = 'Login';
        link.setAttribute('href', '/login');
      }
    });

    const profileLink = document.getElementById('navProfileLink');
    if (profileLink && !authed) profileLink.remove();
  }

  function initDashboardEmbedMode() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('embed') !== '1') return;

    document.body.classList.add('dashboard-embed');

    const notifyParentHeight = () => {
      if (window.parent === window) return;
      window.parent.postMessage(
        {
          source: 'garbigo-dashboard',
          type: 'resize',
          height: document.documentElement.scrollHeight,
        },
        window.location.origin
      );
    };

    const sectionByPath = {
      '/smart-request': 'pickup',
      '/request-pickup': 'pickup',
      '/pickup-history': 'history',
      '/rewards-program': 'rewards',
      '/rewards': 'rewards',
      '/route-optimization': 'routes',
      '/collector': 'dispatch',
      '/collector-dashboard': 'dispatch',
      '/dashboard': 'overview',
      '/profile': 'profile',
    };

    document.addEventListener('click', (event) => {
      const link = event.target.closest('a[href]');
      if (!link || window.parent === window) return;

      const url = new URL(link.getAttribute('href'), window.location.origin);
      if (url.origin !== window.location.origin) return;

      const section = sectionByPath[normalizePath(url.pathname)];
      if (!section) return;

      event.preventDefault();
      window.parent.postMessage(
        {
          source: 'garbigo-dashboard',
          section,
        },
        window.location.origin
      );
    });

    window.addEventListener('load', notifyParentHeight);
    window.addEventListener('resize', notifyParentHeight);
    setTimeout(notifyParentHeight, 100);
    setTimeout(notifyParentHeight, 800);

    if ('MutationObserver' in window) {
      new MutationObserver(notifyParentHeight).observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
      });
    }
  }

  function isGuestAuthPage() {
    const path = normalizePath();
    return path === '/login' || path === '/registration' || path === '/register';
  }

  function handleGuestAuthPage() {
    if (!isGuestAuthPage()) return false;

    if (isAuthenticated()) {
      verifySession({ redirect: false }).then((user) => {
        if (user) {
          window.location.replace(roleHome(user.role));
        } else {
          clearSession();
          updateNav();
        }
      });
    }

    return true;
  }

  function initPageAuth() {
    const body = document.body;
    if (!body) return;

    const joinIds = ['heroJoinBtn', 'ctaJoinBtn'];
    joinIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.style.display = isAuthenticated() ? 'none' : '';
    });

    if (handleGuestAuthPage()) {
      return;
    }

    if (body.dataset.authRequired === 'true') {
      const roles = (body.dataset.roles || '')
        .split(',')
        .map((role) => role.trim())
        .filter(Boolean);
      verifySession({ roles }).then(updateNav);
    }
  }

  function revalidateProtectedPage() {
    const body = document.body;
    if (!body || body.dataset.authRequired !== 'true') {
      updateNav();
      return;
    }

    const roles = (body.dataset.roles || '')
      .split(',')
      .map((role) => role.trim())
      .filter(Boolean);

    verifySession({ roles }).then(updateNav);
  }

  window.GarbigoAuth = {
    authFetch,
    canAccessPath,
    clearSession,
    getToken,
    getUser,
    isAuthenticated,
    logout,
    redirectAfterLogin,
    roleHome,
    setSession,
    verifySession,
  };

  document.addEventListener('DOMContentLoaded', function () {
    initDashboardEmbedMode();
    updateNav();
    initPageAuth();
  });

  window.addEventListener('pageshow', function (event) {
    if (event.persisted && handleGuestAuthPage()) {
      return;
    }

    if (event.persisted || document.body?.dataset.authRequired === 'true') {
      revalidateProtectedPage();
    }
  });
})();
