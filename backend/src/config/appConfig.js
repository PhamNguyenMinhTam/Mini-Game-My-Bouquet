export const defaultOrigins = 'http://127.0.0.1:5175,http://localhost:5175';

export function resolveAppConfig(origins = process.env.FRONTEND_ORIGINS || defaultOrigins) {
  return {
    allowedOrigins: new Set(origins.split(',').map(origin => origin.trim()).filter(Boolean)),
  };
}
