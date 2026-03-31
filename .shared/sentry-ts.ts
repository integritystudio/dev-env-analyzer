import * as Sentry from '@sentry/node';

export function initSentry(serviceName: string): void {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn) return;

  Sentry.init({
    dsn,
    environment: process.env.SENTRY_ENVIRONMENT || 'development',
    beforeSend(event) {
      event.tags = { ...event.tags, service: serviceName };
      return event;
    },
  });
}

export { Sentry };
