const appGrid = document.getElementById("appGrid");
const appFilters = document.getElementById("appFilters");
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const resultCount = document.getElementById("resultCount");
const emptyMessage = document.getElementById("emptyMessage");
const movieGrid = document.getElementById("movieGrid");
const movieCount = document.getElementById("movieCount");

let activeCategory = "All";

function createElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function isWebUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

function safeImageUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value, window.location.href);
    return ["https:", "http:", "file:"].includes(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function renderFilters(categories) {
  appFilters.replaceChildren();
  const appCategories = categories.filter((category) => category !== "Movies");
  const options = ["All", ...appCategories];
  if (!options.includes(activeCategory)) activeCategory = "All";

  options.forEach((category) => {
    const button = createElement("button", `filter${category === activeCategory ? " active" : ""}`, category === "All" ? "All apps" : category);
    button.type = "button";
    button.dataset.category = category;
    button.addEventListener("click", () => {
      activeCategory = category;
      renderApps();
    });
    appFilters.append(button);
  });
}

function renderApps() {
  const apps = window.MODHUB_STORE.getApps();
  const categories = window.MODHUB_STORE.getCategories();
  renderFilters(categories);
  appGrid.replaceChildren();

  const query = searchInput.value.trim().toLowerCase();
  const visibleApps = apps.filter((app) => {
    const matchesSearch = String(app.name || "").toLowerCase().includes(query);
    const matchesCategory = activeCategory === "All" || app.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  visibleApps.forEach((app) => {
    const card = createElement("article", "app-card");
    card.dataset.name = app.name;
    card.dataset.category = app.category;

    const icon = createElement("div", `app-icon${app.iconClass ? ` ${app.iconClass}` : ""}`);
    const fallback = createElement("span", "app-icon-fallback", app.iconText || "◈");
    icon.append(fallback);
    const imageUrl = safeImageUrl(app.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = `${app.name} icon`;
      image.onerror = () => image.remove();
      icon.append(image);
    }

    const info = createElement("div", "app-info");
    info.append(
      createElement("span", "category", String(app.category || "").toUpperCase()),
      createElement("h3", "", app.name || ""),
      createElement("p", "", app.description || "")
    );
    if (app.version) info.append(createElement("span", "app-version", `Version ${app.version}`));

    const download = createElement("button", "download-btn", "Download");
    download.type = "button";
    download.disabled = !isWebUrl(app.downloadUrl || "");
    download.addEventListener("click", () => {
      if (isWebUrl(app.downloadUrl || "")) window.open(app.downloadUrl, "_blank", "noopener");
    });
    card.append(icon, info, download);
    appGrid.append(card);
  });

  resultCount.textContent = `${visibleApps.length} of ${apps.length} apps`;
  emptyMessage.hidden = visibleApps.length > 0;
  emptyMessage.textContent = "No apps found. Try another search.";
}

function renderMovies() {
  const movies = window.MODHUB_STORE.getMovies();
  movieGrid.replaceChildren();
  movies.forEach((movie) => {
    const card = createElement("article", "movie-card");
    card.dataset.name = movie.name;
    card.dataset.category = movie.category;

    const poster = createElement("div", "movie-poster");
    const imageUrl = safeImageUrl(movie.imageUrl);
    if (imageUrl) {
      const image = document.createElement("img");
      image.src = imageUrl;
      image.alt = `${movie.name} movie poster`;
      image.onerror = () => {
        image.remove();
        poster.append(createElement("span", "poster-fallback", "Poster unavailable"));
      };
      poster.append(image);
    } else {
      poster.append(createElement("span", "poster-fallback", "Poster unavailable"));
    }

    card.append(poster, createElement("h3", "", movie.name || ""));
    if (movie.releaseYear) card.append(createElement("span", "movie-year", movie.releaseYear));
    card.append(createElement("p", "", movie.description || ""));

    if (isWebUrl(movie.downloadUrl || "")) {
      const download = document.createElement("a");
      download.className = "watch-btn";
      download.href = movie.downloadUrl;
      download.setAttribute("aria-label", `Download ${movie.name}`);
      download.textContent = "Download";
      card.append(download);
    }
    if (isWebUrl(movie.viewingUrl || "")) {
      const watch = document.createElement("a");
      watch.className = "watch-btn";
      watch.href = movie.viewingUrl;
      watch.setAttribute("aria-label", `Watch ${movie.name}`);
      watch.textContent = "Watch Online";
      card.append(watch);
    }
    if (isWebUrl(movie.trailerUrl || "")) {
      const trailer = document.createElement("a");
      trailer.className = "watch-btn";
      trailer.href = movie.trailerUrl;
      trailer.target = "_blank";
      trailer.rel = "noopener noreferrer";
      trailer.setAttribute("aria-label", `Watch trailer for ${movie.name}`);
      trailer.textContent = "Trailer";
      card.append(trailer);
    }
    movieGrid.append(card);
  });
  movieCount.textContent = `${movies.length} movies`;
}

function renderWebsite() {
  try {
    renderApps();
    renderMovies();
  } catch (error) {
    emptyMessage.hidden = false;
    emptyMessage.textContent = `Unable to load saved MODHUB content: ${error.message}`;
    emptyMessage.classList.add("error-message");
  }
}

searchButton.addEventListener("click", renderApps);
searchInput.addEventListener("input", renderApps);
window.addEventListener("storage", (event) => {
  if (event.key && event.key.startsWith("modhub.")) renderWebsite();
});

renderWebsite();
