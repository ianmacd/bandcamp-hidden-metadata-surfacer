# Bandcamp hidden metadata surfacer

A Tampermonkey (or Violentmonkey) userscript that shows metadata Bandcamp embeds in every release page but never displays.

## What it shows

Below the release credits:

- **UPC** of the digital release
- **Released**, **Published**, **Created** and **Last modified** dates, useful for spotting re-uploads, back-catalogue drops and quietly edited releases
- **Minimum price**, with currency
- Whether the **seller has discount codes** set up (account-wide; the codes themselves are never exposed)
- The **streaming cap** for non-buyers
- **Total running time**
- Item and band IDs
- For each physical format: price, SKU, UPC, exact stock, edition size, per-order limit and dispatch time
- A link to the **full-resolution artwork**

On the track list:

- Hover over a track's time to see its exact duration
- Flags for unreleased, non-downloadable and free-download tracks, and per-track artist overrides

Dates, times, numbers and prices follow your browser's locale.

## Installation

1. Install [Tampermonkey](https://www.tampermonkey.net/) or [Violentmonkey](https://violentmonkey.github.io/).
2. Open [`bandcamp-hidden-metadata-surfacer.user.js`](bandcamp-hidden-metadata-surfacer.user.js), click **Raw**, and confirm the installation.

## Notes

- The data comes from the page's `data-tralbum` attribute and its JSON-LD block. These are undocumented Bandcamp internals and may change without notice.
- The script runs only on `*.bandcamp.com` album and track pages. For an artist or label on its own domain, add `@match` lines for that domain.
- **Last modified** changes for any edit to the release (price, credits, artwork), not only when audio is replaced.

## Licence

[MIT](LICENSE)
