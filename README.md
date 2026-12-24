# NL Wordle

A Newfoundland & Labrador edition of the daily 5-letter word puzzle, built with React, TypeScript, and Tailwind CSS.

- **586 curated 5-letter answers** from the *Dictionary of Newfoundland English* (`drook`, `droke`, `pippy`, `tatie`, `ramey`, `kedgy`, `scoff`, `janny`, `mauzy`, `gurry`, `vamps`, and more).
- **13,200+ valid 5-letter guesses**, so standard English starter words work alongside Newfoundland dialect words.
- **Newfoundland flavour:** local win/toast expressions, post-game *Dictionary of Newfoundland English* word lookup, and a faded Newfoundland & Labrador map watermark in both light and dark modes.

## Local Development

```bash
npm ci
npm start
```

Run tests and production build:

```bash
npm test -- --watchAll=false
npm run build
```

## Docker Deployment

The multi-stage [Dockerfile](Dockerfile) builds the static bundle and serves it via an unprivileged Nginx container on port `8080`.

```yaml
services:
  wordle:
    image: wyliebutler/nl-wordle
    build: .
    container_name: nl-wordle
    ports:
      - "7380:8080"
    restart: unless-stopped
```

> Note: Browser clipboard/Web Share API features require HTTPS (or `localhost`).

## Credits

Based on [cwackerfuss/react-wordle](https://github.com/cwackerfuss/react-wordle) and container packaging by [modem7/react-wordle](https://github.com/modem7/react-wordle).
