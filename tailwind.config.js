/** @type {import('tailwindcss').Config} */
module.exports = {
    content: ["./app/**/*.{js,jsx,ts,tsx}", "./components/**/*.{js,jsx,ts,tsx}"],
    presets: [require("nativewind/preset")],
    theme: {
        extend: {
            colors: {
                neon: {
                    blue: '#00E0FF',
                    green: '#00FF94',
                    yellow: '#FFD600',
                    red: '#FF2E2E',
                },
                glass: {
                    overlay: 'rgba(255, 255, 255, 0.1)',
                    border: 'rgba(255, 255, 255, 0.2)',
                }
            },
            fontFamily: {
                sans: ['Inter_400Regular'],
                bold: ['Inter_700Bold'],
                medium: ['Inter_500Medium'],
            }
        },
    },
    plugins: [],
}
