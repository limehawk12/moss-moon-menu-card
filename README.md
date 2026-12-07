# Moss and Moon Bakery — Menu Card (option 2)

A dark, tabbed card mock site for Moss & Moon Bakery. Not the official website. Hidden from search engines (`noindex`, and a `robots.txt` that disallows everything).

Live: https://limehawk12.github.io/moss-moon-menu-card/

## Tabs

Menu (opens first), About, Photos, Contact. The URL hash deep-links each tab: `#menu`, `#about`, `#photos`, `#contact`.

## Art

- Header logo: GAD cream cut `assets/v2/cutouts/logo-cream.webp`, unchanged.
- December menu icons and berry corners: GAD cream variants, unchanged.
- Gothic arch card border, photo frames, moon-phase tab icons, and ink scrollwork dividers are not in `mossmoon-art/out/opt2/` yet. The card, photo frames, tabs, and dividers use CSS fallbacks (thin cream double rule, arched top, text tabs, thin rule). Drop-in slots: `.card-border`, `.photo-frame`, `.tab-icon`, `.rule`.
