# Goals — design

## Identity (2026-12-11): trail map

A goal is a climb: a topographic map page, forest green for the way, summit orange for the action, and each goal's
progress drawn as an elevation path. The look lives in `app/trail.css`, which re-points the App shell's `--as-*`
tokens and adds the signature; `app/app-shell.css` stays the shared file.

- Fonts (`next/font/google`): Zilla Slab 600/700 (a trail-sign slab) for the brand, page and goal headings only;
  Source Sans 3 for everything else. Content is English only.
- Palette, light / dark (text pairs checked with the WCAG formula):
  - page `#e9f0ea` / `#0e1a14`, cards `#ffffff` / `#15261d`, text `#14281f` / `#e7efe9` (13.4:1 / 15.2:1 on the page)
  - muted text `#4a5f53` / `#a3b8ab`: 5.9:1 page, 6.9:1 card / 8.5:1 page, 7.5:1 card
  - forest links `#1f5a40` / `#6fcf97`: 8.1:1 / 8.3:1 on cards
  - summit-orange button `#b8430f` with white text 5.5:1 / `#ff9a5c` with `#1a1008` text 8.9:1; the same orange is the
    focus ring (4.7:1 / 8.5:1 on the page)
  - top bar `#173d2c` / `#08110c`: brand white 12.1:1 / `#e7efe9` 16.4:1, links `#cfe3d6` 9.0:1 / `#a9d9bb` 12.2:1
  - field and control edges `#6f8a7b` / `#7f9a8a`: 3.8:1 / 5.2:1 on cards (3:1 needed)
- Background: contour lines from `public/contours.svg` (seamless 1200×900 tile, drawn with a CSS mask so one file
  serves both themes; hidden in forced colors).
- Shapes: 6px marker-cut buttons instead of pills, cards with a 2px map-card edge and a 6px forest strip on top, no
  soft shadows.
- **Signature: the elevation path.** Each goal's progress bar is cut to a ridge profile that climbs to a summit on the
  right (`clip-path`), the climbed part fills forest green (`#1f5a40` / `#4fae7c`, 6.7:1 / 4.9:1 on the track) and
  turns summit orange when every step is done. A trail line (`public/ridge.svg`, `#6f8a7b` / `#7f9a8a`, 3.1:1 / 4.4:1
  on the track) marks the ridge even at 0%. In forced colors the line is CanvasText and the fill Highlight. The bar
  keeps its `role="progressbar"` and values.

Since 2026-11-14 this app uses the shared App shell (`APP-SHELL.md`): Active / Archived lists in
the sidebar (pills on phones), a composer for a goal and its first step, and one card per goal
with a status pill (Not started grey, In progress amber, Done green), a progress bar, round
step checks with editable names, an "Add a step" row, Archive/Restore and Delete with undo.
The earlier "mission control" theme below is kept for history.

---

# Design direction

## Product world

Goal Tracker is mission control for a small route, not a productivity template. A launch panel, route line, waypoint cards, and archive bay turn progress into a navigable mission board.

## Visual system

- Palette: deep cobalt `#172a72`, panel blue `#203885`, mint `#b8f0c8`, launch orange `#f58b3d`, paper `#f3f0e8`, and ink `#101116`.
- Type: `Syne` for mission titles and `Roboto Mono` for coordinates, progress, and operational labels.
- Composition: command-center hero, horizontal route progress line, waypoint cards, then an optional archive bay.
- Motion: route and milestone state changes use compact transitions and respect reduced-motion preferences.

## Interaction and boundary

Users can add goals, edit waypoint text, complete milestones, archive/restore goals, delete records, and reveal archived work. Data persists in `localStorage` on this device. There is no team sharing, reminder engine, analytics, or external sync.

## Responsive behavior

The route line remains legible as a vertical progression on mobile, while mission cards and controls stack into a single action path without horizontal overflow.
