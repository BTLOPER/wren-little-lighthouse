# Wren, the Little Lighthouse

A landscape browser picture book with 15 screens: the cover and the story pages.
The illustration and story text are separate layers. No words are burned into an image.

## Read or share

Version 1.3.12: [Read the book](https://btloper.github.io/wren-little-lighthouse/).
[Source repository](https://github.com/BTLOPER/wren-little-lighthouse).

Open the reading link in Safari on iPad, then turn the iPad landscape.
Use the subtle chevrons at the left and right edges, swipe horizontally, or use
keyboard arrows to turn pages. There are only four buttons: previous, next, sound/mute,
and fullscreen. They brighten on interaction and dim gently while reading, remaining
visible against both light and dark artwork.
Fullscreen stays disabled if the browser does not support it.

The text sits directly on the illustrations with a consistent soft drop shadow and no background panels.

For an app-like view, use Safari's **Share > Add to Home Screen**. This edition requires
an internet connection; it does not install an offline copy.

The ZIP is an editable website package, **not** an iPad attachment to open directly.
Send the website link to readers. No GitHub login is required to read the published site.
Both the repository and the website are public.

## Edit the words and their layout

Edit `book.json`. Each screen's `blocks` contains the actual words and layout:

- `text`: editable plain text; `\n\n` starts a new paragraph.
- `kind`: `title`, `story`, `reveal`, or `byline`.
- `x`, `y`, `width`: position and width on the 2048-by-1536 canvas, in pixels.
- `size`: font size on that canvas (half that size on a 1024-pixel-wide iPad view).
- `tone`: `light` or `dark` text.
- `align`: `left`, `center` or `right`.

The reader scales artwork and text together. Keep blocks inside the canvas and avoid
faces and important illustration details. Bump `version` when making a new edition;
the small corner label shows the version being read.
When changing the reader's JavaScript or CSS, update their `?v=` values in `index.html`
as well, so existing readers receive the new assets rather than cached copies.
When replacing an image in place, update its `?v=` value in `book.json` for the same reason.

The story ends the deep-breath screen on **and...**, with **shone.** revealed on the next
screen. The wording comes from the original story; only the page-turn punctuation differs.

## Narration

The 14 supplied recordings are included unchanged in `audio`. The cover shares the
title recording with Page 1. That recording reads the title, but not the editable
byline shown on those two screens.

Sound starts off. Tap the speaker icon to start narration; tap it again to mute and
pause, then enable it to resume. When sound is enabled, turning a page starts that
page's recording from the beginning. Pages **do not turn automatically** when a
recording ends.

Keep recordings relative to this folder so the website and ZIP stay portable.
To replace a recording, update that screen's `audio` path in `book.json`, for example
`"audio/p06.mp3"`. Set `audio` to `null` for a silent screen.
Use one recording per screen; do not split a recording across screens without
adjusting the layout.

## Preview locally

With Node.js installed, from this folder:

```powershell
node .\scripts\preview.cjs
```

Open `http://127.0.0.1:4173/`. Press Ctrl+C to stop your preview.
Do not open `index.html` directly as a file: browsers restrict loading its JSON that way.

## Publish updates or make a ZIP

This folder is the source repository. Commit and push changes to `main` to update
GitHub Pages. The Pages source is the root of `main`, with `.nojekyll` keeping it a
plain static website.

To export the committed edition, from this folder:

```powershell
git archive --format=zip --output=..\wren-digital-book.zip HEAD
```

The original full-resolution PNGs are outside this package and remain unchanged.
The reader uses smaller JPEG copies for quicker loading and sharing.
