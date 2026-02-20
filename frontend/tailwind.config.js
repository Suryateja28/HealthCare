/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: {
                    DEFAULT: '#6366f1',
                    glow: 'rgba(99, 102, 241, 0.4)',
                },
                accent: {
                    DEFAULT: '#a855f7',
                    glow: 'rgba(168, 85, 247, 0.4)',
                },
                dark: {
                    bg: '#030712',
                    card: 'rgba(30, 41, 59, 0.5)',
                },
                glass: {
                    DEFAULT: 'rgba(255, 255, 255, 0.03)',
                    border: 'rgba(255, 255, 255, 0.1)',
                },
            },
            fontFamily: {
                sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
            },
            animation: {
                'reveal-up': 'revealUp 0.6s cubic-bezier(0.4, 0, 0.2, 1) backwards',
                'soft-fade': 'softFade 0.8s ease-out forwards',
                'pulse-glow': 'pulseGlow 2s infinite',
                'float': 'float 3s ease-in-out infinite',
                'skeleton-pulse': 'skeletonPulse 1.5s infinite linear',
            },
            keyframes: {
                revealUp: {
                    'from': { opacity: '0', transform: 'translateY(20px)' },
                    'to': { opacity: '1', transform: 'translateY(0)' },
                },
                softFade: {
                    'from': { opacity: '0' },
                    'to': { opacity: '1' },
                },
                pulseGlow: {
                    '0%, 100%': { boxShadow: '0 0 10px rgba(99, 102, 241, 0.2)' },
                    '50%': { boxShadow: '0 0 20px rgba(99, 102, 241, 0.5)' },
                },
                float: {
                    '0%, 100%': { transform: 'translateY(0)' },
                    '50%': { transform: 'translateY(-10px)' },
                },
                skeletonPulse: {
                    'from': { backgroundPosition: '200% 0' },
                    'to': { backgroundPosition: '-200% 0' },
                },
            },
            backgroundImage: {
                'aurora': `
          radial-gradient(at 0% 0%, rgba(99, 102, 241, 0.15) 0, transparent 50%),
          radial-gradient(at 100% 0%, rgba(168, 85, 247, 0.15) 0, transparent 50%),
          radial-gradient(at 50% 100%, rgba(59, 130, 246, 0.15) 0, transparent 50%)
        `,
            },
        },
    },
    plugins: [],
}
