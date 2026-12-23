import { readFile } from 'node:fs/promises';

type UploadedFile = {
  filepath?: string;
  path?: string;
  originalFilename?: string;
  newFilename?: string;
  mimetype?: string;
  size?: number;
};


function normalizeFiles(input: any): UploadedFile[] {
  if (!input) return [];

  // A single uploaded file
  if (
    typeof input === 'object' &&
    (
      'filepath' in input ||
      'path' in input ||
      'originalFilename' in input
    )
  ) {
    return [input as UploadedFile];
  }

  // Multiple uploaded files
  if (Array.isArray(input)) {
    return input.flatMap((file) => normalizeFiles(file));
  }

  // Object containing uploaded files
  if (typeof input === 'object') {
    return Object.values(input).flatMap((value) =>
      normalizeFiles(value)
    );
  }

  return [];
}


function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };

    return entities[char];
  });
}

export default {
  async send(ctx: any) {
    try {
      const authenticatedUser = ctx.state.user;

      if (!authenticatedUser) {
        return ctx.unauthorized('Authentication required.');
      }

      const user = await strapi.db
        .query('plugin::users-permissions.user')
        .findOne({
          where: {
            id: authenticatedUser.id,
          },
          populate: {
            role: true,
          },
        });

      const allowedRoles = [
        'Administrator',
        'Editor',
      ];

      if (
        !user?.role ||
        !allowedRoles.includes(user.role.name)
      ) {
        return ctx.forbidden(
          'You do not have permission to send emails.'
        );
      }

      const { to, subject, body } = ctx.request.body || {};

      // 1. Validate required fields
      if (
        typeof to !== 'string' ||
        typeof subject !== 'string' ||
        typeof body !== 'string' ||
        !to.trim() ||
        !subject.trim() ||
        !body.trim()
      ) {
        return ctx.badRequest(
          'Recipient, subject and message are required.'
        );
      }

      // 2. Validate email
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(to.trim())) {
        return ctx.badRequest('Invalid email address.');
      }

      // 3. Get uploaded files
      const uploadedFiles = normalizeFiles(
        ctx.request.files?.files
      );

      strapi.log.info(
        `Number of uploaded files: ${uploadedFiles.length}`
      );

      for (const file of uploadedFiles) {
        strapi.log.info(
          JSON.stringify({
            filename: file.originalFilename,
            mimetype: file.mimetype,
            size: file.size,
            filepath: file.filepath,
          })
        );
      }

      // 4. Set attachment limits
      const MAX_FILES = 5;
      const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB

      if (uploadedFiles.length > MAX_FILES) {
        return ctx.badRequest(
          `Maximum ${MAX_FILES} attachments allowed.`
        );
      }

      // 5. Allowed file types
      const allowedTypes = [
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/webp',
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'text/plain',
      ];

      // 6. Convert uploaded files into email attachments
      const attachments: Array<{
        filename: string;
        content: Buffer;
        contentType: string;
      }> = [];

      for (const file of uploadedFiles) {
        const filePath = file.filepath || file.path;

        if (!filePath) {
          return ctx.badRequest('Invalid uploaded file.');
        }

        if (!file.mimetype || !allowedTypes.includes(file.mimetype)) {
          return ctx.badRequest(
            `Unsupported file type: ${file.originalFilename}`
          );
        }

        if (
          typeof file.size !== 'number' ||
          file.size > MAX_FILE_SIZE
        ) {
          return ctx.badRequest(
            `File exceeds the 10 MB limit: ${file.originalFilename}`
          );
        }

        // Read the uploaded file into memory
        const fileContent = await readFile(filePath);

        attachments.push({
          filename:
            file.originalFilename ||
            file.newFilename ||
            'attachment',

          // Use Buffer instead of filesystem path
          content: fileContent,

          contentType: file.mimetype,
        });
      }

      // 7. Get student data (your original example)
      const student = await strapi
        .documents('api::student-a.student-a')
        .findFirst();


      // 8. Prepare email content
      const safeSubject = escapeHtml(subject.trim());
      const safeBody = escapeHtml(body.trim()).replace(/\r?\n/g, '<br>');

      strapi.log.info(
        'Uploaded files: ' +
        JSON.stringify(ctx.request.files, null, 2)
      );

      // 9. Send email
      await strapi.plugin('email').service('email').send({
        to: to.trim(),
        subject: subject.trim(),

        text: `${body}\n\n${JSON.stringify(student ?? {})}`,

        html: `
          <div style="font-family: Arial, sans-serif;">
            <h2 style="color: rgb(255, 0, 0);">
              ${safeSubject}
            </h2>

            <p>${safeBody}</p>
          </div>
        `,

        attachments,
      });

      // 10. Return success
      return ctx.send({
        success: true,
        message: 'Email sent successfully!',
        attachmentCount: attachments.length,
        attachments: attachments.map(file => file.filename),
      });

    } catch (error: any) {
      strapi.log.error('Email sending failed:', {
        message: error.message,
        code: error.code,
        command: error.command,
        response: error.response,
        stack: error.stack,
      });

      return ctx.internalServerError(
        'Unable to send email.',
        {
          error: 'EMAIL_SENDING_FAILED',
        }
      );
    }
  },
};
