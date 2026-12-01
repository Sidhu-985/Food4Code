/** @type {import('tailwindcss').Config} */
export default {
    darkMode: ["class"],
    content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
  	extend: {
  		fontFamily: {
  			display: ['var(--font-display)', 'system-ui', 'sans-serif'],
  			body: ['var(--font-body)', 'system-ui', 'sans-serif'],
  		},
  		colors: {
  			cream: '#FFF8EE',
  			ink: '#1F1A17',
  			coral: '#F2542D',
  			leaf: '#2F7D4F',
  			husk: '#8A5A3B',
  			mango: '#FFB627',
  			lagoon: '#14958A',
  			berry: '#D9407A',
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		animation: {
  			scroll: 'scroll var(--animation-duration) linear infinite var(--animation-direction)',
			  first: "moveVertical 30s ease infinite",
			  second: "moveInCircle 20s reverse infinite",
			  third: "moveInCircle 40s linear infinite",
			  fourth: "moveHorizontal 40s ease infinite",
			  fifth: "moveInCircle 20s ease infinite",
  		},
  		keyframes: {
  			scroll: {
  				'0%': {
  					transform: 'translateX(0)'
  				},
  				'100%': {
  					transform: 'translateX(calc(-50%))'
  				}
  			},
			  moveHorizontal: {
				"0%": {
				  transform: "translateX(-50%) translateY(-10%)",
				},
				"50%": {
				  transform: "translateX(50%) translateY(10%)",
				},
				"100%": {
				  transform: "translateX(-50%) translateY(-10%)",
				},
			  },
			  moveInCircle: {
				"0%": {
				  transform: "rotate(0deg)",
				},
				"50%": {
				  transform: "rotate(180deg)",
				},
				"100%": {
				  transform: "rotate(360deg)",
				},
			  },
			  moveVertical: {
				"0%": {
				  transform: "translateY(-50%)",
				},
				"50%": {
				  transform: "translateY(50%)",
				},
				"100%": {
				  transform: "translateY(-50%)",
				},
			  },		
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		}
  	}
  },
  plugins: [],
};