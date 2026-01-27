/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        // Logo font options - trying different pixel fonts to match target
        logo: ['"DotGothic16"', 'cursive'],
        'logo-vt': ['"VT323"', 'monospace'],
        'logo-silk': ['"Silkscreen"', 'cursive'],
        'logo-pixel': ['"Press Start 2P"', 'cursive'],
        // Body font - SF Pro Display (Apple system font with fallbacks)
        body: ['-apple-system', 'BlinkMacSystemFont', '"SF Pro Display"', '"Segoe UI"', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        // Heading font - CCRegeneration (commercial, with fallback)
        heading: ['"CCRegeneration"', '"SF Pro Display"', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
