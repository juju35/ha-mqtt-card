// ── MQTT ─────────────────────────────────────────────────────────────────────
// The broker's figures (its $SYS topics, read live or from sensors), who talks and on which topics (a live count over the
// last minute), and the MQTT devices gone quiet.
import { rcMemo } from "./helpers.js";

// The live count: messages over the last MQ_WINDOW ms, in buckets of MQ_STEP ms.
export const MQ_WINDOW = 60e3;
export const MQ_STEP = 2e3;
// Topics counted at most: a broker with one topic per message never fills the memory.
const MQ_MAX_TOPICS = 5000;

// Well-known first levels of a topic: the name shown and its icon. An own name starts in the config (`sources`).
const MQ_KNOWN = {
  zigbee2mqtt: ["zigbee2mqtt", "mdi:zigbee"],
  esphome: ["ESPHome", "mdi:chip"],
  tasmota: ["Tasmota", "mdi:power-socket-eu"],
  tele: ["Tasmota", "mdi:power-socket-eu"],
  stat: ["Tasmota", "mdi:power-socket-eu"],
  cmnd: ["Tasmota", "mdi:power-socket-eu"],
  shellies: ["Shelly", "mdi:toggle-switch-outline"],
  homeassistant: ["Discovery", "mdi:home-search-outline"],
  zwave: ["Z-Wave JS UI", "mdi:z-wave"],
  frigate: ["Frigate", "mdi:cctv"],
  octoPrint: ["OctoPrint", "mdi:printer-3d"],
  valetudo: ["Valetudo", "mdi:robot-vacuum"],
  teslamate: ["TeslaMate", "mdi:car-electric"],
  owntracks: ["OwnTracks", "mdi:crosshairs-gps"],
  rtl_433: ["rtl_433", "mdi:radio-tower"],
  theengs: ["Theengs", "mdi:bluetooth"],
  ebusd: ["ebusd", "mdi:radiator"],
  solar: ["Solar", "mdi:solar-power"],
  printer: ["3D printer", "mdi:printer-3d"],
  heating: ["Heating", "mdi:radiator"],
};

// The source of a topic: `{ key, name, icon, rest }`. The config's own sources first (the longest prefix wins), then the
// well-known first levels, else the first level itself.
export const mqSource = (topic, own = []) => {
  const mine = [own ?? []].flat()
    .filter((s) => s?.prefix && (topic === s.prefix || topic.startsWith(`${String(s.prefix).replace(/\/$/, "")}/`)))
    .sort((a, b) => b.prefix.length - a.prefix.length)[0];
  if (mine) {
    const p = String(mine.prefix).replace(/\/$/, "");
    return { key: p, name: mine.name || p, icon: mine.icon || "mdi:access-point-network", rest: topic.slice(p.length + 1) || topic };
  }
  // A leading slash gives an empty first level: the next one names the source.
  const clean = topic.replace(/^\/+/, "");
  const first = clean.split("/")[0] || topic;
  const known = Object.hasOwn(MQ_KNOWN, first) ? MQ_KNOWN[first] : null;
  const key = known ? known[0] : first;
  // Tasmota's three first levels are one source: its topics keep them.
  const whole = ["tele", "stat", "cmnd"].includes(first);
  return { key, name: known?.[0] || first, icon: known?.[1] || "mdi:access-point-network", rest: whole ? topic : clean.slice(first.length + 1) || topic };
};

// Counts live messages per topic over the last minute. A retained message is the broker's memory, sent once at the
// subscription: not something said now, so not counted.
export class MqMeter {
  constructor(now) {
    this.start = now;
    this.buckets = new Map();
    this.topics = new Set();
    this.sources = new Map();
  }

  add(topic, now) {
    const k = Math.floor(now / MQ_STEP);
    let b = this.buckets.get(k);
    if (!b) {
      b = new Map();
      this.buckets.set(k, b);
      for (const old of this.buckets.keys()) if (old * MQ_STEP < now - MQ_WINDOW) this.buckets.delete(old);
      // Full: the topics of the last minute only, looked for once per bucket and not at each message.
      if (this.topics.size >= MQ_MAX_TOPICS) this.topics = new Set([...this.buckets.values()].flatMap((m) => [...m.keys()]));
    }
    let name = topic;
    if (!this.topics.has(topic)) {
      // Too many of them: counted for its source, without its own line.
      if (this.topics.size >= MQ_MAX_TOPICS) name = `${topic.replace(/^\/+/, "").split("/", 1)[0]}/…`;
      else this.topics.add(topic);
    }
    b.set(name, (b.get(name) || 0) + 1);
  }

  // Messages per second, in all and by source (the busiest first), each with its topics.
  read(now, own) {
    const secs = Math.max(1, Math.min(MQ_WINDOW, now - this.start) / 1000);
    const counts = new Map();
    for (const [k, b] of this.buckets) {
      if (k * MQ_STEP < now - MQ_WINDOW) continue;
      for (const [topic, n] of b) counts.set(topic, (counts.get(topic) || 0) + n);
    }
    // The source of a topic does not change: worked out once, for as long as the topic is heard.
    const sourceOf = this.own === own ? this.sources : new Map();
    this.own = own;
    this.sources = new Map();
    const by = new Map();
    let total = 0;
    for (const [topic, n] of counts) {
      total += n;
      const s = sourceOf.get(topic) ?? mqSource(topic, own);
      this.sources.set(topic, s);
      let e = by.get(s.key);
      if (!e) {
        e = { key: s.key, name: s.name, icon: s.icon, n: 0, topics: new Map() };
        by.set(s.key, e);
      }
      e.n += n;
      e.topics.set(s.rest, (e.topics.get(s.rest) || 0) + n);
    }
    const rank = (a, b) => b.rate - a.rate || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0);
    const sources = [...by.values()]
      .map((e) => ({ key: e.key, name: e.name, icon: e.icon, rate: e.n / secs, topics: [...e.topics].map(([name, n]) => ({ name, rate: n / secs })).sort(rank) }))
      .sort(rank);
    return { total: total / secs, sources };
  }
}

// ── The broker's figures ─────────────────────────────────────────────────────
// Each figure: its $SYS topic (Mosquitto's), and how a sensor exposing it is recognised by its entity id.
export const MQ_FIGURES = {
  clients: { topic: "$SYS/broker/clients/connected", id: /clients?_(connected|active)|(connected|active)_clients?/ },
  clients_total: { topic: "$SYS/broker/clients/total", id: /clients?_total|total_clients?/ },
  retained: { topic: "$SYS/broker/retained messages/count", id: /retained/ },
  dropped: { topic: "$SYS/broker/publish/messages/dropped", id: /dropped/ },
  messages: { topic: "$SYS/broker/load/messages/received/1min", id: /(load_)?messages?_received(_1_?min)?$|messages?_per_(second|minute)/ },
  bytes_in: { topic: "$SYS/broker/load/bytes/received/1min", id: /load_bytes?_received(_1_?min)?$/ },
  bytes_out: { topic: "$SYS/broker/load/bytes/sent/1min", id: /load_bytes?_sent(_1_?min)?$/ },
  uptime: { topic: "$SYS/broker/uptime", id: /uptime/ },
  version: { topic: "$SYS/broker/version", id: /version/ },
};
export const MQ_SYS = Object.fromEntries(Object.entries(MQ_FIGURES).map(([k, f]) => [f.topic, k]));

const MQ_BROKER = /mosquitto|broker|emqx|hivemq|mqtt_(server|stats)/;

// The figures' sensors: the config's, else the sensors named after the broker.
export const mqSensors = (hass, config) => {
  const ids = Object.keys(hass.states).filter((id) => id.startsWith("sensor.") && MQ_BROKER.test(id));
  return Object.fromEntries(Object.entries(MQ_FIGURES).map(([k, f]) => [k, config[k] || ids.find((id) => f.id.test(id)) || null]));
};

// "12345 seconds", "12345" → seconds; an ISO start time → seconds since then.
export const mqSeconds = (v, now) => {
  const s = String(v ?? "").trim();
  if (/^\d+(\.\d+)?(\s*(s|sec|seconds))?$/i.test(s)) return parseFloat(s);
  const t = /^\d{4}-\d\d-\d\dT/.test(s) ? Date.parse(s) : Number.NaN;
  return Number.isNaN(t) ? null : Math.max(0, (now - t) / 1000);
};

// "mosquitto version 2.0.18" → "Mosquitto 2.0.18".
export const mqVersion = (v) => {
  const s = String(v ?? "").trim();
  const m = s.match(/^([a-z]+)\s+(?:version\s+)?v?(\d[\w.-]*)/i);
  if (m) return `${m[1][0].toUpperCase()}${m[1].slice(1)} ${m[2]}`;
  return /^v?\d/.test(s) ? `Mosquitto ${s.replace(/^v/, "")}` : s;
};

// A rate sensor in messages per second: Mosquitto's load topics count per minute, a sensor may say otherwise in its unit.
export const mqPerSecond = (n, unit) => (n == null ? null : /\/\s*s|per_?second|^hz$/i.test(unit || "") ? n : n / 60);

// ── The devices gone quiet ───────────────────────────────────────────────────
const MQ_GONE = new Set(["unavailable", "unknown"]);

// The MQTT devices and their entities, from the registries (looked for again only when these change).
export const mqDevices = (hass, store) =>
  rcMemo(store, "devices", [hass.entities, hass.devices], () => {
    const by = new Map();
    let entities = 0;
    for (const e of Object.values(hass.entities || {})) {
      if (e.platform !== "mqtt") continue;
      entities += 1;
      const d = e.device_id && hass.devices?.[e.device_id];
      if (!d || e.hidden) continue;
      if (!by.has(d.id ?? e.device_id)) by.set(d.id ?? e.device_id, { id: d.id ?? e.device_id, name: d.name_by_user || d.name || e.entity_id, ids: [] });
      by.get(d.id ?? e.device_id).ids.push(e.entity_id);
    }
    return { entities, list: [...by.values()] };
  });

// Lost: every entity of the device is unavailable. Quiet: its "last seen" sensor, or without one its newest measurement,
// is older than `after` ms (a door contact that says nothing for a week is not quiet, it is closed).
export const mqQuiet = (hass, devices, { now, after, exclude = [] }) => {
  const skip = new Set([exclude ?? []].flat().map((x) => String(x).toLowerCase()));
  const out = [];
  let lost = 0;
  let known = 0;
  for (const d of devices) {
    if (skip.has(d.name.toLowerCase()) || skip.has(d.id)) continue;
    // Buttons and events read "unknown" until used: they say nothing about the device.
    const sts = d.ids.map((id) => hass.states[id]).filter((s) => s && !/^(button|event|scene|update)\./.test(s.entity_id));
    if (!sts.length) continue;
    known += 1;
    const newest = (list, key) => Math.max(...list.map((s) => Date.parse(s[key]) || 0));
    if (sts.every((s) => s.state === "unavailable")) {
      lost += 1;
      out.push({ ...d, kind: "lost", since: newest(sts, "last_changed"), entity: sts[0].entity_id });
      continue;
    }
    if (!after) continue;
    const seen = sts.find((s) => /_last_seen$/.test(s.entity_id) && !MQ_GONE.has(s.state));
    const measures = sts.filter((s) => s.attributes?.state_class && !MQ_GONE.has(s.state));
    const at = seen ? Date.parse(seen.state) : measures.length ? newest(measures, "last_updated") : Number.NaN;
    if (at && now - at > after) out.push({ ...d, kind: "quiet", since: at, entity: (seen || measures[0]).entity_id });
  }
  return { list: out.sort((a, b) => (a.kind === b.kind ? b.since - a.since : a.kind === "lost" ? -1 : 1)), lost, known };
};
