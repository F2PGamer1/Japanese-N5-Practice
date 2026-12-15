import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sirjo.nihongobangla',
  appName: 'Nihongo Bangla',
  webDir: 'dist',
  bundledWebRuntime: false,
  backgroundColor: '#090d19',
  android: {
    allowMixedContent: false
  }
};

export default config;
