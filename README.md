# Isherveer's Tech Services — business site

Static site for Isherveer's Tech Services (computer/IT support, drone aerial
photography, and custom 3D printing in Rotorua, NZ), hosted on GitHub Pages.
Plain HTML/CSS/JS — no build step, no framework.

<img src="docs/screenshot.png" alt="Home page of the site" width="820">

## Pages

| File | Page |
|---|---|
| `index.html` | Home — overview of all three services |
| `it-support.html` | Computer / IT support |
| `drone-photography.html` | Drone aerial photography |
| `3d-printing.html` | Custom 3D printing |
| `contact.html` | Contact — Facebook, email, an embedded job-request form, and a message writer that prepares text for Messenger or email |
| `404.html` | Shown for links that don't exist |

All pages share `style.css` (every colour, font, and layout rule) and
`script.js` (the mobile menu, and the message writer on the contact page).

## First things to do before this goes live

### 1. Google Form

Done — `contact.html` already embeds the live "Job Request" Google Form
(owned by `dailyvloggerstudios@gmail.com`), and email notifications are on
for new responses. To edit the questions, open the form at
[docs.google.com/forms](https://docs.google.com/forms) under that account;
changes there show up on the site automatically since it's just embedded.

### 2. Add real photos

`3d-printing.html`'s three past-project photos are pulled directly from
[Isherveer's MakerWorld profile](https://makerworld.com/en/@Isherveer/upload)
(hotlinked, so they stay in sync if those listings are ever updated — add
new MakerWorld uploads to the page the same way). As more jobs are designed
and printed that aren't MakerWorld uploads, add a new `.case` block with
your own photo.

`drone-photography.html` has a photo gallery that is switched off (inside an
HTML comment) until there are real aerial photos. To switch it on:

1. Put the photos in `assets/img/` as `aerial-01.jpg`, `aerial-02.jpg` and so on.
   Keep them under 1–2 MB each so pages load quickly on mobile data.
2. In `drone-photography.html`, delete the `<!-- Aerial photo gallery: ...` line and the
   `-->` line after that section, and write a short description in each `alt`.

### 3. Double-check the contact details

`dailyvloggerstudios@gmail.com` and the Facebook Messenger link
(`facebook.com/isherveer`) are used throughout. Update them in each `.html`
file (search for the old value, replace everywhere it appears) if either
ever changes.

## Editing content

Everything is plain HTML — open the relevant file, edit the text inside
the `<section>` tags, save, commit, push. GitHub Pages rebuilds
automatically, usually within a minute of a push to `main`.

To add a new "past project" card on `3d-printing.html`, copy an existing
`.case` block and edit the text and image. To add a new video on
`drone-photography.html`, copy an existing `.v-card` block and swap in a
new Google Drive file ID (`https://drive.google.com/file/d/FILE_ID/preview`).

Each page starts with a line called `Content-Security-Policy`. It lists the sites
the page may load things from. To embed something from a new site, add that site
there, or it stays blank.

To link to the contact page with a service already chosen, use
`contact.html?service=it#message` (or `drone`, or `print`).

## Checking a change

```
npm install --no-save --no-package-lock playwright && npx playwright install chromium
node --test
```

The tests open every page in a browser at phone and desktop size: links, menu,
message writer, and that nothing is wider than the screen.

## Design notes

The look is built around a "field service ticket" idea rather than a
generic landing-page template: flat paper background, hairline rules
instead of card shadows, and custom line-art diagrams (drawn as inline SVG
in each page) instead of a stock icon pack. Colours and type live entirely
in `style.css`'s `:root` block at the top — change a value there and it
updates everywhere.
