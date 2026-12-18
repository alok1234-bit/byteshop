# Design Brief

## Direction

ByteShop — Ultra-dark e-commerce (#0d1117 equivalent) with bright white text, cyan/teal accents, outline icons (thin-line stroke, no fill), pill-shaped badges.

## Tone

Bold, clean, tech-forward; ultra-high contrast; icon outlines add refinement; pill badges convey trust and premium retail confidence.

## Differentiation

Deep near-black (#0d1117 / 0.065L) + bright white (0.98L) + cyan accent (0.72L 0.18C 185H) creates unmistakable identity. Outline icon system (no fills) and pill badges (Free Shipping, Secure Payment, 24/7 Support, Easy Returns, lightning bolt accent) reinforce premium trustworthy retail.

## Color Palette

| Token          | OKLCH (Dark)      | Role                                     |
|----------------|-------------------|------------------------------------------|
| background     | 0.065 0.003 260   | Darkest near-black (#0d1117)             |
| foreground     | 0.98 0.008 260    | Bright white for all text                |
| card           | 0.12 0.005 260    | Slightly elevated dark surfaces          |
| primary        | 0.72 0.18 185     | Cyan/teal CTAs, active states            |
| accent         | 0.72 0.18 185     | Highlights, interactive elements         |
| muted          | 0.18 0.006 260    | Secondary text, subtle UI                |
| border         | 0.18 0.006 260    | Subtle 1px card/section dividers         |
| destructive    | 0.62 0.20 20      | Alerts, dangerous, removal actions       |
## Typography

Display: Space Grotesk (modern, tech-forward); Body: DM Sans (clean, readable); Scale: hero `text-6xl font-bold`, h2 `text-3xl font-bold`, label `text-sm font-semibold`, body `text-base`

## Elevation & Depth

Minimal shadow hierarchy; cards use 1px border `border-border` (0.18L) with lift rather than drop shadows; no glow effects; interactivity via color shift and opacity.

## Structural Zones

| Zone    | Background       | Border           | Notes                                        |
|---------|------------------|------------------|----------------------------------------------|
| Header  | 0.12 0.005 260   | bottom 1px solid | Navigation, white logo 'B', theme toggle     |
| Content | 0.065 0.003 260  | —                | Product grid, hero, feature pills            |
| Card    | 0.12 0.005 260   | 1px border       | Product cards, modals, elevated surfaces     |
| Footer  | 0.12 0.005 260   | top 1px solid    | Copyright, links, social, newsletter signup  |

## Spacing & Rhythm

2rem gaps between sections; 1.5rem card padding; 1rem micro-spacing; product grids 1.5rem gap; minimum 48px touch targets on mobile.

## Component Patterns

Buttons: Cyan primary `bg-primary text-primary-foreground` with `rounded-md`, secondary `bg-card border border-border`; Badges: `.badge-pill` (rounded-full, px-3 py-1, font-bold); Icons: Lucide stroke outline only (no fills), `stroke-2 fill-none`; Feature pills: Free Shipping, Secure Payment, 24/7 Support, Easy Returns with lightning bolt accent.

## Motion

Entrance: Fade-in over 200ms; Hover: Color shift on buttons/links, 150ms duration; Transitions: `transition-smooth` utility (0.3s cubic-bezier).

## Constraints

Cyan/teal accent ONLY (0.72L 0.18C 185H); No bouncy animations; All colors via OKLCH tokens; Outline icons ONLY (no fills); Minimum 1.5rem spacing; Product images showcase-first.

## Signature Detail

White 'B' logo in rounded square; outline Sun/Moon theme toggle; outline Heart/Cart/User icons with subtle badge pills; hero text "Shop Smarter Live Better" in large bold white; cyan "Shop Now" CTA with dark "Browse Categories" secondary button.
