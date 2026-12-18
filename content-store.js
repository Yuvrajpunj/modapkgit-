(function () {
  const keys = {
    apps: "modhub.apps.v1",
    movies: "modhub.movies.v1",
    categories: "modhub.categories.v1"
  };

  const defaults = {
    apps: [
      {
        id: "capcut-pro",
        name: "Capcut Pro",
        imageUrl: "",
        iconText: "◎",
        iconClass: "",
        description: "Video editing and sharing",
        category: "Editing",
        version: "",
        downloadUrl: "https://files.5modapk.com/ROOT/All%20Documents%20File/Folder%2015/2%20Cap%20Cut-Cutout/CapCut-v19.9.0-MOD-OTR-(Getmodsapk.com).apk"
      },
      {
        id: "spotify",
        name: "Spotify",
        imageUrl: "",
        iconText: "♫",
        iconClass: "spotify",
        description: "Music and podcasts",
        category: "Music",
        version: "",
        downloadUrl: "https://files.5modapk.com/ROOT/All%20Documents%20File/Folder%201/3%20Spotify%20Music/Spotify-v9.1.92.3058-MOD-OTR-(Getmodsapk.com).apk"
      },
      {
        id: "youtube",
        name: "YouTube",
        imageUrl: "",
        iconText: "▶",
        iconClass: "youtube",
        description: "Videos and entertainment\nNote: Install MicroG Apk and log in with a Google account; otherwise YouTube Music may exit.",
        category: "Video",
        version: "",
        downloadUrl: "https://files.5modapk.com/ROOT/All%20Documents%20File/Folder%2015/YouTube/YouTube-Premium-v21.46.522-MOD-OTR-(Getmodsapk.com).apk"
      },
      {
        id: "animohub",
        name: "AnimoHub",
        imageUrl: "",
        iconText: "▦",
        iconClass: "",
        description: "All Animes and cartoon free",
        category: "Animes",
        version: "",
        downloadUrl: "https://animohub.com.in/download"
      },
      {
        id: "chatgpt",
        name: "ChatGPT",
        imageUrl: "",
        iconText: "❓",
        iconClass: "",
        description: "AI-powered chat and writing assistant",
        category: "Social",
        version: "",
        downloadUrl: "https://files.5modapk.com/ROOT/All%20Documents%20File/Folder%2011/3%20ChatGPT%20%20NowAI/ChatGo-AI-v6.2.1.9-MOD-GMA-(Getmodsapk.com).apk"
      },
      {
        id: "yt-music",
        name: "YT Music",
        imageUrl: "",
        iconText: "➤",
        iconClass: "",
        description: "Music and podcasts\nNote: Install MicroG Apk and log in with a Google account; otherwise YouTube Music may exit.",
        category: "Social",
        version: "",
        downloadUrl: "https://files.5modapk.com/ROOT/All%20Documents%20File/Folder%2015/2%20YouTube%20Music-Yt%20Music/YT-Music-v9.46.51-MOD-OTR-(Getmodsapk.com).apk"
      }
    ],
    movies: [
      {
        id: "doomsdays",
        name: "Avengers: Doomsday",
        imageUrl: "images/doomsday.jpg",
        description: "DS4K WEB-DL | Hindi DD5.1 4K 1080p 720p & 480p",
        category: "Movies",
        releaseYear: "2026",
        trailerUrl: "",
        downloadUrl: "https://hubcloud.mov/drive/62ovbxo1iv2ovxo",
        viewingUrl: "https://hdplay4u.tv/watch/tt21357150"
      },
      {
        id: "ramayana-rise-of-a-legend",
        name: "Ramayana: Rise of a Legend (2026)",
        imageUrl: "images/ramayana.jpg",
        description: "Hindi Trailer | Mystery/Thriller Exclusively on HBHub4u",
        category: "Movies",
        releaseYear: "2026",
        trailerUrl: "",
        downloadUrl: "https://hubcloud.mov/drive/4ayazhzpnv1pv4m",
        viewingUrl: "https://playdrive.vip/e/AQGrE48AAgDqcw?stream=h"
      },
      {
        id: "dhurandhar-2025",
        name: "Dhurandhar(2025)",
        imageUrl: "images/dhurandhar.jpg",
        description: "WEB-DL [Hindi 2.0] 1080p 720p & 480p [x264] HD",
        category: "Movies",
        releaseYear: "2025",
        trailerUrl: "",
        downloadUrl: "https://hubcloud.mov/drive/hzxffn9cn9wznfb",
        viewingUrl: "https://play4u.org/tt33014583"
      },
      {
        id: "jailer-2",
        name: "Jailer 2",
        imageUrl: "images/jailer.jpg",
        description: "[Hindi (DD5.1) & Telugu] 4K 1080p 720p & 480p Dual Audio",
        category: "Movies",
        releaseYear: "",
        trailerUrl: "",
        downloadUrl: "https://hubcloud.mov/drive/ru84ir2io2rtor",
        viewingUrl: "https://playdrive.vip/e/AQH8Z0wAAvB8qQ"
      },
      {
        id: "f1-the-movie-2025",
        name: "F1: The Movie (2025)",
        imageUrl: "images/f1.jpg",
        description: "WEB-DL [Hindi (DD5.1) & English] 4K 1080p 720p & 480p",
        category: "Movies",
        releaseYear: "2025",
        trailerUrl: "",
        downloadUrl: "https://morencius.com/file/ytlqdnbuvoxn",
        viewingUrl: "https://morencius.com/file/ytlqdnbuvoxn"
      }
    ],
    categories: ["Social", "Music", "Video", "Games", "Editing", "Animes", "Movies"]
  };

  function read(name) {
    const raw = localStorage.getItem(keys[name]);
    if (raw === null) {
      const initial = defaults[name];
      localStorage.setItem(keys[name], JSON.stringify(initial));
      return initial.map ? initial.map((item) => item && typeof item === "object" ? { ...item } : item) : initial;
    }

    let value;
    try {
      value = JSON.parse(raw);
    } catch (error) {
      throw new Error(`Saved MODHUB ${name} data is invalid: ${error.message}`);
    }
    if (!Array.isArray(value)) {
      throw new Error(`Saved MODHUB ${name} data must be a list.`);
    }

    if (name === "movies") {
      const legacyMovieIndex = value.findIndex((movie) => movie && movie.id === "backrooms");
      const hasDoomsday = value.some((movie) => movie && movie.id === "doomsdays");
      if (legacyMovieIndex !== -1 && !hasDoomsday) {
        value = [...value];
        value[legacyMovieIndex] = { ...defaults.movies[0] };
        localStorage.setItem(keys.movies, JSON.stringify(value));
      }
    }

    return value;
  }

  function write(name, value) {
    if (!Array.isArray(value)) {
      throw new Error(`MODHUB ${name} data must be a list.`);
    }
    localStorage.setItem(keys[name], JSON.stringify(value));
  }

  window.MODHUB_STORE = {
    getApps: () => read("apps"),
    getMovies: () => read("movies"),
    getCategories: () => read("categories"),
    saveApps: (apps) => write("apps", apps),
    saveMovies: (movies) => write("movies", movies),
    saveCategories: (categories) => write("categories", categories),
    createId: () => window.crypto && typeof window.crypto.randomUUID === "function"
      ? window.crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`
  };
})();
