# Outside With Shadyn: design brief

> **Update, Dec 2026: brutalist redesign.** The sections below describe the first (hairline, Times New Roman) build.
> Where they conflict with this block, this block wins.
>
> - Square corners, 3px ivory rules between sections, offset hard shadows (`#ff5a1f` on cards and photo frames, ivory on buttons). No gradients, blur or glows.
> - Accent is a brighter orange: `--color-clay #ff5a1f`, always a solid fill with dark text (`#14100d`). For orange type on navy use `--color-clay-text #ff7a45`. Dusty blue (`steel`) is lifted to `#9db3c2` for contrast.
> - Type: Space Grotesk 700 for display, Space Grotesk 400/500 for body, JetBrains Mono 500 uppercase for labels (12px minimum). Arabic uses Noto Sans Arabic throughout.
> - Buttons are `.brut-btn`. Trip cards are `.trip-card`: index strip, photo slide, fact grid (destination, dates, an orange days cell, group, grade), lead sentence, Included and Not included side by side, footer with group cap and sign-up.
> - Included uses an orange header bar and `+`; Not included uses a grey header bar and `×`, so the difference does not rely on colour.

## Design read
For hikers who want a real guide, not a bus tour. Calm, photographic, quietly confident: quiet type, generous space, one accent.

## Concept spine
Field journal, edited down. Hairline rules and mono captions annotate the page like margin notes; photography and type carry it.

## Delivery tier
cinema, held minimal: full-screen hero film, hairline section rules, no cards, no offset shadows.

## Tier-1 technique
D3, kinetic type opener (wow-catalog D). The hero title sits on two lines that ease apart slightly on scroll. Reduced motion: static. Mobile: a third of the travel.

## Animation mode
Animation mode: non-animated (user picked Non-animated at intake). Tier-1 technique stands as D3 above.

## Locked palette
- Natural ivory #F6F4EF (type, filled buttons)
- Deep ocean #234C65 (tints, hero scrim bottom)
- Midnight navy #26343D (page ground)
- Clay #D47A55 (the accent: brand mark, slide arrow, date ribbons, button hovers, selection)
- Dusty blue #638BA3 (quiet secondary labels)
- Sky mist #B7CFD9 (secondary type)
Warm sand #E9E0D1 is reserved for errors and focus fills.
One dark theme page wide. No gradients, no glows, no shadows. The clay is a signal, never a fill for large areas.

## Locked type
- Display: Times New Roman regular, tracking -0.012em, leading 1.06 (large headings stay legible)
- Labels: Roboto 500, uppercase, 11px and up, letterspacing 0.07em
- Body: Roboto 400, 17px, leading 1.65
Readable system faces only. No condensed or wide display cuts, no monospace labels.

## Section plan, home
1. Hero. Family: full-bleed film, quiet split title, one link.
2. Unique Destination. Family: image-as-canvas, title and one line over the photo.
3. With A Guide. Family: asymmetric split, text left, portrait plate right, hairline notes.
4. Life Time Memories. Family: statement header above a wide plate with a hairline caption row.
5. Upcoming Trips. Family: poster-scale closing statement band with the pattern edge and one filled button to the trips page.
6. Footer. Family: hairline columns.

## Section plan, upcoming trips page (/upcoming-trips)
- Header: page title and one mono line.
- Accordion: one trip open at a time. Header row is the toggle (index, name, dates, plus/minus). Panel holds destination, dates, specs, summary, an auto-moving gallery carousel (three photos, seamless loop, pauses on hover) and the "Sign me up" button.
- Modal: name, phone number and desired trip (prefilled from the row), then confirmation. Modal closes on Escape, backdrop click and Close.

## About page (/about)
Portrait, three short sentences, three hairline facts, link to trips.

## CTA inventory
- Hero: quiet underlined "See upcoming trips", rule extends on hover.
- Upcoming Trips band: solid ivory button, arrow rule grows on hover.
- Accordion rows: the whole row, plus/minus rotates, name shifts on hover.
- Sign me up: solid ivory inside the open panel.
- Modal submit: full-width ivory, sand on hover.

## Asset plan
- Hero still plus a 6s camera-move loop built from it
- Unique Destination plate, With A Guide portrait, Life Time Memories plate
- Nine gallery photographs, three per trip, all palette locked
- Travel pattern tile used once as a low-opacity edge
- Portrait for the about page, cover, OG image, favicon set

## Anti-convergence
Third pass on the brand. Palette and type pairing are fixed by the brand; this pass changes the page architecture (five-section landing plus a dedicated trips page), the interaction model (accordion, auto-moving galleries, modal sign-up) and keeps the hairline chrome rather than reintroducing frames or shadows.
