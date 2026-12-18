# Perry Street Cinemas - Independent website concept

Interactive demonstration of a cinema website. Sample films, fictional sessions and simulated bookings; no live tickets, payments or customer information. Unaffiliated with Perry Street Cinemas.

GitHub Pages: deploy from `main` branch, `/ (root)`.

Film listings and poster artwork for eight current releases checked against [Perry Street Cinemas](https://www.perrystreetcinemas.com.au/) on 18 December 2026; older titles retained for illustration. All session times and booking interactions remain fictional. Dune still: [Looper trailer coverage](https://www.looper.com/img/gallery/dune-part-three-trailer-reveals-a-heavier-focus-on-a-plot-point-the-books-skipped/l-intro-1773777173.jpg). Avengers still: [Disney film imagery](https://lumiere-a.akamaihd.net/v1/images/image_65b5cfa2.jpeg?region=0%2C0%2C815%2C458). Auditorium concept image is illustrative.

## Sample programme

`assets/programme.js` holds an editable six-day illustrative schedule (19–24 December 2026). Its daily frequency, afternoon/evening variety and shorter Christmas Eve sample were informed by the cinema’s published schedule on 18 December. Earlier films remain in the catalogue, so timings are deliberately fictional and modelled with four auditoriums and a minimum 15-minute turnaround. It is not a real-time schedule or booking integration. Each session has its own time-specific identifier. The full catalogue remains available until a visitor narrows by date. Each film offers two to five sample sessions per advertised date; unavailable dates are hidden in the film-specific selector.

## Approved film detail page

The film and direct-showtime routes incorporate Creative Lab review 05: studio artwork, a film-specific palette, an optional official trailer and a compact session selector. The mobile layout puts a showtime shortcut above the synopsis. The existing sample-date and time controls and simulated handoff are retained. Cinematic Focus is enabled on the public film cards with a 700 ms pointer dwell. It uses local artwork only, activates on deliberate hover or the focus button, and cancels on scrolling, leaving the card or navigation. Reduced-motion preferences are respected. The creative lab retains baseline and three-second comparisons; 700 ms is the prototype default, not a measured booking conversion gain.

### Cinematic Focus artwork and story premises

Every one of the 13 films reveals a different promotional image plus a short, spoiler-free story premise on focus. The new stills are stored locally as compressed WebP assets. Existing detail-page art is unchanged. The 700 ms dwell and no-autoplay approach are unchanged. Production artwork use would be arranged with the cinema/distributors.

New focus artwork references (retrieved 18 December 2026):

| Film | Source |
| --- | --- |
| The Amateur | [20th Century Studios still via The Independent](https://www.independent.co.uk/arts-entertainment/films/reviews/the-amateur-review-rami-malek-b2728816.html) |
| Disney’s Hexed | [Disney Movies](https://movies.disney.com/hexed) |
| Focker-In-Law | [Trailer frame via AOL](https://www.aol.com/articles/ariana-grande-ben-stiller-face-224325414.html) |
| The Hunger Games: Sunrise on the Reaping | [Lionsgate film still via Inverse](https://www.inverse.com/entertainment/hunger-gamessunrise-on-the-reaping-trailer) |
| Violent Night 2 | [Official trailer frame](https://www.youtube.com/watch?v=pu0eo60zPQQ) |
| Little Monsters 2 | [Film distributor gallery](https://www.mediasquad.rocks/en/films/finnick-2-little-monsters.html) |
| Spider-Man: Brand New Day | [Official trailer frame via Epicflix](https://epicflix.com/spider-man-brand-new-day-trailer-debuts-teasing-organic-webs-hulk-reunion-and-punisher-team-up) |
