# Moviewind - Movie Website

A responsive movie browser built with HTML, CSS and vanilla JavaScript, using the [TMDB](https://www.themoviedb.org/) API.

## Features

- Popular, Trending, Top rated and Upcoming lists, with Load more
- Debounced search
- Movie details: backdrop, poster, rating, runtime, genres, overview and YouTube trailer
- Watchlist saved in `localStorage`, with a counter badge
- Side navigation on desktop, bottom navigation on mobile
- Escaped API text, request timeout, poster fallbacks
- `Esc` closes details and focus stays inside the open panel
- If the API cannot be reached, demo data and a notice are shown instead of a broken page

## Setup

1. Get a free API key at <https://www.themoviedb.org/settings/api>.
2. Put it in `js/config.js`:

   ```js
   TMDB_API_KEY: 'YOUR_KEY_HERE'
   ```

3. Open `index.html` in a browser.

> A key used in client-side code is visible to visitors. Use a free key, never a private one.

## Structure

```text
Movie-Website/
├── css/style.css
├── js/app.js
├── js/config.js
├── index.html
└── LICENSE
```

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB.

## License

MIT. See [LICENSE](LICENSE).
