
export default {
  routes: [
    {
      method: 'POST',
      path: '/emails/send',
      handler: 'api::email.email.send',
      config: {
        auth: {},
      },
    },
  ],
};
