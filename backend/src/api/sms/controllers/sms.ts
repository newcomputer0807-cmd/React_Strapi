import type { Context } from 'koa';
import twilio from 'twilio';

export default {
  async send(ctx: Context) {
    if (!ctx.state.user) return ctx.unauthorized('Sign in to send messages.');
    const user = await strapi.db.query('plugin::users-permissions.user').findOne({
      where: { id: ctx.state.user.id },
      populate: { role: true },
    });
    if (!['Administrator', 'Editor'].includes(user?.role?.name)) {
      return ctx.forbidden('You cannot send SMS messages.');
    }

    const request = ctx.request as Context['request'] & {
      body?: { recipients?: unknown; message?: unknown };
    };
    const { recipients, message } = request.body ?? {};
    if (typeof message !== 'string' || !message.trim() || message.length > 1600) {
      return ctx.badRequest('Enter a message of up to 1,600 characters.');
    }
    if (!Array.isArray(recipients) || !recipients.length || recipients.length > 20 ||
        recipients.some(r => typeof r?.documentId !== 'string' || !r.documentId ||
          typeof r.phoneNumber !== 'string' || !/^\+[1-9]\d{6,14}$/.test(r.phoneNumber))) {
      return ctx.badRequest('Select 1–20 students with valid international phone numbers.');
    }

    // Check for changes since the preview before sending anything.
    const students = await strapi.documents('api::student-a.student-a').findMany({
      status: 'published',
      filters: { documentId: { $in: recipients.map(r => r.documentId) } },
      fields: ['phoneNumber'],
    });
    const numbers = new Map(students.map(s => [s.documentId, s.phoneNumber]));
    if (recipients.some(r => numbers.get(r.documentId) !== r.phoneNumber)) {
      return ctx.badRequest('Student details changed. Refresh and select the students again.');
    }

    const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_PHONE_NUMBER: from } = process.env;
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !from) {
      return ctx.serviceUnavailable('SMS is not configured.');
    }
    const client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
    const destinations = new Set(numbers.values());
    let accepted = 0;
    for (const to of destinations) {
      if (!to) continue;
      try {
        const result = await client.messages.create({ to, from, body: message.trim() });
        if (!['failed', 'undelivered', 'canceled'].includes(result.status)) accepted++;
      } catch {
        strapi.log.warn('SMS submission could not be confirmed.');
      }
    }
    return ctx.send({ accepted, unconfirmed: destinations.size - accepted });
  },
};
