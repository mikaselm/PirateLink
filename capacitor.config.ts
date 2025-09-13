import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.replit.piratecalc',
  appName: 'Puzzle Pirates Companion',
  webDir: 'dist/public',
  server: {
    url: 'https://pirate-link-mikaselm.replit.app',
    androidScheme: 'https'
  }
};

export default config;
