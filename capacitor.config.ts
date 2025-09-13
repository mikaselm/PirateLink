import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.replit.piratecalc',
  appName: 'Puzzle Pirates Companion',
  webDir: 'dist/public',
  server: {
    url: 'https://your-replit-app-url.replit.app',
    androidScheme: 'https'
  }
};

export default config;
