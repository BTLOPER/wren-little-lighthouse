# Wren, the Little Lighthouse

A landscape browser picture book with 15 screens: the cover and the story pages.
The illustration and story text are separate layers. No words are burned into an image.

## Read or share

Version 1.2 is ready locally, but no public reading link has been deployed yet.
Publishing requires a GitHub account permitted to create public repositories.

Once published, open the GitHub Pages link in Safari on iPad, then turn the iPad landscape.
Tap Next/Previous, swipe horizontally, or use the screen selector.
Tap the artwork to reveal the controls; they disappear while reading.
Hide text shows the illustrations alone.

For an app-like view, use Safari's **Share > Add to Home Screen**. This edition requires
an internet connection; it does not install an offline copy.

The ZIP is an editable website package, **not** an iPad attachment to open directly.
Send the website link to readers. No GitHub login is required to read the published site.
With public GitHub Pages hosting, both the repository and the website are public.

## Edit the words and their layout

Edit `book.json`. Each screen's `blocks` contains the actual words and layout:

- `text`: editable plain text; `\n\n` starts a new paragraph.
- `x`, `y`, `width`: position and width on the 2048-by-1536 canvas, in pixels.
- `size`: font size on that canvas (half that size on a 1024-pixel-wide iPad view).
- `tone`: `light` or `dark` text.
- `surface`: `none`, `light` or `dark` for an optional translucent backing.
- `align`: `left`, `center` or `right`.

The reader scales artwork and text together. Keep blocks inside the canvas and avoid
faces and important illustration details. Bump `version` when making a new edition;
the controls show the version being read.

The story ends the deep-breath screen on **and...**, with **shone.** revealed on the next
screen. The wording comes from the original story; only the page-turn punctuation differs.

## Add narration later

No narration recordings are included yet.

1. Create an `audio` folder here and add one recording per screen, preferably MP3.
2. Change that screen's `audio` from `null` to, for example, `"audio/p06.mp3"`.
3. Preview it and press **Read aloud**. Playback starts only after the reader taps it.
4. With **Continue** checked, the reader moves to the next screen when the recording
   ends. If the next screen has no recording, it stops and tells the reader.

Keep recordings relative to this folder so the website and ZIP stay portable.
Use a voice recording for the complete text on each screen; do not split one recording
across screens without adjusting the layout.

## Preview locally

With Node.js installed, from this folder:

```powershell
node .\scripts\preview.cjs
```

Open `http://127.0.0.1:4173/`. Press Ctrl+C to stop your preview.
Do not open `index.html` directly as a file: browsers restrict loading its JSON that way.

## Publish updates or make a ZIP

This folder is the local source repository. To publish it, create a public GitHub
repository, push `main`, and enable GitHub Pages with the root of `main` as its source.
The `.nojekyll` file keeps it a plain static website. After setup, commit and push
changes to `main` to update the site.

To export the committed edition, from this folder:

```powershell
git archive --format=zip --output=..\wren-digital-book.zip HEAD
```

The original full-resolution PNGs are outside this package and remain unchanged.
The reader uses smaller JPEG copies for quicker loading and sharing.
