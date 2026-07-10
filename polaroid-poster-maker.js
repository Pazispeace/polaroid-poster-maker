const bgColorPicker = document.getElementById("bgColor");
const colorValue = document.getElementById("colorValue");
const imageContainer = document.getElementById("imageContainer");
const posterImage = document.getElementById("posterImage");
const imagePlaceholder = document.getElementById("imagePlaceholder");
const polaroid = document.getElementById("polaroid");
const subtitle = document.getElementById("subtitle");
const searchLabel = document.getElementById("searchLabel");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const searchStatus = document.getElementById("searchStatus");
const searchResults = document.getElementById("searchResults");
const omdbKeyGroup = document.getElementById("omdbKeyGroup");
const omdbApiKeyInput = document.getElementById("omdbApiKey");
const imageUploadLabel = document.getElementById("imageUploadLabel");
const titleFieldLabel = document.getElementById("titleFieldLabel");
const yearFieldLabel = document.getElementById("yearFieldLabel");
const runtimeFieldLabel = document.getElementById("runtimeFieldLabel");
const directorFieldLabel = document.getElementById("directorFieldLabel");
const producerFieldLabel = document.getElementById("producerFieldLabel");
const starringFieldLabel = document.getElementById("starringFieldLabel");
const downloadButton = document.getElementById("downloadButton");
const modeInputs = document.querySelectorAll('input[name="projectMode"]');
const imageUpload = document.getElementById("imageUpload");
const titleInput = document.getElementById("titleInput");
const displayTitle = document.getElementById("displayTitle");
const yearInput = document.getElementById("yearInput");
const displayYear = document.getElementById("displayYear");
const runtimeInput = document.getElementById("runtimeInput");
const displayRuntime = document.getElementById("displayRuntime");
const directorInput = document.getElementById("directorInput");
const displayDirector = document.getElementById("displayDirector");
const producerInput = document.getElementById("producerInput");
const displayProducer = document.getElementById("displayProducer");
const starringInput = document.getElementById("starringInput");
const displayStarring = document.getElementById("displayStarring");

const modeCopy = {
  movie: {
    subtitle: "Create your Polaroid-style movie poster",
    searchLabel: "Search Movie",
    searchPlaceholder: "Search a movie title",
    searchEmpty: "Enter a movie title to search.",
    searchLoading: "Searching OMDb movies...",
    searchNoResults: "No movies found. Try another title.",
    imageLabel: "Upload Movie Image",
    placeholder: "Your image will appear here",
    titleLabel: "Title",
    titlePlaceholder: "Enter movie title",
    titleFallback: "Movie Title",
    yearLabel: "Release Year",
    yearPlaceholder: "e.g., 2024",
    runtimeLabel: "Running Time",
    runtimePlaceholder: "e.g., 120 min",
    directorLabel: "Directed By",
    directorPlaceholder: "Director name",
    producerLabel: "Written By",
    producerPlaceholder: "Writer name",
    starringLabel: "Starring",
    starringPlaceholder: "Cast members",
    details: ["running time", "directed by", "written by", "starring"],
    downloadText: "Download Movie Poster",
    fileFallback: "movie-poster",
  },
  album: {
    subtitle: "Create your Polaroid-style music album",
    searchLabel: "Search Album",
    searchPlaceholder: "Search an album or artist",
    searchEmpty: "Enter an album or artist to search.",
    searchLoading: "Searching Apple Music albums...",
    searchNoResults: "No albums found. Try another title or artist.",
    imageLabel: "Upload Album Cover",
    placeholder: "Your album cover will appear here",
    titleLabel: "Album Title",
    titlePlaceholder: "Enter album title",
    titleFallback: "Album Title",
    yearLabel: "Release Year",
    yearPlaceholder: "e.g., 1999",
    runtimeLabel: "Format",
    runtimePlaceholder: "e.g., LP, EP, Single",
    directorLabel: "Artist",
    directorPlaceholder: "Artist name",
    producerLabel: "Genre",
    producerPlaceholder: "Genre",
    starringLabel: "Tracks",
    starringPlaceholder: "Track names",
    details: ["format", "artist", "genre", "tracks"],
    downloadText: "Download Music Album",
    fileFallback: "music-album",
  },
};

let currentMode = "movie";

omdbApiKeyInput.value = localStorage.getItem("omdbApiKey") || "";

function escapeHTML(value) {
  const element = document.createElement("span");
  element.textContent = value;
  return element.innerHTML;
}

function makeFilename(value, fallback) {
  const slug = (value || fallback)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `${slug || fallback}.png`;
}

function setSearchStatus(message) {
  searchStatus.textContent = message;
}

function clearSearchResults() {
  searchResults.innerHTML = "";
  setSearchStatus("");
}

function renderDetail(element, label, value) {
  element.innerHTML = value
    ? `<span class="detail-label">${label}</span> <span class="detail-value">${escapeHTML(value)}</span>`
    : "";
}

function renderPreview() {
  const copy = modeCopy[currentMode];
  displayTitle.textContent = titleInput.value || copy.titleFallback;
  displayYear.textContent = yearInput.value;
  renderDetail(displayRuntime, copy.details[0], runtimeInput.value);
  renderDetail(displayDirector, copy.details[1], directorInput.value);
  renderDetail(displayProducer, copy.details[2], producerInput.value);
  renderDetail(displayStarring, copy.details[3], starringInput.value);
}

function applyMode(mode) {
  currentMode = mode;
  const copy = modeCopy[currentMode];

  polaroid.classList.toggle("movie-mode", currentMode === "movie");
  polaroid.classList.toggle("album-mode", currentMode === "album");
  omdbKeyGroup.classList.toggle("is-hidden", currentMode !== "movie");
  subtitle.textContent = copy.subtitle;
  searchLabel.textContent = copy.searchLabel;
  searchInput.placeholder = copy.searchPlaceholder;
  imageUploadLabel.textContent = copy.imageLabel;
  imagePlaceholder.textContent = copy.placeholder;
  titleFieldLabel.textContent = copy.titleLabel;
  titleInput.placeholder = copy.titlePlaceholder;
  yearFieldLabel.textContent = copy.yearLabel;
  yearInput.placeholder = copy.yearPlaceholder;
  runtimeFieldLabel.textContent = copy.runtimeLabel;
  runtimeInput.placeholder = copy.runtimePlaceholder;
  directorFieldLabel.textContent = copy.directorLabel;
  directorInput.placeholder = copy.directorPlaceholder;
  producerFieldLabel.textContent = copy.producerLabel;
  producerInput.placeholder = copy.producerPlaceholder;
  starringFieldLabel.textContent = copy.starringLabel;
  starringInput.placeholder = copy.starringPlaceholder;
  downloadButton.textContent = copy.downloadText;

  clearSearchResults();
  renderPreview();
}

function setPosterImage(url) {
  if (!url || url === "N/A") {
    return;
  }

  posterImage.src = url;
  imageContainer.dataset.hasImage = "true";
}

async function waitForPosterImage() {
  if (!imageContainer.dataset.hasImage || !posterImage.src) {
    return;
  }

  if (posterImage.complete && posterImage.naturalWidth > 0) {
    return;
  }

  if (typeof posterImage.decode === "function") {
    try {
      await posterImage.decode();
      return;
    } catch (error) {
      // Fall back to load/error listeners if decode is not available for this source.
    }
  }

  await new Promise((resolve) => {
    const done = () => {
      posterImage.removeEventListener("load", done);
      posterImage.removeEventListener("error", done);
      resolve();
    };

    posterImage.addEventListener("load", done, { once: true });
    posterImage.addEventListener("error", done, { once: true });
  });
}

function fillFields(data) {
  titleInput.value = data.title || "";
  yearInput.value = data.year || "";
  runtimeInput.value = data.runtime || "";
  directorInput.value = data.director || "";
  producerInput.value = data.producer || "";
  starringInput.value = data.starring || "";
  setPosterImage(data.image);
  renderPreview();
}

function resultYear(dateOrYear) {
  return dateOrYear ? String(dateOrYear).slice(0, 4) : "";
}

function highResolutionMoviePoster(url) {
  if (!url || url === "N/A") {
    return "";
  }

  return url
    .replace(/\._V1_SX\d+\.jpg$/i, "._V1_.jpg")
    .replace(/\._V1_UX\d+\.jpg$/i, "._V1_.jpg")
    .replace(/\._V1_.*?\.jpg$/i, "._V1_.jpg");
}

function renderSearchResults(results) {
  searchResults.innerHTML = "";

  results.forEach((result) => {
    const item = document.createElement("div");
    item.className = "search-result";

    const art = document.createElement("div");
    art.className = "result-art";
    if (result.image && result.image !== "N/A") {
      art.style.backgroundImage = `url("${result.image}")`;
    }

    const text = document.createElement("div");

    const title = document.createElement("div");
    title.className = "result-title";
    title.textContent = result.title;

    const meta = document.createElement("div");
    meta.className = "result-meta";
    meta.textContent = [result.creator, result.year].filter(Boolean).join(" - ");

    const button = document.createElement("button");
    button.className = "result-btn";
    button.type = "button";
    button.textContent = "Use";
    button.addEventListener("click", async () => {
      button.disabled = true;

      try {
        await result.apply();
      } catch (error) {
        console.error("Could not apply result:", error);
        setSearchStatus("Could not load that result. Please try again.");
      } finally {
        button.disabled = false;
      }
    });

    text.append(title, meta);
    item.append(art, text, button);
    searchResults.append(item);
  });
}

async function fetchJSON(url) {
  const response = await fetch(url);

  if (!response.ok) {
    throw new Error(`Request failed with status ${response.status}`);
  }

  return response.json();
}

async function searchMovies(query) {
  const apiKey = omdbApiKeyInput.value.trim();

  if (!apiKey) {
    setSearchStatus("Add an OMDb API key first, then search again.");
    omdbApiKeyInput.focus();
    return;
  }

  localStorage.setItem("omdbApiKey", apiKey);

  const params = new URLSearchParams({
    apikey: apiKey,
    s: query,
    type: "movie",
  });
  const data = await fetchJSON(`https://www.omdbapi.com/?${params}`);

  if (data.Response === "False") {
    setSearchStatus(data.Error || modeCopy.movie.searchNoResults);
    return;
  }

  const results = data.Search.slice(0, 5).map((movie) => ({
    title: movie.Title,
    creator: "Movie",
    year: movie.Year,
    image: highResolutionMoviePoster(movie.Poster) || movie.Poster,
    apply: () => applyMovie(movie.imdbID),
  }));

  renderSearchResults(results);
  setSearchStatus(`${results.length} movie result${results.length === 1 ? "" : "s"} found.`);
}

async function applyMovie(imdbID) {
  setSearchStatus("Loading movie details...");

  const params = new URLSearchParams({
    apikey: omdbApiKeyInput.value.trim(),
    i: imdbID,
    plot: "short",
  });
  const movie = await fetchJSON(`https://www.omdbapi.com/?${params}`);

  if (movie.Response === "False") {
    setSearchStatus(movie.Error || "Could not load that movie.");
    return;
  }

  fillFields({
    title: movie.Title,
    year: resultYear(movie.Year),
    runtime: movie.Runtime,
    director: movie.Director,
    producer: movie.Writer,
    starring: movie.Actors,
    image: highResolutionMoviePoster(movie.Poster) || movie.Poster,
  });
  setSearchStatus("Movie details added.");
}

async function searchAlbums(query) {
  const params = new URLSearchParams({
    term: query,
    media: "music",
    entity: "album",
    limit: "5",
    country: "US",
  });
  const data = await fetchJSON(`https://itunes.apple.com/search?${params}`);

  if (!data.results.length) {
    setSearchStatus(modeCopy.album.searchNoResults);
    return;
  }

  const results = data.results.map((album) => {
    const artwork = album.artworkUrl100
      ? album.artworkUrl100.replace("100x100bb", "600x600bb")
      : "";

    return {
      title: album.collectionName,
      creator: album.artistName,
      year: resultYear(album.releaseDate),
      image: artwork,
      apply: () => applyAlbum(album, artwork),
    };
  });

  renderSearchResults(results);
  setSearchStatus(`${results.length} album result${results.length === 1 ? "" : "s"} found.`);
}

async function applyAlbum(album, artwork) {
  setSearchStatus("Loading album tracks...");

  const params = new URLSearchParams({
    id: album.collectionId,
    entity: "song",
  });
  const data = await fetchJSON(`https://itunes.apple.com/lookup?${params}`);
  const tracks = data.results
    .filter((item) => item.wrapperType === "track" && item.trackName)
    .sort((first, second) => (first.trackNumber || 0) - (second.trackNumber || 0))
    .map((track) => track.trackName);

  fillFields({
    title: album.collectionName,
    year: resultYear(album.releaseDate),
    runtime: "Album",
    director: album.artistName,
    producer: album.primaryGenreName,
    starring: tracks.length
      ? tracks.join(", ")
      : album.trackCount
        ? `${album.trackCount} tracks`
        : "",
    image: artwork,
  });
  setSearchStatus(
    tracks.length
      ? `Album details added with ${tracks.length} tracks.`
      : "Album details added, but no track names were found.",
  );
}

async function searchCatalog() {
  const query = searchInput.value.trim();
  const copy = modeCopy[currentMode];

  if (!query) {
    setSearchStatus(copy.searchEmpty);
    searchInput.focus();
    return;
  }

  searchButton.disabled = true;
  searchResults.innerHTML = "";
  setSearchStatus(copy.searchLoading);

  try {
    if (currentMode === "movie") {
      await searchMovies(query);
    } else {
      await searchAlbums(query);
    }
  } catch (error) {
    console.error("Search failed:", error);
    setSearchStatus("Search failed. Check your connection and try again.");
  } finally {
    searchButton.disabled = false;
  }
}

bgColorPicker.addEventListener("input", (event) => {
  const color = event.target.value;
  imageContainer.style.backgroundColor = color;
  colorValue.textContent = color;
});

imageUpload.addEventListener("change", (event) => {
  const file = event.target.files[0];

  if (!file) {
    return;
  }

  const reader = new FileReader();
  reader.onload = (loadEvent) => {
    setPosterImage(loadEvent.target.result);
  };
  reader.readAsDataURL(file);
});

[
  titleInput,
  yearInput,
  runtimeInput,
  directorInput,
  producerInput,
  starringInput,
].forEach((input) => {
  input.addEventListener("input", renderPreview);
});

modeInputs.forEach((input) => {
  input.addEventListener("change", (event) => {
    applyMode(event.target.value);
  });
});

searchButton.addEventListener("click", searchCatalog);
searchInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    searchCatalog();
  }
});

omdbApiKeyInput.addEventListener("input", () => {
  localStorage.setItem("omdbApiKey", omdbApiKeyInput.value.trim());
});

async function downloadPoster() {
  const copy = modeCopy[currentMode];
  const paperColor = getComputedStyle(document.documentElement)
    .getPropertyValue("--poster-paper")
    .trim() || "#d7d0c3";
  const originalStyles = {
    background: polaroid.style.background,
    boxShadow: polaroid.style.boxShadow,
    transform: polaroid.style.transform,
    transition: polaroid.style.transition,
  };

  polaroid.style.transform = "none";
  polaroid.style.transition = "none";
  polaroid.style.background = paperColor;
  polaroid.style.boxShadow = "none";

  try {
    await waitForPosterImage();

    const canvas = await html2canvas(polaroid, {
      backgroundColor: paperColor,
      scale: 3,
      logging: false,
      removeContainer: true,
      useCORS: true,
    });

    const link = document.createElement("a");
    link.download = makeFilename(titleInput.value, copy.fileFallback);
    link.href = canvas.toDataURL("image/png");
    link.click();
  } catch (error) {
    console.error("Error generating poster:", error);
    alert("Error generating download. Please try again.");
  }

  polaroid.style.background = originalStyles.background;
  polaroid.style.boxShadow = originalStyles.boxShadow;
  polaroid.style.transform = originalStyles.transform;
  polaroid.style.transition = originalStyles.transition;
}

applyMode(currentMode);
