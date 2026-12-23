import type { Core } from '@strapi/strapi';

const config: Core.Config.Middlewares = [
  'strapi::logger',
  'strapi::errors',
  {
    name: 'strapi::body',
    config: {
      multipart: true,
    },
  },
  'strapi::security',
  {
    name: 'strapi::cors',
    config: {
      origin: process.env.FRONTEND_ORIGINS
        ? process.env.FRONTEND_ORIGINS.split(',').map(origin => origin.trim()).filter(Boolean)
        : process.env.NODE_ENV === 'production'
          ? []
          : ['http://127.0.0.1:5173', 'http://localhost:5173'],
      credentials: true,
      headers: [
        'Content-Type',
        'Authorization',
        'Origin',
        'Accept',
      ],
      methods: [
        'GET',
        'POST',
        'PUT',
        'PATCH',
        'DELETE',
        'OPTIONS',
      ],
    },
  },
  'strapi::poweredBy',
  'strapi::query',
  'strapi::session',
  'strapi::favicon',
  'strapi::public',
];

export default config;
