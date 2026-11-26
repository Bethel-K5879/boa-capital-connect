/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: ["class"],
    content: ["./index.html", "./src/**/*.{ts,tsx,js,jsx}"],
  theme: {
  	extend: {
  		opacity: Object.fromEntries(Array.from({ length: 101 }, (_, i) => [i, `${i / 100}`])),
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},
  		boxShadow: {
  			card: '0 1px 2px rgba(11,31,68,.04), 0 8px 24px rgba(11,31,68,.06)',
  			soft: '0 1px 2px rgba(11,31,68,.05)',
  			hero: '0 18px 48px rgba(7,26,61,.28)'
  		},
  		colors: {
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
  			'logo-surface': 'hsl(var(--logo-surface))',
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			brand: {
  				blue: 'hsl(var(--brand-blue))',
  				'blue-deep': 'hsl(var(--brand-blue-deep))',
  				'blue-soft': 'hsl(var(--brand-blue-soft))',
  				green: 'hsl(var(--brand-green))',
  				'green-soft': 'hsl(var(--brand-green-soft))',
  				'green-text': 'hsl(var(--brand-green-text))',
  				teal: 'hsl(var(--brand-teal))',
  				'teal-soft': 'hsl(var(--brand-teal-soft))'
  			},
  			orange: {
  				DEFAULT: 'hsl(var(--accent-orange))',
  				soft: 'hsl(var(--accent-orange-soft))'
  			},
  			semantic: {
  				up: 'hsl(var(--brand-green-text))',
  				down: 'hsl(var(--destructive))',
  				warn: 'hsl(var(--accent-orange))'
  			},
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			},
  			sidebar: {
  				DEFAULT: 'hsl(var(--sidebar-background))',
  				foreground: 'hsl(var(--sidebar-foreground))',
  				primary: 'hsl(var(--sidebar-primary))',
  				'primary-foreground': 'hsl(var(--sidebar-primary-foreground))',
  				accent: 'hsl(var(--sidebar-accent))',
  				'accent-foreground': 'hsl(var(--sidebar-accent-foreground))',
  				border: 'hsl(var(--sidebar-border))',
  				ring: 'hsl(var(--sidebar-ring))'
  			}
  		},
  		fontFamily: {
  			display: ['var(--font-display)'],
  			heading: ['var(--font-heading)'],
  			body: ['var(--font-body)'],
  			numeric: ['var(--font-numeric)'],
  			mono: ['var(--font-mono)']
  		},
  		keyframes: {
  			'accordion-down': {
  				from: { height: '0' },
  				to: { height: 'var(--radix-accordion-content-height)' }
  			},
  			'accordion-up': {
  				from: { height: 'var(--radix-accordion-content-height)' },
  				to: { height: '0' }
  			},
  			'fade-in': {
  				from: { opacity: '0', transform: 'translateY(8px)' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			rise: {
  				from: { opacity: '0', transform: 'translateY(12px)' },
  				to: { opacity: '1', transform: 'translateY(0)' }
  			},
  			'slide-in': {
  				from: { transform: 'translateX(100%)' },
  				to: { transform: 'translateX(0)' }
  			},
  			'page-in': {
  				from: { opacity: '0', transform: 'translateX(12px)' },
  				to: { opacity: '1', transform: 'none' }
  			}
  		},
  		animation: {
  			'accordion-down': 'accordion-down 0.2s ease-out',
  			'accordion-up': 'accordion-up 0.2s ease-out',
  			'fade-in': 'fade-in 0.32s ease-out both',
  			rise: 'rise 0.32s ease-out both',
  			'slide-in': 'slide-in 0.3s ease-out',
  			'page-in': 'page-in 0.24s ease-out backwards'
  		}
  	}
  },
  plugins: [require("tailwindcss-animate")],
}
