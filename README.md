# ha-mqtt-card

<!-- ha-marketplace:exclude-start -->
[![Marketplace](https://img.shields.io/badge/Marketplace-Custom-41BDF5.svg)](https://www.home-assistant.io/integrations/marketplace/)
[![HACS Validation](https://github.com/juju35/ha-mqtt-card/actions/workflows/hacs.yml/badge.svg)](https://github.com/juju35/ha-mqtt-card/actions/workflows/hacs.yml)
[![Validate](https://github.com/juju35/ha-mqtt-card/actions/workflows/validate.yml/badge.svg)](https://github.com/juju35/ha-mqtt-card/actions/workflows/validate.yml)
[![Lint](https://github.com/juju35/ha-mqtt-card/actions/workflows/lint.yml/badge.svg)](https://github.com/juju35/ha-mqtt-card/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/juju35/ha-mqtt-card)](https://github.com/juju35/ha-mqtt-card/releases/latest)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://github.com/juju35/ha-mqtt-card/blob/main/LICENSE)
[![Buy Me a Coffee](https://img.shields.io/badge/Buy%20Me%20a%20Coffee-FFDD00?logo=buymeacoffee&logoColor=black)](https://buymeacoffee.com/julienstep9)
<!-- ha-marketplace:exclude-end -->

<p align="center"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/icon.svg" alt="MQTT Card" width="120"></p>

<p align="center">💛 <b>Free and open source.</b> Support my work with a coffee or a <a href="https://github.com/juju35/ha-mqtt-card">star on GitHub ⭐</a><br>
<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="36"></a></p>

<p align="center">
  <a href="https://mqtt.org"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/mqtt.svg" alt="MQTT" height="48"></a>&nbsp;&nbsp;
  <a href="https://mosquitto.org"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/eclipsemosquitto.svg" alt="Eclipse Mosquitto" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.zigbee2mqtt.io"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/zigbee2mqtt.svg" alt="Zigbee2MQTT" height="48"></a>&nbsp;&nbsp;
  <a href="https://esphome.io"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/esphome.svg" alt="ESPHome" height="48"></a>&nbsp;&nbsp;
  <a href="https://tasmota.github.io"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/tasmota.svg" alt="Tasmota" height="48"></a>&nbsp;&nbsp;
  <a href="https://www.shelly.com"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/shelly.png" alt="Shelly" height="48"></a>&nbsp;&nbsp;
  <a href="https://frigate.video"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/frigate.png" alt="Frigate" height="48"></a>&nbsp;&nbsp;
  <a href="https://octoprint.org"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/octoprint.png" alt="OctoPrint" height="48"></a>&nbsp;&nbsp;
  <a href="https://valetudo.cloud"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/valetudo.png" alt="Valetudo" height="48"></a>&nbsp;&nbsp;
  <a href="https://docs.teslamate.org"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/teslamate.svg" alt="TeslaMate" height="48"></a>&nbsp;&nbsp;
  <a href="https://owntracks.org"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/owntracks.png" alt="OwnTracks" height="48"></a>&nbsp;&nbsp;
  <a href="https://ebusd.eu"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/ebusd.png" alt="ebusd" height="48"></a>&nbsp;&nbsp;
  <a href="https://zwave-js.github.io/zwave-js-ui/"><img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/zwave_js.png" alt="Z-Wave JS UI" height="48"></a>
</p>

An illustrated Lovelace card for your **MQTT broker**: who talks and on which topics, the devices gone quiet, the clients, the messages over 24 h and the traffic.

[![Open your Home Assistant instance and open a repository inside the Marketplace.](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-mqtt-card&category=plugin)

| Card | Type | What it shows |
|---|---|---|
| [MQTT](#screenshots) | `custom:mqtt-card` | The broker's clients, retained and dropped messages, who talks and how much (counted live), the busiest topics of a source, the devices gone quiet, the messages over 24 h and the traffic, under a shelf of devices wired to their broker. |
| [MQTT mini](#mqtt-mini) | `custom:mqtt-mini-card` | The broker on two lines: its messages, its clients and what went quiet, with a zoom to the full card. |

| Who talks | A source's topics |
|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-ok.png" alt="Who talks" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-topics.png" alt="A source's topics" width="400"> |

## Features

- **Who talks**: the five busiest sources joined to the broker, each line as thick as its share of the messages, counted live over the last minute (administrators only, see [How it works](#how-it-works))
- **The busiest topics**: a tap on a source lists its topics by messages per second, to find the plug that reports ten times a second
- **Gone quiet**: the MQTT devices offline (*Lost*) and those that have not said anything for a day (*Quiet*), with since when
- **The broker's figures**: connected clients, retained and dropped messages, version and uptime, from its `$SYS` topics
- **Messages over 24 h** and the **traffic** in and out, in sections to unfold
- **For everyone**: without the administrator's rights, the card shows the broker's sensors and the 24 h curve in place of the live view
- **Illustrated header**: a gateway, an ESP board, a plug and a thermostat wired to the broker, **envelopes running along the cables** while messages come; the cables grey and the broker's light red when it is offline; night with a dark theme
- **Mini card**: two lines, a zoom button opens the full card in place
- Visual editor for both cards, light and dark themes, 22 languages, no external dependency

## Supported integrations

| | Integration | What the cards show |
|:---:|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/mqtt.svg" alt="MQTT" width="16"> | [MQTT](https://www.home-assistant.io/integrations/mqtt/) (built in) | The live messages, the MQTT devices and entities, the `$SYS` sensors |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/eclipsemosquitto.svg" alt="Mosquitto" width="16"> | [Mosquitto](https://mosquitto.org), as the Home Assistant app or anywhere else | Every figure of its `$SYS` topics |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/zigbee2mqtt.svg" alt="Zigbee2MQTT" width="16"> | [Zigbee2MQTT](https://www.zigbee2mqtt.io) | Named and drawn with its icon; its `last_seen` sensors tell the quiet devices apart |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/esphome.svg" alt="ESPHome" width="16"> | [ESPHome](https://esphome.io) over MQTT | Named and drawn with its icon |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/tasmota.svg" alt="Tasmota" width="16"> | [Tasmota](https://tasmota.github.io) | Its `tele`, `stat` and `cmnd` topics as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/shelly.png" alt="Shelly" width="16"> | [Shelly](https://www.home-assistant.io/integrations/shelly/) | Its topics as one source, over MQTT |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/frigate.png" alt="Frigate" width="16"> | [Frigate](https://github.com/blakeblackshear/frigate-hass-integration) | Its events and statistics as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/octoprint.png" alt="OctoPrint" width="16"> | [OctoPrint](https://www.home-assistant.io/integrations/octoprint/) | Its topics as one source, with its MQTT plugin |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/valetudo.png" alt="Valetudo" width="16"> | [Valetudo](https://valetudo.cloud) | The robot vacuum's topics as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/teslamate.svg" alt="TeslaMate" width="16"> | [TeslaMate](https://docs.teslamate.org) | The car's topics as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/owntracks.png" alt="OwnTracks" width="16"> | [OwnTracks](https://www.home-assistant.io/integrations/owntracks/) | The phones' positions as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/ebusd.png" alt="ebusd" width="16"> | [ebusd](https://www.home-assistant.io/integrations/ebusd/) | The heating's topics as one source |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/images/zwave_js.png" alt="Z-Wave JS UI" width="16"> | [Z-Wave JS UI](https://zwave-js.github.io/zwave-js-ui/) | Its topics as one source, over MQTT |

rtl_433 and Theengs are recognised too; anything else goes by the first level of its topics, or by the name you give it (`sources`). Another broker than Mosquitto works for the live view and the devices; its figures need sensors of your own.

## Prerequisites

- Home Assistant 2024.8 or later, with the [MQTT integration](https://www.home-assistant.io/integrations/mqtt/) set up
- Optional: the broker's `$SYS` topics [as sensors](#the-brokers-sensors), for the 24 h curve and for the users who are not administrators

<!-- ha-marketplace:exclude-start -->
## Installation

### Via the Marketplace (recommended)

Click the button below to add the repository directly:

[![Add to the Marketplace](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=juju35&repository=ha-mqtt-card&category=plugin)

Then click **Install** and restart Home Assistant.

Or manually:

1. Open **Settings → Marketplace → Add from link** (top right; this needs a GitHub account connected)
2. Add `https://github.com/juju35/ha-mqtt-card` — Type: **Dashboard**
3. Open **MQTT Card** and click **Install**
4. Clear your browser cache and refresh

The Marketplace registers the dashboard resource for you: `/local/community/ha-mqtt-card/ha-mqtt-card.js`.

### Manual

1. Download `ha-mqtt-card.js` and the `ha-mqtt-card.i18n.*.js` translation files from the [latest release](https://github.com/juju35/ha-mqtt-card/releases/latest)
2. Copy them all to `/config/www/` (without the translation files, the cards show in English)
3. Go to **Settings → Dashboards → Resources** → Add resource:
   - URL: `/local/ha-mqtt-card.js`
   - Type: **JavaScript Module**
4. Clear your browser cache and refresh
<!-- ha-marketplace:exclude-end -->

## Configuration

### Card types

| Card | Type |
|---|---|
| MQTT Card | `custom:mqtt-card` |
| MQTT Mini Card | `custom:mqtt-mini-card` |

### Visual editor

Edit a dashboard, click **Add card** and search for **MQTT Card** or **MQTT Mini Card**. Everything is found by itself; choose other sensors for the messages and the clients if you wish, the hours before a device is *Quiet*, the live view, the title, the illustration and the language. The preview updates live, and options left at their default are kept out of the generated YAML. The options marked *YAML only* below are set in YAML.

### Minimal

```yaml
type: custom:mqtt-card
```

```yaml
type: custom:mqtt-mini-card
```

### Full options

```yaml
type: custom:mqtt-card
title: MQTT
live: true
topic: "#"
quiet_after: 12
sources:
  - prefix: home/boiler
    name: Boiler
    icon: mdi:water-boiler
exclude:
  - Christmas lights
  - Holiday plug
messages: sensor.mosquitto_load_messages_received_1min
clients: sensor.mosquitto_clients_connected
clients_total: sensor.mosquitto_clients_total
retained: sensor.mosquitto_retained_messages
dropped: sensor.mosquitto_messages_dropped
bytes_in: sensor.mosquitto_load_bytes_received_1min
bytes_out: sensor.mosquitto_load_bytes_sent_1min
uptime: sensor.mosquitto_uptime
version: sensor.mosquitto_version
show_title: true
show_subtitle: true
navigation_path: /lovelace/network
illustration: true
illustration_theme: auto
animations: true
language: en
```

```yaml
type: custom:mqtt-mini-card
zoom: true
quiet_after: 12
```

### Options reference

| Option | Card | Type | Default | Description |
|---|---|---|---|---|
| `live` | both | boolean | `true` | The live view, for administrators |
| `topic` | both | string | `#` | YAML only. The topics listened to by the live view; narrow it (`zigbee2mqtt/#`) on a very busy broker |
| `sources` | both | list | — | YAML only. Sources of your own, `prefix` (first levels of the topics), `name` and `icon`; the longest prefix wins |
| `quiet_after` | both | number | `24` | Hours without news after which a device is *Quiet*; `0`: only the devices offline |
| `exclude` | both | list | — | YAML only. Devices (names or ids) never listed as gone quiet |
| `messages` | both | string | found by name | Sensor of the messages received (per minute, or per second if its unit says so); draws the 24 h curve |
| `clients` | both | string | found by name | Sensor of the connected clients |
| `clients_total`, `retained`, `dropped`, `bytes_in`, `bytes_out`, `uptime`, `version` | both | string | found by name | YAML only. The broker's other sensors |
| `title` | both | string | `MQTT` | Card title |
| `show_title` | both | boolean | `true` | Show the title |
| `show_subtitle` | both | boolean | `true` | The broker's version and uptime under the title |
| `navigation_path` | both | string | — | A tap on the header opens this dashboard path |
| `illustration` | both | boolean | `true` | The illustrated header (`false`: the classic header) |
| `illustration_theme` | both | string | `auto` | `auto` (follows the Home Assistant theme), `day` or `night` |
| `animations` | both | boolean | `true` | The envelopes running along the cables. `false` stops everything that moves in this card, its transitions too |
| `zoom` | mini | boolean | `true` | The zoom button |
| `language` | both | string | Home Assistant's | One of the [languages](#translations) |

"Both": the mini card uses the option in its opened view, and its visual editor offers it too, unless it is YAML only.

### The broker's sensors

Mosquitto publishes its figures on `$SYS` topics. As sensors, they are found by the card through their names:

```yaml
mqtt:
  sensor:
    - name: Mosquitto clients connected
      unique_id: mosquitto_clients_connected
      state_topic: $SYS/broker/clients/connected
      state_class: measurement
    - name: Mosquitto clients total
      unique_id: mosquitto_clients_total
      state_topic: $SYS/broker/clients/total
      state_class: measurement
    - name: Mosquitto retained messages
      unique_id: mosquitto_retained_messages
      state_topic: $SYS/broker/retained messages/count
      state_class: measurement
    - name: Mosquitto messages dropped
      unique_id: mosquitto_messages_dropped
      state_topic: $SYS/broker/publish/messages/dropped
      state_class: total_increasing
    - name: Mosquitto load messages received 1min
      unique_id: mosquitto_load_messages_received_1min
      state_topic: $SYS/broker/load/messages/received/1min
      state_class: measurement
    - name: Mosquitto load bytes received 1min
      unique_id: mosquitto_load_bytes_received_1min
      state_topic: $SYS/broker/load/bytes/received/1min
      state_class: measurement
    - name: Mosquitto load bytes sent 1min
      unique_id: mosquitto_load_bytes_sent_1min
      state_topic: $SYS/broker/load/bytes/sent/1min
      state_class: measurement
    - name: Mosquitto version
      unique_id: mosquitto_version
      state_topic: $SYS/broker/version
```

The uptime is read live from `$SYS/broker/uptime`; for the users who are not administrators, give a sensor of your own with `uptime`.

## Screenshots

| Who talks | A source's topics | Gone quiet |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-ok.png" alt="Who talks" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-topics.png" alt="A source's topics" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-quiet.png" alt="Gone quiet" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-ok-dark.png" alt="Who talks, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-topics-dark.png" alt="A source's topics, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-quiet-dark.png" alt="Gone quiet, dark" width="400"> |

| Without the administrator's rights | Offline | Narrow |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-user.png" alt="Without the administrator's rights" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-offline.png" alt="Offline" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-narrow.png" alt="Narrow" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-user-dark.png" alt="Without the administrator's rights, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-offline-dark.png" alt="Offline, dark" width="400"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-narrow-dark.png" alt="Narrow, dark" width="400"> |

### Animations

**Messages**: envelopes run along the cables to the broker (still with `animations: false`, or when the system asks for reduced motion; offline, none).

| Messages |
|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-messages.gif" alt="Messages" width="400"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-messages-dark.gif" alt="Messages, dark" width="400"> |

### MQTT mini

| Connected | Gone quiet | Zoomed in |
|---|---|---|
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-ok.png" alt="Connected" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-quiet.png" alt="Gone quiet" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-zoom.png" alt="Zoomed in" width="320"> |
| <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-ok-dark.png" alt="Connected, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-quiet-dark.png" alt="Gone quiet, dark" width="320"> | <img src="https://raw.githubusercontent.com/juju35/ha-mqtt-card/main/screenshots/mqtt-mini-zoom-dark.png" alt="Zoomed in, dark" width="320"> |

## How it works

- **The live view** listens to the broker through Home Assistant (`mqtt/subscribe`), which only lets administrators do so. It starts when the card comes on screen and stops half a minute after it leaves it or the browser tab is hidden, and at once when the mini card is folded: every message of the broker goes through the browser meanwhile. Nothing is stored: the count then starts again
- **The count**: messages of the last 60 seconds, by topic. Retained messages, sent by the broker at the subscription, are not counted
- **The figures**: live from the `$SYS` topics for an administrator (when the broker lets Home Assistant's user read them), else from the sensors
- **Lost**: every entity of the device is unavailable (needs an availability topic, which Zigbee2MQTT, ESPHome and Tasmota have)
- **Quiet**: the device's *last seen* sensor, or without one its newest measurement, is older than `quiet_after`. A device without either, a door contact for instance, is never called quiet: saying nothing is what it does
- **Messages over 24 h**: the history of the `messages` sensor, averaged by half hours and read again every 10 minutes

## Development

```bash
npm install
npm run build        # stamps the version of package.json into dist/ha-mqtt-card.js
npm run check        # builds and checks the bundle (run in CI)
npm test             # unit tests
npm run screenshots  # renders the cards with a mock broker into screenshots/ (and the GIFs, needs ffmpeg)
```

The source is split into ES modules under `src/shared/` (entry `src/shared/index.js`) and the card in `src/mqtt-card.js`; `npm run build` assembles them (`scripts/bundle.mjs`) into the single file the Marketplace serves.

`dist/` is not committed: `npm run build` creates it locally, CI builds it on every push, and the release workflow attaches the built files to the release, which is where the Marketplace installs them from. The screenshots are rendered by the **Screenshots** workflow on each pull request and committed to its branch by the screenshots bot.

### Releasing

1. Bump `version` in `package.json` and run `npm install` so that `package-lock.json` follows
2. Add a `## <version> - <date>` section at the top of [CHANGELOG.md](https://github.com/juju35/ha-mqtt-card/blob/main/CHANGELOG.md)
3. Merge to `main`, then run the **Release** workflow by hand (`gh workflow run release.yml`): it builds the card, creates the tag and the GitHub release with the changelog sections as notes, and attaches `ha-mqtt-card.js` and its translation files

## Translations

The card's texts follow the language of Home Assistant. Currently supported:

| Language | Code |
|---|---|
| Français | `fr` |
| English | `en` |
| Deutsch | `de` |
| Español | `es` |
| Српски | `sr` |
| Srpski (latinica) | `sr-Latn` |
| Italiano | `it` |
| Nederlands | `nl` |
| Português (Portugal) | `pt` |
| Polski | `pl` |
| Română | `ro` |
| Dansk | `da` |
| Svenska | `sv` |
| Български | `bg` |
| Русский | `ru` |
| Українська | `uk` |
| Magyar | `hu` |
| Slovenčina | `sk` |
| Čeština | `cs` |
| Slovenščina | `sl` |
| Latviešu | `lv` |
| Ελληνικά | `el` |

Contributions for additional languages are welcome!

## Credits

MQTT is a trademark of OASIS Open; Eclipse Mosquitto is a trademark of the Eclipse Foundation. The other names and logos belong to their owners and are used only to identify what the cards recognise. This project is not affiliated with or endorsed by any of them.

## License

[MIT](https://github.com/juju35/ha-mqtt-card/blob/main/LICENSE)

## Support

If you find this project useful, you can support its development:

<a href="https://buymeacoffee.com/julienstep9"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me a Coffee" height="50"></a>
