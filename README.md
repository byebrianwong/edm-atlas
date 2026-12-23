# EDM Atlas

Explore electronic dance music as a 3D map. It covers 31 genres in 8 families. Open
a genre to hear what it is made of, see its whole family and every genre it connects
to, and read why they are related.

Built with React + TypeScript + Vite, `@react-three/fiber` (three.js) for the map,
`@react-three/postprocessing` for the glow, and Zustand for state. The loops are
built in the browser by a small synthesizer written for this project.

## Features

- **Three looks for the map**, with an animated change between them:
  - **Galaxy**: each genre is a star and each family is a spiral galaxy.
  - **Sequencer**: each genre is a disc that shows its real drum and bass pattern,
    with a playhead moving at its real tempo.
  - **Timeline**: genres are placed by the year they appeared (left to right) and
    their tempo (height).
- **Names**: show the main genre of each family, or all 31.
- **Open a genre** and its whole family plus everything it connects to moves into
  view, on any screen size. Each linked genre says how it is related. The line style
  shows the kind of link: solid = grew out of, dashed = influenced, dotted = similar
  sound.
- **Real tracks first**: a genre opens on its Spotify players, starting with one
  recommended track.
- **Learn each genre**: how to recognize it, its drums, bass, harmony and hook with
  the actual pattern drawn out, vocals, track layout, typical gear, and where and
  when it began.
- **Hear how it is built**: a four- or eight-bar loop per genre in four layers. Solo
  a layer or switch it off while it plays.
- **Why genres are related**: a written reason for every link, plus what the two
  genres share in beat and tempo.
- **Search** (`/`) by genre or artist, and a family filter.
- **Accessible fallback** — a full 2D list view (also the no-WebGL path and the
  SEO surface), keyboard support, and `prefers-reduced-motion` handling.

## Getting started

```bash
pnpm install
pnpm dev        # http://localhost:5173
pnpm build      # type-check + production build to dist/
pnpm preview    # preview the production build
```

## Component library (Storybook)

The DOM overlay components are documented in **Storybook 10**. Stories live next
to each component (`src/**/*.stories.tsx`) and import the app's real stylesheets +
fonts, so they render identically to production on the same deep-space backdrop.

```bash
pnpm storybook        # dev server at http://localhost:6006
pnpm build-storybook  # static build to storybook-static/
```

Components read from the Zustand store, so each story seeds the state it needs
declaratively via a `parameters.atlas` patch that a `beforeEach` in
`.storybook/preview.tsx` applies before render. Nothing is mocked — the stories
stay fully interactive (follow a genre's connections, type in search, toggle a
family filter), and the `@storybook/addon-a11y` addon runs accessibility checks on
every story. Start with **Overview / Detail Panel** and **Overview / List
Experience**.

## Project structure

```
src/
  data/
    genres.ts        # the 31 genres: name, family, tempo, tracks, history
    profiles.ts      # what defines each genre: drums, bass, harmony, vocals, ...
    links.ts         # every link between two genres, its kind and the reason
    loops.ts         # the notes and drum patterns of each genre's loop
    families.ts      # 8 families: colours, descriptions, main genre
    graph.ts         # lookups built from the files above
    spotifyIds.ts    # resolved Spotify track IDs (keyed by genre, examples order)
    atlas.ts         # genres + resolved IDs, merged for display
  scene/             # the 3D map
    Atlas.tsx        # the <Canvas> and the names over it
    Director.tsx     # each frame: where everything is, how bright, and the names
    Rig.tsx          # the camera
    layouts.ts       # where genres sit in each look
    focusLayout.ts   # where genres sit when one is open
    Genres.tsx, Surroundings.tsx, Effects.tsx, shaders.ts   # drawing
    stage.ts         # the live numbers that the files above share
  ui/                # page controls: panel, search, switches, list view
  audio/
    render.ts        # turns a loop into audio, one track per layer
    drums.ts, voices.ts, sounds.ts, dsp.ts   # the synthesizer
    render.worker.ts # runs render.ts off the main thread
    player.ts        # playback, solo and mute
  state/store.ts     # Zustand store (open genre, hover, filter, view, player)
scripts/
  resolve-spotify.ts # regenerate spotifyIds.ts from the official Spotify Web API
```

## Spotify track resolution

`src/data/genres.ts` ships every `spotifyId` as `null` on purpose — IDs are
resolved separately and live in `src/data/spotifyIds.ts` (a map keyed by genre id,
aligned to each genre's `examples` order). The current IDs were resolved via web
lookup to the canonical, most-streamed official version of each track.

To re-resolve everything against the official Spotify Web API (most accurate):

1. Create an app at https://developer.spotify.com/dashboard to get a client id/secret.
2. Run the resolver (Client Credentials flow — no user login needed):

   ```bash
   SPOTIFY_CLIENT_ID=xxx SPOTIFY_CLIENT_SECRET=yyy node scripts/resolve-spotify.ts
   # or: npx tsx scripts/resolve-spotify.ts
   ```

   It searches each example track, writes `src/data/spotifyIds.ts`, and prints any
   tracks that didn't resolve for manual review.

   The script takes Spotify's first match, which is sometimes a remix, a cover or a
   copy that can't be played. It also overwrites links that were corrected by hand.
   Read the diff before you commit it.

Playback uses Spotify's embed iframe: logged-out listeners get the ~30s preview;
signed-in Spotify users get full tracks. Audio stays inside Spotify's player.

## Deploy

Static SPA — deploys to Vercel (or any static host) with zero config; Vercel
auto-detects Vite. `pnpm build` → `dist/`.

## Notes

Genre boundaries in electronic music are debated and overlapping. The families and
links here are a reasonable way to teach them, not a definitive taxonomy.

The loops are original. They show how each style is put together and do not copy any
track.
