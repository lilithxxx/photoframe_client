# Photoframe client

Phone web app for managing the photos on ESP32-S3 PhotoPainter. The frame's firmware serves the API.

## What it does

- Shows the photos on the frame as thumbnails
- Adds a photo (up to 30), with a slider to choose the 5:3 crop
- Deletes and reorders photos (tap a photo to see the buttons)
- **Submit** turns off the frame's Wi-Fi

Built with Preact, Vite and Tailwind.

## API

| Request | Purpose |
|---|---|
| `GET /photos` | ordered list of photo ids |
| `POST /photos` | add a photo (raw bytes, see below) |
| `DELETE /photos/{id}` | delete a photo |
| `GET /thumb/{id}` | thumbnail |
| `PUT /order` | save the order, as a JSON array of ids |
| `POST /submit` | turn off the Wi-Fi |

The `POST /photos` body is exactly 195,000 bytes:

| Part | Bytes | Content |
|---|---|---|
| thumbnail | 3,000 | 100×60 JPEG, zero padded (only this app reads it) |
| photo | 192,000 | 800×480, 4-bit colour codes, left pixel in the high half |

Photos are converted in the browser with [epaper-image-convert](https://github.com/aitjcize/epaper-image-convert).

