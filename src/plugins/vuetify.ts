/**
 * plugins/vuetify.ts
 *
 * Framework documentation: https://vuetifyjs.com
 */

import { createVuetify } from 'vuetify'
import '@mdi/font/css/materialdesignicons.css'
import '../styles/layers.css'
import 'vuetify/styles'

export default createVuetify({
  theme: {
    defaultTheme: 'aqvcTheme',
    themes: {
      aqvcTheme: {
        dark: true,
        colors: {
          primary: '#FFD700', // Vibrant Gold
          secondary: '#0D1B2A', // Deep Navy
          background: '#0B1A30', // Space Navy
          surface: '#1B263B',
          'on-surface': '#EAEAEA',
          'on-primary': '#0D1B2A',
          'on-secondary': '#EAEAEA',
          'surface-variant': '#1B263B',
          'on-surface-variant': '#EAEAEA',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FFC107',
          error: '#F44336',
        },
      },
    },
    utilities: false,
  },
  display: {
    mobileBreakpoint: 'md',
    thresholds: {
      xs: 0,
      sm: 600,
      md: 840,
      lg: 1145,
      xl: 1545,
      xxl: 2138,
    },
  },
})
