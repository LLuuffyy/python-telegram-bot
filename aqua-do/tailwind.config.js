/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        'bleu-principal': '#4A90D9',
        'bleu-fonce':     '#2C6FAC',
        'bleu-clair':     '#A8D4F5',
        'anthracite':     '#3D3D3D',
        'gris-texte':     '#6B7280',
        'gris-fond':      '#F4F6F9',
        'succes':         '#22C55E',
        'attention':      '#F59E0B',
        'danger':         '#EF4444',
      },
      fontFamily: {
        titre: ['Rajdhani', 'Exo 2', 'sans-serif'],
        corps: ['DM Sans', 'Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
