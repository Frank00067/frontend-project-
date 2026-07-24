window.APP_CONFIG = {
  // Change this to your deployed backend base, for example:
  // - Live backend: 'https://your-backend.onrender.com/api'
  // - Local backend: 'http://localhost:4000/api'
  apiBaseUrl: 'http://localhost:4000/api',
  storageKey: 'civic_events_auth',
  sessionStorage: false,
  endpoints: {
    auth: {
      register: '/auth/register',
      login: '/auth/login',
      me: '/auth/me',
    },
    events: {
      list: '/events',
      detail: (id) => `/events/${id}`,
      create: '/events',
      update: (id) => `/events/${id}`,
      delete: (id) => `/events/${id}`,
      registrants: (id) => `/event-registrations/event/${id}`,
      register: '/event-registrations',
      cancelRegistration: (id) => `/event-registrations/${id}`,
      myRegistrations: '/event-registrations/my-registrations',
      feedback: '/event-feedback',
      feedbackByEvent: (id) => `/event-feedback/event/${id}`,
    },
    announcements: {
      list: '/announcements',
      detail: (id) => `/announcements/${id}`,
      create: '/announcements',
      update: (id) => `/announcements/${id}`,
      delete: (id) => `/announcements/${id}`,
    },
    promos: {
      list: '/promos',
      detail: (id) => `/promos/${id}`,
      create: '/promos',
      update: (id) => `/promos/${id}`,
      delete: (id) => `/promos/${id}`,
    },
    notifications: {
      list: '/notifications',
      delete: (id) => `/notifications/${id}`,
    },
    dashboard: {
      admin: '/dashboard/admin',
      user: '/dashboard/user',
    },
    users: {
      list: '/users',
      detail: (id) => `/users/${id}`,
      toggleActive: (id) => `/users/${id}`,
    },
  },
};
