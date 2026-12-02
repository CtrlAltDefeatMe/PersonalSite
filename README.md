# PersonalSite
Personal Website

## New Episodes (`/tv/`)

A private-use page listing streaming shows that released an episode today or in the prior three days.
It is not linked from the main site and is marked `noindex`.

- `tv/index.html`, `tv/tv.css`, `tv/tv.js`: the page. It reads the schedule live from the
  [TVMaze API](https://www.tvmaze.com/api) in the visitor's browser and keeps settings in `localStorage`.
- `tv/catalog.json`: every current or announced show on the tracked services, used by the settings menu.
- `tv/build-catalog.mjs`: rebuilds the catalog (`node tv/build-catalog.mjs`, about three minutes).
  `.github/workflows/tv-catalog.yml` runs it daily and commits the result to the default branch.

## O.E. SeeDee case study (`/seedee/`)

An interactive walk-through of the O.E. SeeDee transfer pricing case, with a poll on each of the four scenarios.
It is not linked from the main site and is marked `noindex`.

- `seedee/index.html`, `seedee/seedee.css`, `seedee/app.js`: the page. Visitors sign in with a name, step through
  the case along the Säntis ridge, and answer Yes / No / Unclear for Cases A to D. Once all four are answered,
  a hidden path opens: Case D's history, followed by a second vote on Case D (stored as `D2`).
- `seedee/content.js`: the case facts. Numbers used only to draw pictures are marked illustrative. It also holds
  the guide's introduction (first page) and the results of the LinkedIn survey shown after the summit, taken from
  the article "Part 2: Wrestling Proteus".
- `seedee/store.js`, `seedee/config.js`: where votes go. With `config.js` empty the page runs in preview mode and
  votes stay in the visitor's browser.
- `seedee/setup.sql`: creates the vote table in a Supabase project. To collect votes from everyone:
  1. Create a free project at supabase.com.
  2. Open its SQL editor, paste `setup.sql`, run it.
  3. Copy the project URL and the public `anon` key (Project settings > API) into `seedee/config.js`.

  The public key can only cast a vote and read totals. Names and comments are visible only in the Supabase
  dashboard (Table editor > `seedee_votes`, which also exports CSV). Sign-in is by name only, so anyone with the
  link can vote; one answer per person per case, and a person is remembered per browser.
  After changing `setup.sql`, run it again in the SQL editor; it keeps existing votes.
- The administrator controls two switches from the admin panel (the "Admin" link in the footer, or
  `/seedee/#admin`). "Cases" holds everyone on the ground rules until the cases are started. "Summit" keeps the
  page with everyone's results closed; people who finish wait on a "summit in the clouds" screen. Both screens
  release by themselves. The panel also shows live progress and, per case, who answered Yes, No or Unclear with
  their comments. Both switches are off after a first install. Set the passcode once in
  the Supabase SQL editor (never in a file in this repository):
  `update public.seedee_settings set admin_code = 'your-passcode' where id = 1;`

## Cadence (`/cadence/`)

A running metronome for an iPhone: presets for 165, 170 and 175 steps per minute, with fine adjustment in single steps.
It is not linked from the main site and is marked `noindex`. Open it in Safari and use Share > Add to Home Screen.

- `cadence/index.html`, `cadence/cadence.css`, `cadence/cadence.js`: the page. It builds a one-minute track of ticks in
  the browser for the chosen tempo and loops it through an `<audio>` element, because iOS keeps that playing with the
  screen locked and stops timer-based metronomes. Tempo, volume and the chosen tick sound are kept in `localStorage`.
  Four tick sounds, from bright to deep: Sharp, Wood, Tock and Thump. Tapping one while stopped plays a sample.
  A drawn runner above the tempo takes one step per tick while the metronome is on; it follows the audio clock,
  so each foot lands on its tick. The volume slider covers 40 decibels in even steps.
- "Keep screen on while running" holds a screen wake lock while the metronome ticks, so the phone does not dim or
  auto-lock. It is released on Stop, and cannot stop the side button from locking the phone.
- `cadence/sw.js`: keeps a copy for use without signal. It asks the network first, so a published change shows on
  the next launch.
- `cadence/manifest.json`, `cadence/icon*.png`, `cadence/icon.svg`: the home-screen name and icon.
- Lock-screen and headphone controls: play, pause, and previous / next to move between the three presets.

## KeyPiece (`/keypiece/`)

The product page for KeyPiece by TH, the legal entity management app. Unlike the pages above it is meant to be found:
it has no `noindex` and is listed in `sitemap.xml`. The main page links to it from its navigation and from a short
"KeyPiece by TH" section between the services and the About section.

- `keypiece/index.html`: the whole page, with its styles and script inline. The chart in the opening section is drawn
  in the page and steps through 2027 for part of the app's Alpenrose sample group. The six use cases sit in a
  carousel: a sideways scroller with tabs, arrow buttons, arrow keys and swipe. "Request a demo" opens an email
  to thomas@herr.net. Headline and body fonts load from Google Fonts.
- `keypiece/img/`: six screenshots of the app showing the sample group, one per use case, taken from the build of
  30 November 2026.
  Retake them when the app's screens change.
- `keypiece/demo/`: the web demo, the app itself running in a browser on the sample group. It is a build of the
  private `keypiece` repository: there, run `npm run build:demo` and copy the contents of `dist-demo/` over this
  folder. In the demo, opening and saving structure files are switched off; Excel import and exports work. A
  visitor's data is kept only in their own browser, and Start Over in the demo removes it. The demo is marked `noindex` and is not in the sitemap; the product
  page links to it with "Try it in your browser". Do not edit the files here by hand.
- `keypiece/icon.svg`, `keypiece/favicon.svg`: the app icon. `keypiece/share-image.jpg`: the picture shown when the
  link is shared.
- Every claim on the page comes from the app's user manual. The rate, statute and rule tables it mentions were
  researched in November 2026; update the footer note when they are refreshed.
