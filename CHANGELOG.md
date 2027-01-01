# Changelog

## 1.0.5 - 2027-01-01

### Fixes
- **`animations: false`** stops everything that moves in the card: its transitions too, and what still moved outside the illustrated header. Its states and its buttons stay.

### Performance
- The JavaScript files of the release are minified: they are about a quarter smaller, so dashboards download and read them faster. Nothing else changes.

## 1.0.4 - 2026-12-27

### Fixes
- With the classic header (`illustration: false`), a page scrolled to its end no longer moves up when the card is drawn again.
- When a value changes, the card is updated in place instead of being written again: hover, focus, scroll and animations are kept.

## 1.0.3 - 2026-12-27

### Performance
- The card is no longer written again when an update changes nothing it shows, such as a sensor's last decimals.

## 1.0.2 - 2026-12-26

### Fixes
- The dashboard no longer jumps back up when the card is drawn again.

## 1.0.1 - 2026-12-22

### Fixes
- The envelopes run to the end of their cable: the header is no longer drawn again with the counts, every two seconds.
- A broker with more than 5,000 topics a minute no longer slows the browser down, and all its messages are counted.

### Performance
- Out of the screen, the card draws nothing, and follows the broker half a minute more: scrolling back starts neither the count nor the retained messages again.
- The busiest topics are worked out about four times faster.

## 1.0.0 - 2026-12-22

### Features
- **MQTT Card** (`custom:mqtt-card`): the broker, illustrated. **Who talks** shows the busiest sources joined to the broker, each line as thick as its share of the messages, counted live over the last minute (administrators only); a tap on a source lists its busiest topics.
- **Gone quiet**: the MQTT devices offline and those that have not said anything for a day (`quiet_after`).
- **The broker's figures** from its `$SYS` topics, live or from sensors: clients, retained and dropped messages, version, uptime, the messages over 24 h and the traffic.
- Without the administrator's rights, the sensors and the 24 h curve in place of the live view.
- **Illustrated header**: devices on a shelf wired to their broker, envelopes running along the cables; night with a dark theme.
- **MQTT Mini Card** (`custom:mqtt-mini-card`): the messages, the clients and what went quiet on two lines, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
