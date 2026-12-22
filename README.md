# BG Wrapped

A yearly "Spotify Wrapped"-style review of your board gaming, built from a
[BGStats](https://www.bgstatsapp.com) export. Pick a year and a player,
then go through a story of cards about plays, people, wins and your
collection. At the end you can share or save a summary image.

Everything runs in your browser. The export never leaves your device,
and the only outside requests are game cover images from BoardGameGeek.

## Usage

1. In BGStats, export your data as JSON.
2. Open the app and load the file.
3. Choose a year and a player.

## Development

Requires Node 26 (see `.nvmrc`) and npm 11+.

```sh
npm install
npm start
npm test
npm run lint
npm run type-check
npm run build
```

Translations (English, German):

```sh
npm run i18n:extract   # update src/translations/en.json from source
npm run i18n:check     # compare other locales against en.json
```

Every push and pull request is built and tested. When both succeed on `main`,
the app is deployed to <https://soldag.github.io/bg-wrapped/>.

Changes are planned with [OpenSpec](https://github.com/Fission-AI/OpenSpec);
see `openspec/`.
