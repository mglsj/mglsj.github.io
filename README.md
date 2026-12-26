# Sometimes they listen.

Lakshyajeet Jalal’s interactive story. A text-only opening leads into sixteen stops between a childhood computer in Haldwani and a modern workstation.

## Development

Use Node 24. Run `npm ci`, then `npm run dev`. Use `npm run build` and `npm run preview` to test the static site.

- Edit the first-person narration in `src/story.ts`. The chapter order also determines the camera positions in `src/film.ts`.
- `src/typewriter.ts` maps the first screen of scrolling to the opening text. Scroll to type the name, erase the greeting and write the tagline. The camera waits for the full text and the header appears as the room comes into view.
- `src/captions.ts` uses GSAP SplitText to stagger heading letters and narration words. Each chapter has a paused timeline whose progress follows the camera in both directions.
- `src/journey.ts` runs Lenis and the camera on the same GSAP clock. Wheel and keyboard scrolling are smoothed, while touch devices retain native momentum. The renderer combines pixel-art rooms in `src/worlds/` with animation drawn on a shared 640 × 360 grid.
- `src/terminal.ts` draws the arcade, network and interactive bot. `src/map.ts` and `src/drive.ts` connect the town to the bus ride. `src/share.ts` draws the club and paper archive.
- `src/sound.ts` provides optional synthesized ambient effects. Sound starts off.

## Checking the experience

Pause halfway through typing and scroll back to check that the cursor retraces the words. Use the arrow keys or open Chapters. In the arcade, move the pointer and click or tap to shoot. With keyboard focus on the page, A and D steer and Space fires. Try sending a ping to the bot. Check that Start again returns to the greeting. With reduced motion enabled, the opening and all chapter text are immediately readable and the camera goes straight to each stop.

## Hosting

GitHub Pages publishes the repository root on `main`. After editing the source, run `npm run pages` and include the updated `index.html`, `_astro/`, and public files in the commit. Keep the custom domain aligned with public/CNAME and astro.config.mjs.
