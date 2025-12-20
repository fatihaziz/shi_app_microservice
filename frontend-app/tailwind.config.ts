import type { Config } from "tailwindcss";

const config: Config = {
    content: [
        "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
        "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                // Monday.com inspired palette
                monday: {
                    primary: '#4F46E5', // Indigo 600
                    dark: '#0F172A', // Slate 900 (Sidebar)
                    hover: '#F9FAFB', // Gray 50
                },
                status: {
                    draft: '#9CA3AF', // Gray 400
                    pending_schedule: '#A78BFA', // Purple 400
                    scheduled: '#60A5FA', // Blue 400
                    in_progress: '#FACC15', // Yellow 400
                    completed: '#22C55E', // Green 500
                    cancelled: '#EF4444', // Red 500
                    pending_approval: '#F87171', // Red 400
                }
            },
        },
    },
    plugins: [],
};
export default config;
