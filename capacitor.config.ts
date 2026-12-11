import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'com.codewithvivek.app',
  appName: 'Code with Vivek',
  webDir: 'dist',
  bundledWebRuntime: false,
  server: { androidScheme: 'https' },
}

export default config
