import assert from "node:assert/strict";
import { test } from "node:test";
import { HOUR, makeHass, st } from "./hass.mjs";
import { load } from "./load.mjs";

const NOW = Date.UTC(2026, 11, 20, 14, 30);
const mq = load({ now: NOW });
const { cards } = mq;
const json = (v) => JSON.parse(JSON.stringify(v));
const settle = async () => {
  for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 0));
};

// A card on screen (the sandbox has no IntersectionObserver: seen as soon as it is attached), its requests answered.
const make = async (tag, config = {}, hass = makeHass({ now: NOW })) => {
  const card = new cards[tag]();
  card.setConfig({ type: `custom:${tag}`, ...config });
  card.hass = hass;
  card.connectedCallback();
  await settle();
  return card;
};
const html = (card) => card.shadowRoot.innerHTML.replace(/<style>[\s\S]*?<\/style>/, "");
const say = (hass, topic, n = 1, extra = {}) => {
  const sub = hass.subs.find((s) => !s.off && (topic.startsWith("$SYS") ? s.msg.topic.startsWith("$SYS") : s.msg.topic === "#"));
  for (let i = 0; i < n; i++) sub.cb({ topic, payload: "", retain: false, ...extra });
};
// Two seconds later: the messages are counted again.
const redraw = (card, hass) => {
  card._flowNow = null;
  card.hass = { ...hass };
};

test("both cards are registered, with their editors and a picker entry", () => {
  for (const tag of ["mqtt-card", "mqtt-mini-card"]) {
    assert.ok(mq.customElements.get(tag), tag);
    assert.ok(mq.customElements.get(`${tag}-editor`), `${tag}-editor`);
  }
  assert.deepEqual(json(mq.window.customCards.map((c) => [c.type, c.preview])), [["mqtt-card", true], ["mqtt-mini-card", true]]);
});

test("the source of a topic: known first levels, Tasmota's three as one, the config's own, prototype names", () => {
  assert.deepEqual(json(mq.mqSource("zigbee2mqtt/kitchen/plug")), { key: "zigbee2mqtt", name: "zigbee2mqtt", icon: "mdi:zigbee", rest: "kitchen/plug" });
  assert.equal(mq.mqSource("tele/plug/SENSOR").key, mq.mqSource("stat/plug/POWER").key);
  assert.equal(mq.mqSource("tele/plug/SENSOR").rest, "tele/plug/SENSOR");
  assert.equal(mq.mqSource("/garden/soil").name, "garden");
  assert.equal(mq.mqSource("constructor/x").name, "constructor");
  assert.equal(mq.mqSource("alone").rest, "alone");
  const own = [{ prefix: "home", name: "House" }, { prefix: "home/boiler/", name: "Boiler", icon: "mdi:fire" }];
  assert.deepEqual(json(mq.mqSource("home/boiler/temp", own)), { key: "home/boiler", name: "Boiler", icon: "mdi:fire", rest: "temp" });
  assert.equal(mq.mqSource("home/door", own).name, "House");
  assert.equal(mq.mqSource("homeassistant/x", own).name, "Discovery", "a prefix is a whole level");
});

test("the meter: messages per second over what was listened to, a minute at most, by source and topic", () => {
  const m = new mq.MqMeter(0);
  for (let t = 0; t < 10e3; t += 500) m.add("zigbee2mqtt/plug", t);
  m.add("esphome/a", 9e3);
  let r = m.read(10e3);
  assert.equal(r.total, 2.1);
  assert.deepEqual(json(r.sources.map((s) => [s.name, s.rate])), [["zigbee2mqtt", 2], ["ESPHome", 0.1]]);
  assert.deepEqual(json(r.sources[0].topics), [{ name: "plug", rate: 2 }]);
  // Two minutes later, nothing of it counts any more, and the old buckets go with the next message.
  r = m.read(130e3);
  assert.equal(r.total, 0);
  m.add("esphome/a", 130e3);
  assert.equal(m.buckets.size, 1);
});

test("the meter keeps a bounded number of topics", () => {
  const m = new mq.MqMeter(0);
  for (let i = 0; i < 6000; i++) m.add(`x/${i}`, 100);
  assert.equal(m.topics.size, 5000);
});

test("the broker's figures: uptime, version, rates per second", () => {
  assert.equal(mq.mqSeconds("12345 seconds", NOW), 12345);
  assert.equal(mq.mqSeconds("60", NOW), 60);
  assert.equal(mq.mqSeconds(new Date(NOW - 5000).toISOString(), NOW), 5);
  assert.equal(mq.mqSeconds("unknown", NOW), null);
  assert.equal(mq.mqVersion("mosquitto version 2.0.22"), "Mosquitto 2.0.22");
  assert.equal(mq.mqVersion("2.0.22"), "Mosquitto 2.0.22");
  assert.equal(mq.mqVersion(null), "");
  assert.equal(mq.mqPerSecond(120, ""), 2);
  assert.equal(mq.mqPerSecond(120, "msg/s"), 120);
  assert.equal(mq.mqPerSecond(null, ""), null);
});

test("the figures' sensors: found by the broker's name, the config first, nothing from another device", () => {
  const h = makeHass({ now: NOW });
  h.states["sensor.router_uptime"] = st("sensor.router_uptime", "5");
  const s = mq.mqSensors(h, { clients: "sensor.mine" });
  assert.equal(s.clients, "sensor.mine");
  assert.equal(s.clients_total, "sensor.mosquitto_clients_total");
  assert.equal(s.messages, "sensor.mosquitto_load_messages_received_1min");
  assert.equal(s.uptime, "sensor.mosquitto_uptime");
  assert.equal(mq.mqSensors(makeHass({ now: NOW, sensors: false }), {}).clients, null);
});

test("gone quiet: lost when every entity is unavailable, quiet on an old measurement or last seen, else fine", () => {
  const h = makeHass({ now: NOW, devices: { Board: ["unavailable", 17], Valve: ["40", 30], Fresh: ["1", 1] } });
  h.devices.door = { id: "door", name: "Door" };
  h.entities["binary_sensor.door"] = { entity_id: "binary_sensor.door", platform: "mqtt", device_id: "door" };
  h.states["binary_sensor.door"] = st("binary_sensor.door", "off", {}, new Date(NOW - 900 * HOUR).toISOString());
  h.devices.seen = { id: "seen", name: "Seen" };
  h.entities["sensor.seen_last_seen"] = { entity_id: "sensor.seen_last_seen", platform: "mqtt", device_id: "seen" };
  h.states["sensor.seen_last_seen"] = st("sensor.seen_last_seen", new Date(NOW - 50 * HOUR).toISOString());
  const { list } = mq.mqDevices(h, {});
  const q = mq.mqQuiet(h, list, { now: NOW, after: 24 * HOUR });
  assert.deepEqual(json(q.list.map((d) => [d.name, d.kind])), [["Board", "lost"], ["Valve", "quiet"], ["Seen", "quiet"]]);
  assert.deepEqual(json(mq.mqQuiet(h, list, { now: NOW, after: 0 }).list.map((d) => d.name)), ["Board"]);
  assert.deepEqual(json(mq.mqQuiet(h, list, { now: NOW, after: 24 * HOUR, exclude: ["valve", "Board"] }).list.map((d) => d.name)), ["Seen"]);
});

test("administrator: the broker is followed live, who talks and the topics of a source", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("mqtt-card", {}, hass);
  assert.deepEqual(json(hass.subs.map((s) => s.msg)), [{ type: "mqtt/subscribe", topic: "#" }, { type: "mqtt/subscribe", topic: "$SYS/broker/#" }]);
  assert.match(html(card), /Listening to the broker/);
  say(hass, "zigbee2mqtt/plug", 6);
  say(hass, "zigbee2mqtt/lamp", 3);
  say(hass, "esphome/meter", 3);
  say(hass, "esphome/meter", 50, { retain: true });
  say(hass, "$SYS/broker/clients/connected", 1, { payload: "12" });
  redraw(card, hass);
  const h = html(card);
  assert.match(h, /zigbee2mqtt<\/span><span class="fv">9\.0 msg\/s/);
  assert.match(h, /ESPHome<\/span><span class="fv">3\.0 msg\/s/, "retained messages are not counted");
  assert.match(h, /<b>12\.0 msg\/s<\/b>/);
  assert.match(h, /Clients<\/span><span class="sv">12 /, "the live figure wins over the sensor");
  assert.doesNotMatch(h, /busiest topics/);
  card._sel = "zigbee2mqtt";
  card._sig = null;
  redraw(card, hass);
  assert.match(html(card), /zigbee2mqtt · busiest topics/);
  assert.match(html(card), /title="plug">plug<\/span><b>6\.0 msg\/s/);
  // A click elsewhere folds it back; leaving the page stops following the broker.
  card._fold();
  assert.doesNotMatch(html(card), /busiest topics/);
  card.disconnectedCallback();
  await settle();
  assert.ok(hass.subs.every((s) => s.off));
});

test("a user without the rights, live: false or a refusal: the sensors, the 24 h curve open, no live view", async () => {
  for (const [config, opts] of [[{}, { admin: false }], [{ live: false }, {}], [{}, { refuse: true }]]) {
    const hass = makeHass({ now: NOW, ...opts });
    const card = await make("mqtt-card", config, hass);
    const h = html(card);
    if (!opts.refuse) assert.equal(hass.subs.length, 0);
    assert.doesNotMatch(h, /Who talks/);
    assert.match(h, /Messages<\/span><span class="sv">38\.5 <small>\/s/);
    assert.match(h, /class="cv"/, "the curve without unfolding it");
    assert.match(h, /max\. 60\.0 msg\/s/);
    assert.match(h, /Mosquitto 2\.0 · up 23 days/);
  }
});

test("under the live view, the curve is folded until its section is opened", async () => {
  const card = await make("mqtt-card");
  assert.match(html(card), /data-fold="day"[^>]*aria-expanded="false"/);
  assert.doesNotMatch(html(card), /class="cv"/);
  card._open.add("day");
  card._sig = null;
  card.hass = card._hass;
  assert.match(html(card), /class="cv"/);
});

test("states: lost, quiet, connected, offline, no MQTT at all, nothing to show", async () => {
  const state = async (opts, config) => html(await make("mqtt-card", config, makeHass({ now: NOW, admin: false, ...opts })));
  assert.match(await state({ devices: { Board: ["unavailable", 17] } }), /lvl-lost.*Lost: 1/s);
  assert.match(await state({ devices: { Valve: ["1", 30] } }), /lvl-quiet.*Quiet: 1.*Silent for 30 hr/s);
  assert.match(await state({}), /lvl-ok.*Connected/s);
  const off = await state({ sensors: false, devices: { Plug: ["unavailable", 1], Board: ["unavailable", 1] } });
  assert.match(off, /lvl-offline/);
  assert.doesNotMatch(off, /Gone quiet|class="mail"/);
  assert.match(await state({ sensors: false }), /administrators/);
  const none = makeHass({ now: NOW, admin: false, sensors: false });
  none.entities = {};
  assert.match(html(await make("mqtt-card", {}, none)), /No MQTT entity found/);
});

test("the broker down is said to administrators too: every device lost, nothing heard", async () => {
  const hass = makeHass({ now: NOW, sensors: false, devices: { Plug: ["unavailable", 1], Board: ["unavailable", 1] } });
  const card = await make("mqtt-card", {}, hass);
  assert.match(html(card), /lvl-offline/);
  say(hass, "esphome/board", 3);
  redraw(card, hass);
  assert.match(html(card), /lvl-lost.*Lost: 2/s, "messages pass: the devices are lost, not the broker");
});

test("a refused subscription and a failed history are asked again a minute later, the curve kept meanwhile", async () => {
  const hass = makeHass({ now: NOW });
  const { callWS } = hass;
  const subscribe = hass.connection.subscribeMessage;
  hass.connection.subscribeMessage = async () => {
    throw new Error("not ready");
  };
  const card = await make("mqtt-card", {}, hass);
  const curve = card._hist;
  assert.ok(curve);
  hass.connection.subscribeMessage = subscribe;
  mq.window.tick();
  await settle();
  assert.equal(hass.subs.length, 0, "not at once");
  card._refusedAt -= 61e3;
  mq.window.tick();
  await settle();
  assert.equal(hass.subs.filter((s) => !s.off).length, 2);
  assert.equal(card._refusedAt, null);

  hass.callWS = async () => {
    throw new Error("recorder down");
  };
  card._histAt -= 601e3;
  mq.window.tick();
  await settle();
  assert.equal(card._hist, curve);
  hass.callWS = callWS;
  card._histAt -= 61e3;
  mq.window.tick();
  await settle();
  assert.notEqual(card._hist, curve);
});

test("an empty `sources:` or `exclude:` key, or a single value, does not break the card", async () => {
  for (const config of [{ sources: null, exclude: null }, { sources: { prefix: "home", name: "House" }, exclude: "Valve" }]) {
    const hass = makeHass({ now: NOW, devices: { Valve: ["1", 30] } });
    const card = await make("mqtt-card", config, hass);
    say(hass, "home/door", 2);
    redraw(card, hass);
    assert.match(html(card), config.sources ? /lvl-ok.*House/s : /lvl-quiet/);
  }
});

test("names from the broker and from Home Assistant are escaped", async () => {
  const hass = makeHass({ now: NOW, devices: { "<img src=x>": ["unavailable", 2] } });
  const card = await make("mqtt-card", {}, hass);
  say(hass, "<b>x</b>/<i>", 2);
  redraw(card, hass);
  assert.doesNotMatch(html(card), /<img src=x>|<b>x<\/b>/);
});

test("mini card: folded it follows nothing live; zoomed it is the full card", async () => {
  const hass = makeHass({ now: NOW, devices: { Valve: ["1", 30] } });
  const card = await make("mqtt-mini-card", {}, hass);
  assert.equal(hass.subs.length, 0);
  assert.match(html(card), /class="lvl-quiet bn"/);
  assert.match(html(card), /38\.5 msg\/s/);
  assert.match(html(card), /Valve/);
  card._zoomed = true;
  card._sig = null;
  card.hass = hass;
  await settle();
  assert.equal(hass.subs.length, 2);
  assert.match(html(card), /Who talks/);
});

test("every language has every text of the card, with the same placeholders", () => {
  const en = mq.MQ_I18N.en;
  const holes = (s) => [...s.matchAll(/\{\w+\}/g)].map((x) => x[0]).sort().join();
  assert.equal(Object.keys(mq.MQ_I18N).length, 22);
  for (const [lang, t] of Object.entries(mq.MQ_I18N)) {
    assert.deepEqual(Object.keys(t).sort(), Object.keys(en).sort(), lang);
    for (const k of Object.keys(en)) assert.equal(holes(t[k]), holes(en[k]), `${lang}.${k}`);
  }
});

test("charter: no filled button, tiles of 10 px, a 90 px banner", () => {
  const css = cards["mqtt-card"].styles;
  assert.match(css, /\.banner \{[^}]*height: 90px/);
  assert.match(css, /\.row \{[^}]*border-radius: 10px/);
  assert.doesNotMatch(css, /\.btn[^{]*\{[^}]*background: var\(--(c|primary-color)\)/);
});

test("the status pill is placed again once the page's font is loaded, and after ha-card has drawn itself", async () => {
  const card = await make("mqtt-card");
  const heard = new Map();
  mq.window.document.fonts = { addEventListener: (type, fn) => heard.set(type, fn), removeEventListener: (type) => heard.delete(type) };
  let fitted = 0;
  card._fitPill = () => fitted++;
  card.connectedCallback();
  heard.get("loadingdone")();
  assert.equal(fitted, 1);
  // Home Assistant's ha-card has no size before its own drawing: measured after it.
  let drawn;
  card.shadowRoot.querySelector = () => ({ updateComplete: new Promise((r) => (drawn = r)) });
  card._fitDrawn();
  assert.equal(fitted, 1);
  drawn();
  await settle();
  assert.equal(fitted, 2);
  card.disconnectedCallback();
  assert.equal(heard.size, 0);
  delete mq.window.document.fonts;
});

test("the home's updates do not count the messages again before two seconds", async () => {
  const hass = makeHass({ now: NOW });
  const card = await make("mqtt-card", {}, hass);
  say(hass, "esphome/board", 5);
  redraw(card, hass);
  const before = html(card);
  say(hass, "esphome/board", 50);
  card.hass = { ...hass };
  assert.equal(html(card), before);
  redraw(card, hass);
  assert.notEqual(html(card), before);
});

test("more topics than kept: every message still counts, for its source", () => {
  const m = new mq.MqMeter(0);
  for (let i = 0; i < 12e3; i++) m.add(`zigbee2mqtt/${i}`, 100);
  const r = m.read(60e3);
  assert.equal(Math.round(r.total * 60), 12e3);
  assert.equal(r.sources.length, 1);
  assert.equal(r.sources[0].topics.length, 5001);
  // The topics of the minute before make room for the ones of now.
  for (let i = 0; i < 100; i++) m.add(`esphome/${i}`, 200e3);
  assert.equal(m.read(201e3).sources[0].topics.length, 100);
});

test("off the screen: the broker is followed for half a minute more, and nothing is drawn", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  const hass = makeHass({ now: NOW });
  const card = new cards["mqtt-card"]();
  card.setConfig({ type: "custom:mqtt-card" });
  card.hass = hass;
  card.connectedCallback();
  for (let i = 0; i < 20; i++) await null;
  const live = () => hass.subs.filter((s) => !s.off).length;
  assert.equal(live(), 2);
  card._seen = false;
  card._follow();
  let drawn = 0;
  const { _draw } = card;
  card._draw = function (m) {
    drawn++;
    _draw.call(this, m);
  };
  card.hass = { ...hass };
  mq.window.tick();
  assert.equal(drawn, 0);
  assert.equal(live(), 2);
  // Back before the half minute: the same subscriptions.
  card._seen = true;
  card._follow();
  t.mock.timers.tick(40e3);
  assert.equal(live(), 2);
  assert.equal(hass.subs.length, 2);
  card._seen = false;
  card._follow();
  t.mock.timers.tick(31e3);
  for (let i = 0; i < 20; i++) await null;
  assert.equal(live(), 0);
  // Removed from the page: at once.
  card._seen = true;
  card._follow();
  for (let i = 0; i < 20; i++) await null;
  assert.equal(live(), 2);
  card.disconnectedCallback();
  for (let i = 0; i < 20; i++) await null;
  assert.equal(live(), 0);
});
