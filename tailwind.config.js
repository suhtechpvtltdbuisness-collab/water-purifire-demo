export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: { ink: '#102d42', navy: '#081a2b', aqua: '#82e2ee', teal: '#087f97', muted: '#617583', surface: '#f4f7fa' },
      boxShadow: { soft: '0 18px 48px #153b5016', card: '0 8px 30px #18374a0a', premium: '0 20px 48px #19384c22' },
      fontFamily: { sans: ['Inter', 'Aptos', 'Segoe UI', 'system-ui', 'sans-serif'] },
    },
  },
  plugins: [],
};
