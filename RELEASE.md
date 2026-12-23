# Student Management release

Use Node 24 and run npm ci separately in frontend and backend.

## Deployment settings

- Serve frontend/dist over HTTPS. Forward /api and /uploads to Strapi before applying the index.html fallback for browser routes. Preserve cookies and configure HTTPS detection at your trusted reverse proxy.
- The production frontend defaults to the current origin. For a separate same-site API, set VITE_API_URL to the HTTPS API origin before building and FRONTEND_ORIGINS to the comma-separated frontend origins on Strapi. Use exact origins without trailing slashes.
- Set NODE_ENV=production for Strapi. Keep COOKIE_SECURE=true. Supply fresh secrets for the keys in backend/.env.example through the deployment environment. Set DATABASE_CLIENT=postgres and configure the PostgreSQL connection and persistent upload storage.
- Configure SMTP_HOST, SMTP_PORT (default 465), SMTP_USERNAME, SMTP_PASSWORD and SMTP_FROM. Verify the sender and confirmation redirect in staging.
- Check registration settings and role permissions in Strapi. Student reads require Viewer, Editor or Administrator. Editors and Administrators can send email. Only Administrators can delete. Review the default role before opening registration.

## Release checks

For SMS, configure TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN and TWILIO_PHONE_NUMBER on the server. Restart Strapi and enable the SMS send permission for Administrator and Editor in Users & Permissions. Keep it disabled for Public. Run node --test sms.test.cjs in backend after building. Check delivery status in Twilio before retrying an uncertain submission.

1. In frontend run npm run lint and npm run build.
2. In backend run npm run build then node --test email.test.cjs. Start the service with npm start.
3. In staging test signup, confirmation, login, session refresh, logout, role restrictions and attachment delivery to a test inbox. Verify database backup and restore before rollout.
