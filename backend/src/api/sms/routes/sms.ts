export default {
  routes: [{
    method: 'POST',
    path: '/sms/send',
    handler: 'api::sms.sms.send',
    config: { auth: {} },
  }],
};
