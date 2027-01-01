# Kremer & Lily — Wedding Site

**This repo holds two separate deliverables. Know which one you're editing.**

## 1. Main wedding website — `index.html`
The full site; its URL goes on the **formal invitation (early 2027)**. Live at **kremerandlily.com**. (Renamed from `lilyandkremer.com`, which now permanently redirects here — see Deploy & verify. Contact email stays `lilyandkremer@gmail.com`.)

- **Design (Lily, 2026-12-31, her texts):** arriving at a glamorous vintage Florida beach resort in the afternoon and staying until the disco balls come out at night. Every tab has its own color and is laid
  out in color blocks from her palette (names and hexes at the top of `style.css`); cream, sangria and deep lagoon carry most of it, teal throughout. Along the tabs it goes from afternoon to night: the sun
  sinks behind the figures, a moon on RSVP, a mirror ball in the Gallery. No sea and no floating shell on any tab: each header shows an icon of the two of them instead, `photos/us/*.webp`, cut out of their own photos
  and printed like posters in her colors. Fonts match the Save the Date (Chester, 2026-12-31): its cursive is Citadel Script (paid, Monotype), so the site uses the free look-alike Imperial Script until a web licence is bought (then change `--show`); print is Libre Baskerville. Lily's inspiration pictures are
  aesthetic guidance only: never paste them in.
- **Files (all at the repo root, no build step):** `index.html`, `style.css`, `app.js` (tabs + RSVP),
  `scene.js` (the shell and sea), `gallery.js` (the Gallery cinema), `polaroids.js` (the swinging polaroids under it), `trip.js` + `scenes.js` + `cast.js` + `models.bin` (the shell journey),
  `config.js` (RSVP endpoint and the song), `photos/`, `sea.jpg`, `share.jpg`, `icon.png`.
  **After changing any css/js run `python3 redesign/models/refresh_versions.py`** (local, untracked): it
  updates the `?v=` hashes in `index.html` so browsers fetch the new files.
- **Tabs with clean URLs:** Home, Details, Travel, FAQ, Registry, RSVP, Gallery (Gallery stays last). One section shows at a time; an
  incoming `#section` opens that tab and the hash is then removed. No Our Story. **Home (Chester, 2026-12-31):** opens on `photos/main.jpg` with the names over it (`.hero`, short enough that "Lago Mar" shows without scrolling: he wants it close), then one strip, `strip-eagles-bw.jpg`. No shell and no sea on Home (2026-12-31): the shell is the small logo in the top bar (`#mark`, picture `shell.webp`, rendered from the real model), above the menu on phones. `widen()` / `narrow()` in `trip.js` open the sea in a circle from the logo and close it again; on every tab but the Gallery `scene.js` draws nothing and only does the journey's getting-ready work (`chores`).
- **Gallery (2026-12-29):** the red-curtain cinema moved here from the journey: seven booth strips (`photos/reel/`, four pictures each, order in `REEL`, set by Lily's reactions in her texts: the ring first, the blue shirt second; she disliked strips 0, 1, 3 and 5, don't bring them back; `CUT` leaves the top picture off strip 7) play one picture after another without a break or countdown (2026-12-31), no audience, and a
  mirror ball hangs by the screen (drawn in `scene.js`, its specks of light in `gallery.js`). `gallery.js` draws it through `S.house` in `scene.js`.
  **Polaroids (Lily, 2026-12-31):** her six (`photos/polaroid-*.jpg`) hang from a string of lights under the cinema, held by shell clips, and swing when brushed, dragged, tapped or scrolled past. They live only in the Gallery, not on Details or Travel. `--peek` in `style.css` is how much shows before scrolling.
  Details shows two booth strips, `strip-peace.jpg` and `strip-heart.jpg` (her pick), with the red-curtain strip `strip-eagles.jpg` across below them (Chester).
  No back/next buttons: a click anywhere on the picture shows the next one (arrow keys also work).
- **The shell is a hidden easter egg, on Home only (Chester, 2026-12-31):** clicking the top-bar logo on Home starts an endless journey of small photo games; on every other tab the logo leads Home (`#spot` is only an empty box saying where the shell or mirror ball is drawn). Never add
  hints or instructions. Each scene is a game whose win moves you on, or a calm place where the mirrored
  shell is the way out; the arrow always moves on.
- **Journey order:** the shell ball, then the photo strips, then every scene in `rest` (`scenes.js`) shuffled fresh
  each visit; nothing repeats until all have been seen. Each scene's `at(zone, make, {in, out, ...})` says what the
  camera flies into and out of. A new scene is one function plus one `at(...)` line.
- **Speed (2026-12-29):** the big world/card shader sources are never compiled whole; `world1(k)` / `card1(m)` / `solid1()` in
  `trip.js` cut out a small program per material, compiled in the background and used once out of sight (`warm()`) before needed. A new
  world is still one `else if(W==n){` block starting on its own line with two spaces (raise the `k<33` loop in `build()`); a new card material goes in `CARDS`.
- **Photos by game (2026-12-29):** `cast.js` sorts every photo into ten sets that don't overlap; `PICS` in `scenes.js` says which game shows
  which. Least recently shown come first, and neighbours in the order don't share a set. No booth pictures on the cake. A new scene needs a `PICS` line and `pics:` in its `at(...)`.
- **Tab changes:** every pair of tabs, both ways, uses the same crossfade (`go()` in `app.js`, a view transition; Chester, 2026-12-31): never a hard cut, and nothing that fades on its own. Pictures are decoded before the tab shows. the canvas keeps its full height even where the stage has none (`fit()` in `scene.js`); never resize it per frame, that is what made tabs choppy.
  Background work for the journey must go through `calmly()` / `S.busy()` so it waits while a tab moves or the menu is in use.
- **Transitions:** `hurry` in `trip.js` runs exits and flights at about double speed. Going in or out by the shell opens it (`gulp`); in the jellyfish
  scene it opens as the cursor nears (`gape`).
- **Removed at Chester's request, don't bring back:** lava lamp, snow globe, photo bubbles, crab burrows on the beach, photo-in-a-photo, butterflies,
  kaleidoscope, pearl-dot photo, photos or records floating in made-up shapes (knots, helixes), flamingo ring toss, the desert of photos (floor and ceiling of pictures with floating balls).
- **Songs:** back, play/pause and next buttons sit at the bottom left.  every mp3 in `songs/` is a record in the jukebox scene and part of the playlist, which is shuffled each visit (random first song too); music keeps playing
  after leaving the journey. `refresh_versions.py` renames new files and lists them in `config.js`.
  The records are labelled: title and artist for each file sit in `SONG_LABELS` in `config.js`, so add a line there with a new song.
  Two players take turns in `trip.js` and only one is ever heard: fade down, stop, then start and fade up (iPhones: no fade, one player).
- **Pool game (2026-12-29):** a beach ball knocks invented people off inner tubes and the photo is in the ring they leave. They are Blender renders in
  `photos/swimmers.webp`, made by `redesign/models/swimmers.py` (local); raise the `?v=` in `trip.js` by hand if it changes.
- **Galaxy:** the sun (shell) never leaves the middle. Drag or sideways scroll orbits it, up/down tilts, scroll or pinch flies in and out. No sliding sideways.
  The shell and the stars turn with your point of view (`pov` on the scene, read in `scene.js`; world 3 draws the sky as a sphere). **Bricks:** one ball, never more. **Pinball:** left/right arrow keys are the flippers. **Jigsaw:** couple photos only.
- **Hotel:** a hidden-pairs game, so nothing (palms, curtain gaps) may cover or give away a window. **Shark:** always wears one of the five Mercer faces, never Chester. **Constellation:** no photo appears in the middle when it is joined up. **Lanterns:** 12 (7 on a phone).
  **The strip with Lily in the blue shirt** (frames 20 to 23) is only in the Gallery film (Chester, 2026-12-31): never on Home or in the journey (`CAST.out`).
  **Hall of mirrors:** only the two face-paint photos (`paint` set), and no other scene may show them (`PAINT` in `trip.js` keeps them out of every draw; never list 82 or 83 by hand). **Mosaic:** 44 pictures across (38 on a phone), set by `N` in `mosaic()`; the tile clicked must be the picture that grows (`tile()` and the shader's `who2()` do the same sum, change both together).
  **Cornhole:** flick or tap; `see()` in `cornhole()` and world 32 in `trip.js` share the same camera numbers, so change both together.
- **Focus rings:** the shell never shows one (it swells instead); the journey's buttons show one only while Tab is in use.
- **Crab faces:** in places with crabs, one may wear a photo of Chester (33%) and another one of Mercer the dog (33%).
  `photos/crabs.jpg` holds nine faces, four of Chester then five of Mercer (Chester had the white-door smiling one removed); see `worn()` in `scenes.js`.
- **Public**, no password, `noindex`.
- **RSVP — household lookup, not connected yet:** `window.RSVP_LOOKUP_ENDPOINT` in `config.js` is empty, so
  the tab says RSVPs aren't open. Backend: `apps-script/rsvp-household.gs` (setup:
  `apps-script/RSVP-SETUP.md`), which reads/writes the master sheet `FINAL Master Wedding Guest List`, id
  `1ZU6yw2LLRTBTWQQl40YOc82atR71RvLo6PnNPrx1MI0`, so the guest list never reaches the browser. Run
  `?action=diagnose` before relying on it. On localhost and `test.` the tab also offers a pretend household
  that saves nothing. `rsvp-details.html` now only redirects to the RSVP tab; `rsvp-config.js` is kept for
  `peepeepoopoo/`.
- **Travel holds Accommodations (Chester, 2026-12-31):** one tab, no airport section (he had it removed), in this order: Lago Mar, room block, reservations (ending in an "Explore the hotel" link to lagomar.com), things to do. FAQ and Registry have no photos. Old `#accommodations` links open Travel (`moved()` in `app.js`). Beachfront photo stays top right, restaurant patio bottom left. On phones only two photos show, kept apart: the beach first, the pool before Things to do. Lily's wording, the three Lago Mar photos Chester picked (`photos/stay-*.jpg`: entrance, patio, pool at dusk; he disliked the beach one) plus the beachfront from the ocean he sent later (`stay-beachfront.jpg`, only 680px wide, so keep it small),
  then Things to do. Keep the booking text as Lily wrote it (Room Block, Reservations): Chester had the boxed "How to book" steps removed. Booking is by phone, and no link goes to the hotel's booking
  pages; the only hotel link is lagomar.com, in Reservations and Things to do (his request). A group code for online booking may come Monday 2027-01-04. Only overnight guests may use the resort's pools, beach and bars (contract).
- **Still pending from Lily:** registry link and wording; dress-code wording (the FAQ says "coming soon").
- **The old site ("The Engraved Suite")** is archived in git: branch `archive/engraved-suite`, tag
  `old-site-2026-12-28`. To bring it back, restore its files from the tag and push.
- **Developer Tools** (Lily's chat editor, `editor-worker/`) belonged to the old page and was never deployed.
  The new page has no `#dev`; the Worker's checks would need rewriting for it.

## 2. Save the Date — `savethedate/index.html`
Standalone **public** announcement (a photo-booth strip). **Mails ~September 2026**
(~a month out) — it's the first thing guests receive; the main site comes later, on the
invitation.

- **Being built in a separate session.** It is getting a **guest-list name-lookup +
  plus-one** RSVP: a guest types their name → it's matched against a guest-list Google
  Sheet → they RSVP for their whole party, with a +1 only if that party is approved.
  This lookup belongs on the Save the Date, **not** the main site.

## Anchor facts
- Couple: **Kremer** (pronounced "Kramer") & **Lily** (one L). Write their names in this order (Kremer first) wherever both appear.
- **September 18, 2027**, Lago Mar Beach Resort & Club, **Fort Lauderdale, FL**.
- Contact: lilyandkremer@gmail.com.

## Deploy & verify
- **Hosting:** GitHub Pages — repo `chestermantel/lily-wedding-123`, branch `main`,
  custom domain via `CNAME` = **kremerandlily.com**. DNS is on Cloudflare but
  **DNS-only (grey cloud)** for the live site, so GitHub serves the TLS cert and HTTPS
  is enforced (no Cloudflare SSL settings involved).
- **Old domain redirect:** `lilyandkremer.com` (original name, printed on the
  Save-the-Dates) is kept and **redirects to `kremerandlily.com`** (path-preserving),
  served by a **separate one-file repo** `chestermantel/lilyandkremer-redirect` on
  GitHub Pages — its `CNAME` claims `lilyandkremer.com` and its `index.html`/`404.html`
  bounce every path to `kremerandlily.com` client-side (fine for a noindex site). The old
  apex A/AAAA + `www` DNS stay **DNS-only (grey cloud)** pointing at GitHub Pages — don't
  proxy them. `fantasyflops.lilyandkremer.com` is a separate site, left untouched. (The
  scoped Cloudflare token can't bind Worker routes, so a CF-Worker 301 wasn't an option.)
- **Deploy = commit + push to `main`** (Pages rebuilds in ~30–60s).
  **Always push finished fixes straight to `main`** once they are checked; don't hand over a local version
  first or ask (Chester, 2026-12-29). Commit only site files.
- **Cloudflare API access:** a scoped token lives at `~/.config/cloudflare/claude.token`
  (chmod 600) — lets Claude manage DNS/Pages/Workers directly via
  `curl -H "Authorization: Bearer $(cat ~/.config/cloudflare/claude.token)"`. Only use it on
  the user's request, never print the value. Zone ids: **kremerandlily.com** (primary)
  `a86e8b247bbb1aa37b79451b60919ea5`; **lilyandkremer.com** (redirect)
  `5ba99e4c19288c4f64b4b98d5d144c6c`. (Details in memory `cloudflare-api-token`.)
- **Verify with headless Chrome, not the in-app browser pane** (its screenshots and
  scrolling misbehave in this environment):
  ```
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
    --disable-gpu --hide-scrollbars --window-size=1280,900 --virtual-time-budget=2600 \
    --screenshot=out.png "http://127.0.0.1:<port>/#faq"
  ```
  `#<tab>` opens a specific tab. Serve it over http (WebGL textures fail on `file://`).

## Also in the repo
- `flowers/` — transparent-PNG flower cut-outs (from Lily). `photos/` — couple photos (`beach`, `bw-ring`, `picnic-kiss`, `red-jacket` are used by the Save the Date and pinball).
- `peepeepoopoo/` — hidden joke site; reached by its address only (the old site's ❦ link is gone). Keep it.
- `pinball/` — untracked, not created in these sessions. Read it before touching or publishing.
- `Kremer/` — brother-in-law's personal sandbox (untracked). `fantasy-flops.html` is deployed
  **separately** at **fantasyflops.lilyandkremer.com** — its own private repo
  `chestermantel/fantasy-flops` (GitHub Pages) + a Cloudflare `CNAME`, NOT part of this site.
  Keep it separate; stay off anything "New Atlantic."
