import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.techsomadhan.amartaka',
  appName: 'Amar Taka',
  webDir: 'dist',
  android: {
    allowMixedContent: false,
    backgroundColor: '#070B1F',
  },
  server: {
    androidScheme: 'https',
  },
}

export default config
