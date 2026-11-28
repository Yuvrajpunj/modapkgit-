const accessScreen = document.getElementById("accessScreen");
const adminLayout = document.getElementById("adminLayout");
const loginForm = document.getElementById("loginForm");
const loginError = document.getElementById("loginError");
const notice = document.getElementById("notice");
const navItems = [...document.querySelectorAll(".nav-item")];
const panels = [...document.querySelectorAll(".view-panel")];
const pageTitle = document.getElementById("pageTitle");
const appForm = document.getElementById("appForm");
const movieForm = document.getElementById("movieForm");
const categoryForm = document.getElementById("categoryForm");
const appImage = document.getElementById("appImage");
const movieImage = document.getElementById("movieImage");

const viewTitles = {
  dashboard: "Dashboard",
  apps: "Manage Apps",
  movies: "Manage Movies",
  categories: "Manage Categories"
};

function showNotice(message, isError = false) {
  notice.textContent = message;
  notice.classList.toggle("error", isError);
  notice.hidden = false;
}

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

function isImageSource(value) {
  const source = value.trim();
  if (!source || /[\u0000-\u001f]/.test(source) || source.startsWith("//")) return false;
  try {
    const url = new URL(source, window.location.href);
    return ["http:", "https:", "file:"].includes(url.protocol);
  } catch {
    return false;
  }
}

function safeImageUrl(value) {
  if (!isImageSource(value)) return "";
  return new URL(value, window.location.href).href;
}

function updatePreview(input, image, fallback, placeholder) {
  const url = safeImageUrl(input.value);
  fallback.hidden = false;
  fallback.textContent = input.value.trim() ? "Loading preview…" : placeholder;
  image.hidden = true;
  image.removeAttribute("src");
  if (!url) {
    if (input.value.trim()) fallback.textContent = "Image URL is not valid";
    return;
  }

  image.onload = () => {
    fallback.hidden = true;
    image.hidden = false;
  };
  image.onerror = () => {
    image.hidden = true;
    fallback.hidden = false;
    fallback.textContent = "Image unavailable";
  };
  image.src = url;
}

function setView(view) {
  pageTitle.textContent = viewTitles[view];
  navItems.forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  panels.forEach((panel) => {
    const active = panel.id === `view-${view}`;
    panel.hidden = !active;
    panel.classList.toggle("active", active);
  });
  notice.hidden = true;
}

function fillCategorySelect(select, categories, selected = "") {
  select.replaceChildren();
  const prompt = createElement("option", "", "Select a category");
  prompt.value = "";
  select.append(prompt);
  categories.forEach((category) => {
    const option = createElement("option", "", category);
    option.value = category;
    select.append(option);
  });
  select.value = selected;
}

function addEmptyMessage(container, message) {
  container.append(createElement("p", "empty-list", message));
}

function makeManagedThumbnail(url, name, fallbackText) {
  const safeUrl = safeImageUrl(url || "");
  if (!safeUrl) return createElement("span", "managed-placeholder", fallbackText);
  const image = document.createElement("img");
  image.className = "managed-thumb";
  image.src = safeUrl;
  image.alt = `${name} thumbnail`;
  image.onerror = () => {
    const fallback = createElement("span", "managed-placeholder", fallbackText);
    image.replaceWith(fallback);
  };
  return image;
}

function makeItemActions(onEdit, onDelete) {
  const actions = createElement("div", "item-actions");
  const edit = createElement("button", "small-button", "Edit");
  edit.type = "button";
  edit.addEventListener("click", onEdit);
  const remove = createElement("button", "danger-button", "Delete");
  remove.type = "button";
  remove.addEventListener("click", onDelete);
  actions.append(edit, remove);
  return actions;
}

function renderApps() {
  const apps = window.MODHUB_STORE.getApps();
  const categories = window.MODHUB_STORE.getCategories();
  const categorySelect = document.getElementById("appCategory");
  const selectedCategory = categorySelect.value;
  fillCategorySelect(categorySelect, categories, selectedCategory);

  const query = document.getElementById("appSearch").value.trim().toLowerCase();
  const results = apps.filter((app) => String(app.name || "").toLowerCase().includes(query));
  const list = document.getElementById("appList");
  list.replaceChildren();
  document.getElementById("appListCount").textContent = `${results.length} / ${apps.length}`;
  if (!results.length) addEmptyMessage(list, query ? "No apps match this search." : "No apps yet. Add your first app.");

  results.forEach((app) => {
    const item = createElement("article", "managed-item");
    item.append(makeManagedThumbnail(app.imageUrl, app.name, app.iconText || "◈"));
    const details = createElement("div", "managed-details");
    details.append(
      createElement("strong", "", app.name),
      createElement("span", "", `${app.category || "Uncategorized"}${app.version ? ` · v${app.version}` : ""}`)
    );
    item.append(details, makeItemActions(
      () => editApp(app.id),
      () => deleteApp(app.id)
    ));
    list.append(item);
  });
}

function renderMovies() {
  const movies = window.MODHUB_STORE.getMovies();
  const categories = window.MODHUB_STORE.getCategories();
  const categorySelect = document.getElementById("movieCategory");
  const selectedCategory = categorySelect.value;
  fillCategorySelect(categorySelect, categories, selectedCategory);

  const query = document.getElementById("movieSearch").value.trim().toLowerCase();
  const results = movies.filter((movie) => String(movie.name || "").toLowerCase().includes(query));
  const list = document.getElementById("movieList");
  list.replaceChildren();
  document.getElementById("movieListCount").textContent = `${results.length} / ${movies.length}`;
  if (!results.length) addEmptyMessage(list, query ? "No movies match this search." : "No movies yet. Add your first movie.");

  results.forEach((movie) => {
    const item = createElement("article", "managed-item");
    item.append(makeManagedThumbnail(movie.imageUrl, movie.name, "▣"));
    const details = createElement("div", "managed-details");
    details.append(
      createElement("strong", "", movie.name),
      createElement("span", "", `${movie.category || "Uncategorized"}${movie.releaseYear ? ` · ${movie.releaseYear}` : ""}`)
    );
    item.append(details, makeItemActions(
      () => editMovie(movie.id),
      () => deleteMovie(movie.id)
    ));
    list.append(item);
  });
}

function renderCategories() {
  const categories = window.MODHUB_STORE.getCategories();
  const apps = window.MODHUB_STORE.getApps();
  const movies = window.MODHUB_STORE.getMovies();
  const list = document.getElementById("categoryList");
  list.replaceChildren();
  document.getElementById("categoryListCount").textContent = categories.length;
  if (!categories.length) addEmptyMessage(list, "No categories yet. Add one to get started.");

  categories.forEach((category) => {
    const usedByApps = apps.filter((app) => app.category === category).length;
    const usedByMovies = movies.filter((movie) => movie.category === category).length;
    const item = createElement("article", "managed-item category-row");
    const details = createElement("div", "managed-details");
    details.append(
      createElement("strong", "", category),
      createElement("span", "category-usage", `${usedByApps} apps · ${usedByMovies} movies`)
    );
    const actions = createElement("div", "item-actions");
    const edit = createElement("button", "small-button", "Edit");
    edit.type = "button";
    edit.addEventListener("click", () => editCategory(category));
    const remove = createElement("button", "danger-button", "Delete");
    remove.type = "button";
    remove.disabled = usedByApps + usedByMovies > 0;
    remove.title = remove.disabled ? "Move or edit content using this category before deleting it." : "";
    remove.addEventListener("click", () => deleteCategory(category));
    actions.append(edit, remove);
    item.append(details, actions);
    list.append(item);
  });
}

function renderDashboard() {
  document.getElementById("appTotal").textContent = window.MODHUB_STORE.getApps().length;
  document.getElementById("movieTotal").textContent = window.MODHUB_STORE.getMovies().length;
  document.getElementById("categoryTotal").textContent = window.MODHUB_STORE.getCategories().length;
}

function renderAll() {
  try {
    renderDashboard();
    renderApps();
    renderMovies();
    renderCategories();
  } catch (error) {
    showNotice(`Unable to load saved content: ${error.message}`, true);
  }
}

function validateForm(form, urls, imageSources = []) {
  if (!form.checkValidity()) {
    form.reportValidity();
    return false;
  }
  for (const [fieldId, label] of urls) {
    const value = document.getElementById(fieldId).value.trim();
    if (value && !isWebUrl(value)) {
      showNotice(`${label} must be a valid http or https URL.`, true);
      document.getElementById(fieldId).focus();
      return false;
    }
  }
  for (const [fieldId, label] of imageSources) {
    const value = document.getElementById(fieldId).value.trim();
    if (!isImageSource(value)) {
      showNotice(`${label} must be a valid image URL or a relative image path.`, true);
      document.getElementById(fieldId).focus();
      return false;
    }
  }
  return true;
}

function resetAppForm() {
  appForm.reset();
  document.getElementById("appId").value = "";
  document.getElementById("appFormTitle").textContent = "Add app";
  document.getElementById("appSubmit").textContent = "Add app";
  document.getElementById("cancelAppEdit").hidden = true;
  appImage.required = true;
  document.getElementById("appVersion").required = true;
  updatePreview(appImage, document.getElementById("appPreviewImage"), document.querySelector("#appPreview .preview-fallback"), "Icon preview");
}

function editApp(id) {
  const app = window.MODHUB_STORE.getApps().find((item) => item.id === id);
  if (!app) return showNotice("That app could not be found. Refresh the list and try again.", true);
  document.getElementById("appId").value = app.id;
  document.getElementById("appName").value = app.name || "";
  appImage.value = app.imageUrl || "";
  document.getElementById("appDescription").value = app.description || "";
  fillCategorySelect(document.getElementById("appCategory"), window.MODHUB_STORE.getCategories(), app.category || "");
  document.getElementById("appVersion").value = app.version || "";
  document.getElementById("appDownload").value = app.downloadUrl || "";
  appImage.required = Boolean(app.imageUrl);
  document.getElementById("appVersion").required = Boolean(app.version);
  document.getElementById("appFormTitle").textContent = "Edit app";
  document.getElementById("appSubmit").textContent = "Save changes";
  document.getElementById("cancelAppEdit").hidden = false;
  updatePreview(appImage, document.getElementById("appPreviewImage"), document.querySelector("#appPreview .preview-fallback"), "Icon preview");
  appForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteApp(id) {
  const apps = window.MODHUB_STORE.getApps();
  const app = apps.find((item) => item.id === id);
  if (!app || !window.confirm(`Delete "${app.name}"? This will remove it from the website.`)) return;
  try {
    window.MODHUB_STORE.saveApps(apps.filter((item) => item.id !== id));
    if (document.getElementById("appId").value === id) resetAppForm();
    renderAll();
    showNotice(`"${app.name}" was deleted.`);
  } catch (error) {
    showNotice(`Could not delete the app: ${error.message}`, true);
  }
}

function resetMovieForm() {
  movieForm.reset();
  document.getElementById("movieId").value = "";
  document.getElementById("movieFormTitle").textContent = "Add movie";
  document.getElementById("movieSubmit").textContent = "Add movie";
  document.getElementById("cancelMovieEdit").hidden = true;
  document.getElementById("movieYear").required = true;
  updatePreview(movieImage, document.getElementById("moviePreviewImage"), document.querySelector("#moviePreview .preview-fallback"), "Poster preview");
}

function editMovie(id) {
  const movie = window.MODHUB_STORE.getMovies().find((item) => item.id === id);
  if (!movie) return showNotice("That movie could not be found. Refresh the list and try again.", true);
  document.getElementById("movieId").value = movie.id;
  document.getElementById("movieName").value = movie.name || "";
  movieImage.value = movie.imageUrl || "";
  document.getElementById("movieDescription").value = movie.description || "";
  fillCategorySelect(document.getElementById("movieCategory"), window.MODHUB_STORE.getCategories(), movie.category || "");
  document.getElementById("movieYear").value = movie.releaseYear || "";
  document.getElementById("movieYear").required = Boolean(movie.releaseYear);
  document.getElementById("movieTrailer").value = movie.trailerUrl || "";
  document.getElementById("movieDownload").value = movie.downloadUrl || "";
  document.getElementById("movieViewing").value = movie.viewingUrl || "";
  document.getElementById("movieFormTitle").textContent = "Edit movie";
  document.getElementById("movieSubmit").textContent = "Save changes";
  document.getElementById("cancelMovieEdit").hidden = false;
  updatePreview(movieImage, document.getElementById("moviePreviewImage"), document.querySelector("#moviePreview .preview-fallback"), "Poster preview");
  movieForm.scrollIntoView({ behavior: "smooth", block: "start" });
}

function deleteMovie(id) {
  const movies = window.MODHUB_STORE.getMovies();
  const movie = movies.find((item) => item.id === id);
  if (!movie || !window.confirm(`Delete "${movie.name}"? This will remove it from the website.`)) return;
  try {
    window.MODHUB_STORE.saveMovies(movies.filter((item) => item.id !== id));
    if (document.getElementById("movieId").value === id) resetMovieForm();
    renderAll();
    showNotice(`"${movie.name}" was deleted.`);
  } catch (error) {
    showNotice(`Could not delete the movie: ${error.message}`, true);
  }
}

function resetCategoryForm() {
  categoryForm.reset();
  document.getElementById("categoryOriginal").value = "";
  document.getElementById("categoryFormTitle").textContent = "Add category";
  document.getElementById("categorySubmit").textContent = "Add category";
  document.getElementById("cancelCategoryEdit").hidden = true;
}

function editCategory(category) {
  document.getElementById("categoryOriginal").value = category;
  document.getElementById("categoryName").value = category;
  document.getElementById("categoryFormTitle").textContent = "Edit category";
  document.getElementById("categorySubmit").textContent = "Save category";
  document.getElementById("cancelCategoryEdit").hidden = false;
  document.getElementById("categoryName").focus();
}

function deleteCategory(category) {
  const apps = window.MODHUB_STORE.getApps();
  const movies = window.MODHUB_STORE.getMovies();
  if (apps.some((app) => app.category === category) || movies.some((movie) => movie.category === category)) {
    showNotice("This category is in use. Reassign or edit its content before deleting it.", true);
    return;
  }
  if (!window.confirm(`Delete the "${category}" category?`)) return;
  try {
    window.MODHUB_STORE.saveCategories(window.MODHUB_STORE.getCategories().filter((item) => item !== category));
    renderAll();
    showNotice(`"${category}" was deleted.`);
  } catch (error) {
    showNotice(`Could not delete the category: ${error.message}`, true);
  }
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const username = document.getElementById("username").value;
  const password = document.getElementById("password").value;
  if (username !== "punj@" || password !== "punj12") {
    loginError.hidden = false;
    document.getElementById("password").focus();
    return;
  }

  loginError.hidden = true;
  accessScreen.hidden = true;
  adminLayout.hidden = false;
  renderAll();
});

navItems.forEach((item) => item.addEventListener("click", () => setView(item.dataset.view)));

appForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const appId = document.getElementById("appId").value;
  if (!validateForm(appForm, [["appDownload", "Download link"]], appImage.value.trim() ? [["appImage", "App image"]] : [])) return;
  if (!appId && !appImage.value.trim()) {
    showNotice("Add an app icon URL before creating an app.", true);
    appImage.focus();
    return;
  }

  try {
    const apps = window.MODHUB_STORE.getApps();
    const current = apps.find((app) => app.id === appId);
    const app = {
      id: appId || window.MODHUB_STORE.createId(),
      name: document.getElementById("appName").value.trim(),
      imageUrl: appImage.value.trim(),
      iconText: current?.iconText || "◈",
      iconClass: current?.iconClass || "",
      description: document.getElementById("appDescription").value.trim(),
      category: document.getElementById("appCategory").value,
      version: document.getElementById("appVersion").value.trim(),
      downloadUrl: document.getElementById("appDownload").value.trim()
    };
    const updated = current ? apps.map((item) => item.id === appId ? app : item) : [...apps, app];
    window.MODHUB_STORE.saveApps(updated);
    resetAppForm();
    showNotice(current ? `"${app.name}" was updated.` : `"${app.name}" was added.`);
  } catch (error) {
    showNotice(`Could not save the app: ${error.message}`, true);
  }
});

movieForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const movieId = document.getElementById("movieId").value;
  const urls = [
    ["movieTrailer", "Trailer URL"],
    ["movieDownload", "Download link"],
    ["movieViewing", "Viewing link"]
  ];
  if (!validateForm(movieForm, urls, [["movieImage", "Movie poster"]])) return;

  try {
    const movies = window.MODHUB_STORE.getMovies();
    const current = movies.find((movie) => movie.id === movieId);
    const movie = {
      id: movieId || window.MODHUB_STORE.createId(),
      name: document.getElementById("movieName").value.trim(),
      imageUrl: movieImage.value.trim(),
      description: document.getElementById("movieDescription").value.trim(),
      category: document.getElementById("movieCategory").value,
      releaseYear: document.getElementById("movieYear").value,
      trailerUrl: document.getElementById("movieTrailer").value.trim(),
      downloadUrl: document.getElementById("movieDownload").value.trim(),
      viewingUrl: document.getElementById("movieViewing").value.trim()
    };
    const updated = current ? movies.map((item) => item.id === movieId ? movie : item) : [...movies, movie];
    window.MODHUB_STORE.saveMovies(updated);
    resetMovieForm();
    renderAll();
    showNotice(current ? `"${movie.name}" was updated.` : `"${movie.name}" was added.`);
  } catch (error) {
    showNotice(`Could not save the movie: ${error.message}`, true);
  }
});

categoryForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!categoryForm.checkValidity()) {
    categoryForm.reportValidity();
    return;
  }

  const original = document.getElementById("categoryOriginal").value;
  const name = document.getElementById("categoryName").value.trim();
  try {
    const categories = window.MODHUB_STORE.getCategories();
    if (categories.some((category) => category.toLowerCase() === name.toLowerCase() && category !== original)) {
      showNotice("A category with that name already exists.", true);
      return;
    }

    if (original) {
      window.MODHUB_STORE.saveCategories(categories.map((category) => category === original ? name : category));
      window.MODHUB_STORE.saveApps(window.MODHUB_STORE.getApps().map((app) => app.category === original ? { ...app, category: name } : app));
      window.MODHUB_STORE.saveMovies(window.MODHUB_STORE.getMovies().map((movie) => movie.category === original ? { ...movie, category: name } : movie));
    } else {
      window.MODHUB_STORE.saveCategories([...categories, name]);
    }
    resetCategoryForm();
    renderAll();
    showNotice(original ? `"${original}" was renamed to "${name}".` : `"${name}" was added.`);
  } catch (error) {
    showNotice(`Could not save the category: ${error.message}`, true);
  }
});

document.getElementById("cancelAppEdit").addEventListener("click", () => {
  resetAppForm();
  showNotice("App editing was canceled.");
});
document.getElementById("cancelMovieEdit").addEventListener("click", () => {
  resetMovieForm();
  showNotice("Movie editing was canceled.");
});
document.getElementById("cancelCategoryEdit").addEventListener("click", () => {
  resetCategoryForm();
  showNotice("Category editing was canceled.");
});

document.getElementById("appSearch").addEventListener("input", renderApps);
document.getElementById("movieSearch").addEventListener("input", renderMovies);
appImage.addEventListener("input", () => updatePreview(appImage, document.getElementById("appPreviewImage"), document.querySelector("#appPreview .preview-fallback"), "Icon preview"));
movieImage.addEventListener("input", () => updatePreview(movieImage, document.getElementById("moviePreviewImage"), document.querySelector("#moviePreview .preview-fallback"), "Poster preview"));
window.addEventListener("storage", (event) => {
  if (event.key && event.key.startsWith("modhub.")) renderAll();
});

renderAll();
