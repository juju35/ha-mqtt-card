# Changelog

## 1.0.0 - 2026-12-22

### Features
- **MQTT Card** (`custom:mqtt-card`): the broker, illustrated. **Who talks** shows the busiest sources joined to the broker, each line as thick as its share of the messages, counted live over the last minute (administrators only); a tap on a source lists its busiest topics.
- **Gone quiet**: the MQTT devices offline and those that have not said anything for a day (`quiet_after`).
- **The broker's figures** from its `$SYS` topics, live or from sensors: clients, retained and dropped messages, version, uptime, the messages over 24 h and the traffic.
- Without the administrator's rights, the sensors and the 24 h curve in place of the live view.
- **Illustrated header**: devices on a shelf wired to their broker, envelopes running along the cables; night with a dark theme.
- **MQTT Mini Card** (`custom:mqtt-mini-card`): the messages, the clients and what went quiet on two lines, with a zoom to the full card.
- Visual editor for both cards, light and dark themes, 22 languages.
