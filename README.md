# Sometimes they listen.

Lakshyajeet Jalal’s interactive story. An illustrated title sequence leads into sixteen stops between a childhood computer in Haldwani and a modern workstation.

## Development

Use Node 24. Run `npm ci`, then `npm run dev`. Use `npm run build` and `npm run preview` to test the static site.

- Edit the first-person narration in `src/story.ts`. The chapter order also determines the camera positions in `src/film.ts`.
- `src/typewriter.ts` maps the first screen of scrolling to the opening text. Scroll to type the name, erase the greeting and write the tagline. The camera waits for the full text.
- `src/captions.ts` uses GSAP SplitText to stagger heading letters and narration words. Each chapter has a paused timeline whose progress follows the camera in both directions.
- `src/journey.ts` runs Lenis and the camera on the same GSAP clock. Wheel and keyboard scrolling are smoothed, while touch devices retain native momentum. The renderer combines the paintings in `src/summer/` with animation on a shared 640 × 360 grid. The previous pixel-art backgrounds are archived in `src/worlds/`.
- The opening uses Lilita One lettering and Nunito body text. Screen cutouts in the sets must match the camera rectangles in `src/film.ts`.
- `src/terminal.ts` draws the arcade, network and interactive bot. `src/map.ts` and `src/drive.ts` connect the town to the bus ride. `src/share.ts` draws the club and paper archive.

## Artwork

The bus in `src/summer/futaba.svg` is a driverless redraw of the supplied [bus still](https://i.redd.it/ko42nq6qhf7h1.png). The school on the laptop comes from [An-agh4/shinchan-portfolio](https://github.com/An-agh4/shinchan-portfolio/blob/main/educationbg.webp). Public reuse rights for this material have not been verified. Check permissions before release. The other backgrounds were generated for this story.

## Checking the experience

Pause halfway through typing and scroll back to check that the cursor retraces the words. Use the arrow keys or the footer progress buttons. In the arcade, move the pointer and click or tap to shoot. With keyboard focus on the page, A and D steer and Space fires. Try sending a ping to the bot. Check that Start again returns to the greeting. With reduced motion enabled, the opening and all chapter text are immediately readable and the camera goes straight to each stop.

## Hosting

GitHub Pages publishes the repository root on `main`. After editing the source, run `npm run pages` and include the updated `index.html`, `_astro/`, and public files in the commit. Keep the custom domain aligned with public/CNAME and astro.config.mjs.
