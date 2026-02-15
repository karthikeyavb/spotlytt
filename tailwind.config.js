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
                    light: '#A78BFA', // Violet 400
                    DEFAULT: '#8B5CF6', // Violet 500
                    dark: '#7C3AED', // Violet 600
                },
                secondary: '#EDE9FE', // Violet 100
                accent: '#C4B5FD', // Violet 300
            },
            fontFamily: {
                heading: ['Montserrat', 'sans-serif'],
                sans: ['Roboto', 'sans-serif'],
            },
        },
    },
    plugins: [],
}
