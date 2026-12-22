// Renders the MQTT cards with a mock broker and saves the README screenshots.
// Usage: npm install && npm run build && node scripts/screenshots/mqtt.mjs
// Renders mqtt-quiet, mqtt-ok, mqtt-topics, mqtt-user, mqtt-offline, mqtt-narrow, mqtt-mini-ok, mqtt-mini-quiet and
// mqtt-mini-zoom, each with its -dark twin (the envelopes' GIFs: animations.mjs).
import { pair, shoot } from "./harness.mjs";
import { pageScript, setup } from "./mock.mjs";

// Stills: animations: false stops the envelopes, so a capture only changes when the card does.
const still = (file, s) => pair(file, { ...s, config: { animations: false, ...s.config } });
await shoot({
  prefix: "mqtt",
  tag: "mqtt-card",
  shots: [
    ...still("quiet", { scene: "quiet" }),
    ...still("ok", { scene: "ok" }),
    ...still("topics", { scene: "ok", open: '[data-src="zigbee2mqtt"]' }),
    ...still("user", { scene: "quiet", user: true }),
    ...still("offline", { scene: "offline", user: true }),
    ...still("narrow", { scene: "ok", width: 300 }),
  ],
  setup,
  ws: pageScript(),
});
await shoot({
  prefix: "mqtt-mini",
  tag: "mqtt-mini-card",
  shots: [...still("ok", { scene: "ok" }), ...still("quiet", { scene: "quiet" }), ...still("zoom", { scene: "ok", open: ".zoom" })],
  setup,
  ws: pageScript(),
});
