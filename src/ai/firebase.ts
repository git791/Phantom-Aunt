import { getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { initializeAppCheck, ReCaptchaEnterpriseProvider } from 'firebase/app-check';
import { getAI, GoogleAIBackend, type AI } from 'firebase/ai';

let cachedAi: AI | null | undefined;

const readEnv = (key: string): string => {
  const env = import.meta.env as Record<string, string | boolean | undefined>;
  const value = env[key];
  return typeof value === 'string' ? value.trim() : '';
};

const readFirebaseOptions = (): { options: FirebaseOptions; recaptchaKey: string } | null => {
  const apiKey = readEnv('VITE_FIREBASE_API_KEY');
  const projectId = readEnv('VITE_FIREBASE_PROJECT_ID');
  const appId = readEnv('VITE_FIREBASE_APP_ID');
  const recaptchaKey = readEnv('VITE_RECAPTCHA_SITE_KEY');

  if (!apiKey || !projectId || !appId || !recaptchaKey) {
    return null;
  }

  return {
    options: {
      apiKey,
      authDomain: readEnv('VITE_FIREBASE_AUTH_DOMAIN') || undefined,
      projectId,
      storageBucket: readEnv('VITE_FIREBASE_STORAGE_BUCKET') || undefined,
      messagingSenderId: readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID') || undefined,
      appId,
    },
    recaptchaKey,
  };
};

export const getFirebaseAI = (): AI | null => {
  if (cachedAi !== undefined) {
    return cachedAi;
  }

  const config = readFirebaseOptions();
  if (!config) {
    cachedAi = null;
    return null;
  }

  const existing = getApps()[0];
  const app = existing ?? initializeApp(config.options);

  initializeAppCheck(app, {
    provider: new ReCaptchaEnterpriseProvider(config.recaptchaKey),
    isTokenAutoRefreshEnabled: true,
  });

  cachedAi = getAI(app, { backend: new GoogleAIBackend() });
  return cachedAi;
};
