# API Reference

The HTTP interface that BYOS exposes to TRMNL devices, plus the JSON endpoints used by the dashboard and plugins. Use HTTPS in production.

## Authentication

| Endpoints | Who can call them |
| --- | --- |
| `/api/setup`, `/api/display`, `/api/display/current`, `/api/log`, `/api/bitmap/*` | Devices. No session needed; identified by headers. |
| `/api/models`, `/api/palettes`, `/api/categories`, `/api/ips` | Anyone. |
| Everything else | Signed-in users. Without a session, the request is redirected to `/sign-in`. |

With `AUTH_ENABLED=false` there are no sessions, and every request acts as the single local user.

Devices send:
- `Access-Token`: the device's API key. Required by `/api/display` and `/api/log`.
- `ID`: the device's MAC address. Required by `/api/setup`, recommended everywhere else.

## Device Endpoints

### `GET /api/setup`
Registers a device, or returns the credentials of one that is already registered.

**Headers**
- `ID` (required): MAC address.
- `Access-Token` (optional): API key to use for the device. If omitted, a new one is generated.
- `Model` (optional): TRMNL model name. Defaults to `og_png`.

The device needs an owner: a known `Access-Token`, a signed-in session, or `AUTH_ENABLED=false`. Otherwise the response is `403`, and the device can be claimed through `/api/display` instead.

**Example**
```bash
curl http://<BASE_URL>/api/setup \
  -H "ID: 12:34:56:78:9A:BC" \
  -H "Model: og_plus"
```

**Response**
```json
{
  "status": 200,
  "api_key": "uniqueApiKey",
  "friendly_id": "ABC123",
  "image_url": null,
  "filename": null,
  "message": "Device ABC123 added to BYOS!"
}
```

Errors: `400` (no `ID`), `403` (no owner), `503` (database not ready).

### `GET /api/display`
Returns the next screen for a device, when to refresh, and any firmware update.

**Headers**
- `Access-Token` (required): API key.
- `ID` (recommended): MAC address.
- `Model` (recommended): TRMNL model name. Known names are saved on the device; unknown ones are ignored, keeping the saved model.
- `Width`, `Height` (optional): screen size in pixels.
- `Refresh-Rate`, `Battery-Voltage`, `FW-Version`, `RSSI` (optional): telemetry.
- `temperature-profile: true` (optional): the firmware supports temperature profiles.

**Example**
```bash
curl http://<BASE_URL>/api/display \
  -H "ID: 12:34:56:78:9A:BC" \
  -H "Access-Token: uniqueApiKey" \
  -H "Model: og_plus" \
  -H "Battery-Voltage: 3.7" \
  -H "FW-Version: 1.0.0" \
  -H "RSSI: -45"
```

**Response**
```json
{
  "status": 0,
  "image_url": "https://<BASE_URL>/api/bitmap/weather.png?width=800&height=480&model=og_plus&palette_id=bw&access_token=uniqueApiKey",
  "filename": "weather_x7k2p9ab.png",
  "refresh_rate": 180,
  "reset_firmware": false,
  "update_firmware": false,
  "firmware_url": null,
  "special_function": "restart_playlist",
  "image_rotate": 1,
  "temperature_profile": "default"
}
```

- `image_url` contains the device's API key, because firmware usually doesn't send headers when it downloads the image. Treat the URL as a secret.
- `refresh_rate` is in seconds and always an integer.
- `image_rotate` is `1` for landscape and `0` for portrait.
- Firmware updates are only offered to `og_png` and `og_plus`, because TRMNL's firmware doesn't fit other hardware.

**Unclaimed devices:** if the token doesn't belong to a device and nobody is signed in, the response is still successful, but the image shows a claim code. The device checks again after 60 seconds.

**Errors:** the HTTP status is always `200`. The error code is in the body's `status` field (`401` no token, `503` database not ready, `500` anything else), together with a `message` and an `image_url` that displays it.

### `GET /api/bitmap/{recipe}.{ext}`
Renders a recipe as an image. `/api/bitmap/mixup/{id}.{ext}` renders a mixup, and `/api/bitmap/error.png?message=...` renders an error screen.

**Query parameters** (all optional)
- `width`, `height`: size in pixels, up to 4096 each and 6,000,000 pixels in total. Larger values return `422`.
- `model`: TRMNL model name.
- `palette_id`: palette to use. It must be one the model supports.
- `access_token`: API key, used when there is no `Access-Token` header.

The token or session decides whose settings and private data are used. The output format comes from the model, not from the extension in the URL. If rendering fails, the response is an error image with status `500`. `X-TRMNL-Image-Size-Limit-Exceeded: true` means the file is larger than the model allows.

### `POST /api/log`
Stores log entries from a device.

**Headers**
- `Access-Token` (required): API key of a registered device.
- `ID` (recommended): MAC address.
- `Refresh-Rate`, `Battery-Voltage`, `FW-Version`, `RSSI` (optional): telemetry.

**Body**
```json
{
  "logs": [
    {
      "creation_timestamp": 1767225600,
      "message": "Human-readable description"
    }
  ]
}
```

`creation_timestamp` is in Unix seconds and defaults to the current time. Other fields are stored as sent.

Success returns `204` with no body. Errors: `401` (no token), `400` (unknown token), `409` (token and MAC address belong to different devices), `422` (no `logs` array), `503` (database not ready).

### `GET /api/display/current`
Returns a device's current screen without advancing its playlist. Requires `Access-Token`.

Its `image_url` doesn't include the token, so send the `Access-Token` header when downloading the image.

## Device Status Tracking
Display requests record battery voltage, firmware version, signal strength (RSSI), temperature profile support, last update time, next expected update and last refresh duration. Log requests update all of these except temperature profile support and refresh duration.

## Image Pipeline
1. The recipe is rendered to PNG by Takumi (default), Satori or headless Chrome, chosen with `REACT_RENDERER`. Liquid recipes always use Chrome.
2. The image is resized, rotated and reduced to the device's palette. Flat colours snap to the nearest palette colour; only `<img>` content is dithered.
3. It is encoded in the model's format: usually PNG, or WebP or BMP if the model asks for it.

See [recipes.md](recipes.md) for details.

## Dashboard Endpoints
These need a session.

- `GET /api/me` - Current user.
- `GET /api/devices` - List your devices.
- `GET /api/devices/{id}` - One device, by numeric ID or friendly ID.
- `PATCH /api/devices/{id}` - Update sleep mode. Accepts `sleep_mode_enabled` (boolean), `sleep_start_time` and `sleep_end_time` (minutes since midnight, or `null`).
- `GET /api/playlists/items` - List playlist items.
- `PATCH /api/playlists/items/{id}` - Not supported yet: changing `visible` returns `501`.

## TRMNL-Compatible Endpoints

### Reference data
Served from a local copy that is refreshed every 24 hours. Set `TRMNL_PROXY_LIVE=true` to always fetch from TRMNL.

- `GET /api/models` - Device models.
- `GET /api/palettes` - Colour palettes.
- `GET /api/categories` - Plugin categories.
- `GET /api/ips` - TRMNL server IPs.

### Markup
- `POST /api/markup` - Render a Liquid template locally. Send `{ "markup": "...", "variables": {} }`; returns `{ "data": "<html>" }`. Requests without `markup`, and all requests when `TRMNL_PROXY_LIVE=true`, are forwarded to TRMNL. Needs a session.

### Plugin settings
Stored in your own database, not forwarded to TRMNL. Settings marked read-only can't be changed (`422`).

- `GET /api/plugin_settings` - List, optionally filtered by `plugin_id`.
- `POST /api/plugin_settings` - Create. Requires `name` and `plugin_id`.
- `DELETE /api/plugin_settings/{id}` - Delete.
- `GET /api/plugin_settings/{id}/details` - Get details.
- `PATCH /api/plugin_settings/{id}/settings` - Merge `fields` into the saved fields.
- `GET /api/plugin_settings/{id}/data` - Get the plugin's data.
- `POST /api/plugin_settings/{id}/data` - Replace the data with `merge_variables`.
- `GET /api/plugin_settings/{id}/markup/{size}` - Get the markup for one size, as plain text.
- `PUT /api/plugin_settings/{id}/markup/{size}` - Save the markup for one size, sent as `content`.
- `POST /api/plugin_settings/{id}/image` - Upload an icon (form field `image`).
- `GET /api/plugin_settings/{id}/archive` - Download an archive.
- `POST /api/plugin_settings/{id}/archive` - Upload an archive (form field `file`).

`{id}` can be the numeric ID or the UUID. The handlers accept a UUID as proof of access, so treat it as a secret. With authentication enabled, however, `proxy.ts` still redirects requests without a session, so external webhooks can't currently use these URLs.

### Google Calendar
- `GET /api/integrations/google/start` - Start connecting a Google account.
- `GET /api/integrations/google/callback` - Where Google redirects back to.
