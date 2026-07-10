# Polaroid Poster Maker

This document explains the structure and functionality of the `polaroid-poster-maker` project, including:
- `polaroid-poster-maker.html`
- `polaroid-poster-maker.css`
- `polaroid-poster-maker.js`

---

## Overview

This project is a browser-based creator for stylized Polaroid movie posters or music album covers. The user can:
- switch between **movie** and **album** modes
- search for movie or album data
- upload an image
- customize poster details
- download the preview as a PNG image

The app uses HTML for structure, CSS for layout and styling, and JavaScript for interactive behavior and fetching remote data.

---

## HTML (`polaroid-poster-maker.html`)

### Main sections

- `head`
  - Declares charset and viewport metadata.
  - Loads Google Fonts.
  - Loads `polaroid-poster-maker.css`.

- `body`
  - Contains the main application layout in `.container`.
  - Has two primary columns:
    - `.editor-panel` for inputs and controls
    - `.preview-section` for the preview card

### Editor panel

This section contains controls for:
- `Mode` toggle: radio buttons for **Movie Poster** and **Music Album**.
- `Search`: text input, button, and status area.
- `OMDb API Key`: only shown in movie mode.
- `Background Color`: color picker and displayed hex value.
- `Upload Image`: file input trigger.
- Text fields for `Title`, `Release Year`, `Running Time` / `Format`, `Directed By` / `Artist`, `Produced By` / `Genre`, and `Starring` / `Tracks`.
- `Download` button to export the poster.

### Preview section

The preview contains a `.polaroid` card with:
- `.image-container`: image area with `img#posterImage` and placeholder text.
- `.poster-info`: visible title, year, and detail lines.

### Scripts

- `html2canvas` library from CDN for rendering the poster preview as an image.
- Local script `polaroid-poster-maker.js` for interactivity.

---

## CSS (`polaroid-poster-maker.css`)

### Global styles

- Resets `margin`, `padding`, and sets `box-sizing: border-box`.
- Defines color variables in `:root` for consistent theme styling.
- Styles `body` with gradient background, centered content, and base font.

### Layout and panels

- `.container`: grid layout for editor and preview columns.
- `.editor-panel`: card with padding, border, and shadow.
- `.preview-section`: sticky container to keep the poster visible while scrolling.

### Form controls

- `.mode-toggle`: styled radio button group.
- `.mode-option`: custom radio labels with hover and selected state styling.
- `input[type="text"]`, `input[type="password"]`, `input[type="file"]`: shared control styling.
- `.search-btn`, `.result-btn`, `.download-btn`: button styles with hover effects.
- `.color-picker-group`: layout for the color picker and value display.
- `.file-input-wrapper`: visually hides the native file input and uses a label button.

### Preview card

- `.polaroid`: textured poster card with rotated styling and shadow.
- `.image-container`: aspect-ratio based image area with cover behavior.
- `.poster-image`: hidden until an image is loaded.
- `.placeholder`: displayed when no image is available.
- `.poster-info`, `.poster-title`, `.poster-year`, `.poster-details`: typography and spacing for the poster text.

### Responsive styles

- Breakpoints at `968px` and `560px` to stack content and adjust typography.
- Print styles hide the editor and preserve the poster.

### Animation

- Fade-in animation for the editor and preview sections.

---

## JavaScript (`polaroid-poster-maker.js`)

### Element references

The script begins by selecting the DOM elements used throughout the app, including:
- color controls
- preview elements
- form fields
- search controls
- file upload
- mode toggles
- download button

### Mode configuration (`modeCopy`)

`modeCopy` contains two mode definitions:
- `movie`
- `album`

Each mode defines text labels, placeholder values, search messages, detail labels, download text, and fallback file names.

### Initial mode state

- `currentMode` starts as `movie`.
- The saved OMDb key is loaded from `localStorage`.

### Utility functions

- `escapeHTML(value)`: safely escapes text to prevent HTML injection when rendering details.
- `makeFilename(value, fallback)`: builds a sanitized file name for download.
- `setSearchStatus(message)`: updates the search status text.
- `clearSearchResults()`: clears search results and resets status.
- `renderDetail(element, label, value)`: renders a detail row only if the value exists.
- `renderPreview()`: updates the preview card with current input values.

### Mode switching

- `applyMode(mode)`: applies the selected mode by updating:
  - `polaroid` classes
  - visible fields and labels
  - placeholders
  - download button text
  - whether the OMDb key field is shown
  - clears search results and refreshes preview

### Image handling

- `setPosterImage(url)`: sets the preview image and marks the container as loaded.
- `waitForPosterImage()`: waits until the image is fully loaded before exporting.

### Field population

- `fillFields(data)`: populates the input fields and preview with movie or album data.
- `resultYear(dateOrYear)`: converts a date string or year to a 4-digit year.

### Search results rendering

- `renderSearchResults(results)`: creates result cards for returned movie/album matches.
- Each result card includes a `Use` button to apply the selected result.

### Fetch helper

- `fetchJSON(url)`: does a fetch and throws an error for bad responses.

### Movie search flow

- `searchMovies(query)`: uses the OMDb API to search movies.
  - Requires an API key saved in localStorage.
  - Shows search feedback and renders up to 5 results.
- `applyMovie(imdbID)`: loads movie details by IMDb ID and fills the form.

### Album search flow

- `searchAlbums(query)`: uses Apple Music search to find albums.
- `applyAlbum(album, artwork)`: loads album track data and fills the form.

### Combined search

- `searchCatalog()`: chooses between `searchMovies` and `searchAlbums` based on mode.
- Handles validation, button state, and error messages.

### Event listeners

- Background color picker updates the preview color and the displayed hex value.
- File upload reads the selected image as a data URL and sets it in the preview.
- Input fields update the preview live.
- Mode radio buttons switch the app between movie and album modes.
- Search button and Enter key start the search.
- OMDb key input is saved to `localStorage`.

### Exporting the poster

- `downloadPoster()`: renders the `.polaroid` preview to a PNG using `html2canvas`.
- Temporarily removes transformations and shadows for a cleaner export.
- Restores previous inline styles after export.

### Initialization

- `applyMode(currentMode)` runs once at startup to initialize UI text and preview state.

---

## How the app works together

1. The HTML defines the UI structure and ids used by JavaScript.
2. The CSS styles the user interface and the poster preview.
3. The JavaScript attaches behavior: switching modes, searching remote APIs, updating preview text, loading images, and exporting the poster.

This keeps the app modular:
- structure in HTML
- presentation in CSS
- behavior in JavaScript
