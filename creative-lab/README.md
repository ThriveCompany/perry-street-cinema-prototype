# Film discovery experiment 01

Review-only route. Baseline: 64f72115c0754e543df7fb800a44f84b369b59c1. The original public prototype and its assets are unchanged. This page loads the existing application and adds reversible experimental behavior. It uses the same illustrative programme and simulated booking flow.

## Hypotheses

A. Original: keep the existing posters, detail links and immediate booking. Establishes the control.

B. Living artwork: a three-second deliberate pause reveals a genuine still in the poster area with a restrained transition. Touch and keyboard users can explicitly activate Preview. No video or additional network origin.

C. Scene preview: a three-second deliberate pause on an eligible poster reveals a muted official promotional clip when there is sufficient room above the booking actions. If there is insufficient room, use the explicit Preview action. Explicit previews use the normal YouTube player. No automatic sound. After twelve seconds of automatic playback the clip pauses; the visitor can continue. No downloads or editing of studio footage. Only two selected films carry this experiment.

## Sources and limitations

- The Amateur, 20th Century Studios, “Go Towards The Stairwell”: https://www.youtube.com/watch?v=bjkxuW3a0gU
- Fantastic Four: First Steps, Marvel Entertainment, “Sunday Dinner”: https://www.youtube.com/watch?v=f_aIzGIbSXM
- B uses existing repository stills. The displayed footage is distributor publicity, not generated substitute artwork.
- YouTube player availability, autoplay policies and asset permissions must be confirmed separately. Linking to official studio uploads does not establish a production licence.
- Three seconds and twelve seconds are experiment parameters, not proven conversion optimisations.
- No preview media is loaded prior to activation. Ordinary scrolling cancels automatic previews. Reduced motion disables automatic activation.
- Review the three directions on desktop, tablet and mobile and measure loading and layout stability before choosing. No claimed conversion uplift. Founder approval is required before integration into the original prototype.
- Next: refine the film detail page around discovery to booking continuity, followed by the booking journey.

## Initial desktop review (18 December 2026)

The deployed control renders all 13 films. A three-second dwell reveals The Amateur's existing still and leaving the poster closes it. The official scene iframe resolves to its studio-uploaded video and the explicit player opens and closes. Video playback remained at 0:00 in the review browser; autoplay, completion timing and performance under real network conditions are not verified. The booking action still navigates to The Amateur's session selector and shows multiple sample times. The experimental panel has an official-source fallback for slow playback. Independent physical tablet and phone review is pending. Recommendation: treat B as the stronger initial candidate, and hold C for further playback and visual review.

## Design review 02: Cinematic Focus

Founder rejected the pop-up and still-image direction and selected video. Original is retained solely as the comparison control. In the focus mode a small red play control replaces the former text buttons on two supported film cards. After three seconds of deliberate desktop hover, the card itself scales gently, a film-specific ambient colour extends across the page, and a muted official scene is embedded directly in the card. Explicit touch/keyboard activation expands the same card in-flow on compact screens. No floating player or dialog. Booking stays available; leaving the hover card, Escape, route changes and scrolling clear its temporary focus. The two studio clips and source links are unchanged. Muted autoplay is explicitly requested in the embed as well as via the player API, with the native controls and official clip link as fallbacks. Playback still depends on the video provider and browser. Physical phone/tablet review remains required before integration.

Playback check: YouTube remained on its loading spinner in the review browser despite successfully loading the official player. The explicitly provided Showtimes player for The Amateur (https://apps.showtimes.com/widget/showtimes/embed/27755/) and Fantastic Four (https://apps.showtimes.com/widget/showtimes/embed/28061/) both advanced to real scenes in the review browser. The Fantastic Four player showed a skippable preroll. Use these publisher-provided embed URLs when manually opening a clip or if muted hover playback fails; the alternate hover embed does not receive autoplay permission. Manual video activation may still require the native play control. The original studio source remains linked. No rehosting or downloading of promotional video. A production implementation should use approved, ad-free media with documented rights.

## Design review 03: image-driven Cinematic Focus

The director rejected the external clip player after encountering an ad and a second play prompt, and reported hover did not activate. This supersedes review 02. The cards now use only local promotional imagery: a still where one exists and the existing poster otherwise. Every movie card in either programme tab can focus, after a three-second mouse dwell anywhere on the card or a single tap of its focus icon. No viewport size, visibility percentage, clip eligibility or video-provider dependency. The actual card scales toward the viewer, its artwork crossfades and slowly pushes in, and the page takes on its film palette; booking and details remain in place. Moving away, pressing Escape or changing routes clears hover focus; a second explicit tap closes touch/keyboard focus. No player, video, ad or third-party request is initiated by focus. The original movie-detail trailers are independently available through the unchanged application. Motion is disabled for reduced-motion preferences.

## Design review 04: hybrid desktop hover

The director reported that hover failed on their Windows laptop despite animation effects being enabled. Prior testing in a desktop browser does not establish the cause on that device. The focus delay now follows actual mouse/trackpad or hovering pen events, tracks the current pointer position and hit-tests the card. It does not depend on hover capability media queries or CSS hover state. Reduced-motion users still receive the focus image and palette without motion. A manual selection no longer blocks mouse hover on another card. Touch retains the explicit focus button.

## Design review 05: the film decision page

The director confirmed hover works and questioned whether a three-second dwell would be discovered. Keep the three-second version while reviewing a 700 ms alternative via `?mode=focus&dwell=700`. The shorter delay is a testable hypothesis based on general interaction research, not a measured cinema conversion gain. Baymard's 300–500 ms research concerns hover menus, and Nielsen Norman Group's response-time guidance is not a study of these film cards.

The enhanced detail view uses the existing studio promotional image as a large cinematic trailer cover, a film-specific ambient palette, the title and factual metadata, the existing synopsis, and immediate sample showtimes alongside the marketing artwork. Compact layouts retain a visible one-tap showtimes shortcut. Direct booking routes prioritise the sessions and retain the optional trailer. No trailer is initiated automatically and no new external media is added. Retain the original app's date filtering, time selection, booking handoff and demo disclosure. The baseline switch still displays the original view. Real conversion testing should measure showtime selection, booking entry and completed ticket purchases, including a no-focus control; avoid treating time spent on the animation as success.
