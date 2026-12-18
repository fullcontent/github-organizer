// Configuração compartilhada do Tailwind (CDN). Deve ser carregada DEPOIS do script cdn.tailwindcss.com.
// Tema inspirado no portal do Changelogfy: cinzas neutros (sem tom azulado) e fonte Inter.
tailwind.config = {
    darkMode: 'class',
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'sans-serif']
            },
            colors: {
                gray: {
                    50: '#fafafa',
                    100: '#f5f5f5',
                    200: '#e5e5e5',
                    300: '#d4d4d4',
                    400: '#a1a1a1',
                    500: '#737373',
                    600: '#525252',
                    700: '#262626',
                    800: '#171717',
                    900: '#0a0a0a',
                    950: '#050505'
                }
            }
        }
    }
};
