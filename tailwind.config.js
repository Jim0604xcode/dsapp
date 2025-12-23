// tailwind.config.js
import colors from './components/ui/colors';
import nativewindPreset from 'nativewind/preset';

/** @type {import('tailwindcss').Config} */
export default {
  content: ['./app/**/*.{js,jsx,ts,tsx}', './components/**/*.{js,jsx,ts,tsx}'],
  presets: [nativewindPreset],
  darkMode: 'class',
  theme: {
    extend: {
      colors,
      fontFamily: {
        // for chiron hei hk font
        base_400: ['ChironHeiHK_400Regular', 'system-ui'],
        base_500: ['ChironHeiHK_500Medium', 'system-ui'],
        bold_700: ['ChironHeiHK_700Bold', 'system-ui'],
      },
      fontSize: {
        xs: ['12px', '1.5'],
        sm: ['14px', '1.5'],
        base: ['16px', '1.5'],
        lg: ['18px', '1.5'],
        xl: ['20px', '1.5'],
        '2xl': ['24px', '1.5'],
        '3xl': ['30px', '1.5'],
        '4xl': ['36px', '1.5'],
        '5xl': ['48px', '1.5'],
      },
    },
  },
  plugins: [],
};
