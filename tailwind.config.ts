import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/features/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-manrope)'],
      },
      colors: {
        // Quiet Canvas color palette
        'canvas': {
          // Warm background
          'bg': '#faf8f5',
          'bg-alt': '#f5f3f0',
        },
        'calm': {
          // Deep charcoal text
          'text': '#1a1714',
          'text-secondary': '#565350',
          'text-tertiary': '#8b8580',
        },
        'accent': {
          // Muted slate-blue for focus and primary actions
          'primary': '#5b7a8b',
          'primary-light': '#7b94a3',
          'primary-hover': '#4a6877',
        },
        'complete': {
          // Subdued sage for completion
          'bg': '#d4e8df',
          'text': '#417a5e',
        },
        'error': {
          // Softened red for errors
          'bg': '#fce8e8',
          'text': '#a86666',
        },
      },
      spacing: {
        // 8px base spacing system
        'xs': '0.5rem', // 8px
        'sm': '1rem',   // 16px
        'md': '1.5rem', // 24px
        'lg': '2rem',   // 32px
        'xl': '2.5rem', // 40px
        '2xl': '3rem',  // 48px
      },
      fontSize: {
        // Type scale with spacing-driven hierarchy
        'xs': ['0.75rem', { lineHeight: '1rem', letterSpacing: '0em' }],
        'sm': ['0.875rem', { lineHeight: '1.25rem', letterSpacing: '0em' }],
        'base': ['1rem', { lineHeight: '1.5rem', letterSpacing: '0em' }],
        'lg': ['1.125rem', { lineHeight: '1.75rem', letterSpacing: '0em' }],
        'xl': ['1.25rem', { lineHeight: '1.75rem', letterSpacing: '0em' }],
        '2xl': ['1.5rem', { lineHeight: '2rem', letterSpacing: '-0.01em' }],
        '3xl': ['1.875rem', { lineHeight: '2.25rem', letterSpacing: '-0.01em' }],
      },
      borderRadius: {
        // Subtle rounded corners (not too sharp, not too rounded)
        'sm': '0.25rem',
        'md': '0.375rem',
        'lg': '0.5rem',
      },
      backgroundColor: {
        'page': '#faf8f5',         // Warm off-white background
        'surface': '#ffffff',      // Cards and elevated surfaces
        'surface-alt': '#f5f3f0',  // Secondary surfaces
        'canvas-bg': '#faf8f5',
        'canvas-bg-alt': '#f5f3f0',
        'accent-primary': '#5b7a8b',
        'accent-primary-light': '#7b94a3',
        'accent-primary-hover': '#4a6877',
        'error-bg': '#fce8e8',
        'complete-bg': '#d4e8df',
      },
      textColor: {
        'calm-text': '#1a1714',
        'calm-text-secondary': '#565350',
        'calm-text-tertiary': '#8b8580',
        'error-text': '#a86666',
        'complete-text': '#417a5e',
      },
      borderColor: {
        'subtle': '#ede9e4',
        'calm': '#d4d0ca',
        'accent-primary': '#5b7a8b',
        'error-text': '#a86666',
      },
      ringColor: {
        'accent-primary': '#5b7a8b',
        'error-text': '#a86666',
      },
      boxShadow: {
        // Restrained subtle shadows
        'sm': '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
        'md': '0 2px 4px 0 rgba(0, 0, 0, 0.08)',
        'none': 'none',
      },
    },
  },
  plugins: [],
};

export default config;
