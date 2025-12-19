export const Colors = {
    dark: {
        text: '#ECEDEE',
        background: '#0D0D0D',
        tint: '#00E0FF', // Neon Blue/Cyan for primary actions
        icon: '#9BA1A6',
        tabIconDefault: '#9BA1A6',
        tabIconSelected: '#00E0FF',

        // Status Colors
        success: '#00FF94', // Neon Green
        warning: '#FFD600', // Neon Yellow
        danger: '#FF2E2E',  // Neon Red

        // UI Elements
        card: '#1A1A1A',
        border: '#333333',
        overlay: 'rgba(0,0,0,0.8)',
    },
    light: {
        // Fallback/Mirror for light mode if needed, but PRD specifies Dark Theme preference.
        text: '#11181C',
        background: '#fff',
        tint: '#0a7ea4',
        icon: '#687076',
        tabIconDefault: '#687076',
        tabIconSelected: '#0a7ea4',
        success: '#00C853',
        warning: '#FFD600',
        danger: '#D50000',
        card: '#F5F5F5',
        border: '#E0E0E0',
        overlay: 'rgba(255,255,255,0.8)',
    },
};
