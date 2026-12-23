# Goals — design

## Identity (2026-12-11, round 2 the same day): printed trail map

A goal is a climb: the page is a printed topographic sheet, not a green screen. Round 1 (forest page, dark green
header band, slab type) read like Knowledge Hub and Tech Space, so the page, type, header and shapes changed; the
elevation-path progress stays. The look lives in `app/trail.css`, which re-points the App shell's `--as-*` tokens
and adds the signature; `app/app-shell.css` stays the shared file.

- Fonts (`next/font/google`): **Barlow Condensed** 600/700 for trail-sign capitals (brand, page heading, goal
  titles, legend title, buttons); **Barlow** 400/500/600 for everything else. Content is English only.
- Palette, light / dark (text pairs checked with the WCAG formula):
  - map paper `#f6f8f9` / night map `#12171c`, cards `#ffffff` / `#1a2128`, ink `#1d2328` / `#e8ecef` (14.9 / 15.2)
  - muted `#52606b` / `#a6b1ba`: 6.1 page, 6.5 card / 8.3 page, 7.4 card (6.5 on the selected row)
  - links, map-water blue `#24578a` / `#8fc1f0`: 7.5 on cards, 7.0 on the page / 8.6 on cards
  - summit-orange button and sign `#b8430f` + white 5.5 / `#ff9a5c` + `#1a1008` 8.9; the same orange is the focus
    ring (5.1 on the page)
  - field and control edges `#6b7a86` / `#77858f`: 4.4 / 4.3 on cards (3:1 needed)
- Background: brown contour lines from `public/contours.svg` (CSS mask, one file for both themes) over a faint blue
  160px map grid; both hidden or dropped in forced colors.
- **Header: a trail sign.** The brand sits on an orange arrow plate pointing on, on the white map margin, with a
  dashed orange trail line along the bottom edge instead of a solid band. The site link is underlined blue.
- **Sidebar: the map legend** in a square 2px box, capital title, an orange tick beside the open list.
- Cards are map inserts: square 4px corners, a 2px edge and a 5px ink bar on top; square waymark buttons and tags.
- **Footer: a scale bar** (alternating ink and paper blocks) above the links.
- **Signature: the elevation path.** Each goal's progress bar is cut to a ridge profile that climbs to a summit on the
  right (`clip-path`), the climbed part fills forest green (`#1f5a40` / `#4fae7c`), turning summit orange when every
  step is done. A trail line (`public/ridge.svg`) marks the ridge even at 0%. In forced colors the line is
  CanvasText and the fill Highlight. The bar keeps its `role="progressbar"` and values.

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
