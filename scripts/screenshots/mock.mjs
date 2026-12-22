// The mock broker of the screenshots and animations: MQTT devices, the broker's $SYS figures as sensors, their history,
// and for an administrator the live messages (mqtt/subscribe). The clock is fixed, so that a capture only changes when
// the card does.
const NOW = Date.UTC(2026, 11, 20, 14, 30);
const HOUR = 36e5;
const at = (hours) => new Date(NOW - hours * HOUR).toISOString();
const st = (entity_id, state, attributes = {}, hours = 0.01) => ({ entity_id, state, attributes, last_changed: at(hours), last_updated: at(hours) });

const DEVICES = ["Kitchen plug", "Washer plug", "Living room sensor", "Hallway motion", "Boiler", "3D printer", "Garden valve", "Cellar board"];

// Messages per second by topic: those of the live view.
const TOPICS = {
  "zigbee2mqtt/kitchen-plug": 9.4, "zigbee2mqtt/washer-plug": 6.8, "zigbee2mqtt/bridge/logging": 3.6, "zigbee2mqtt/living-room": 2.1, "zigbee2mqtt/hallway-motion": 1.3,
  "esphome/meter/power": 5.2, "esphome/meter/voltage": 2.4, "printer/report": 4.1, "heating/boiler/status": 2.3, "solar/inverter/power": 0.8, "frigate/stats": 0.5,
};
const SYS = {
  "$SYS/broker/version": "mosquitto version 2.0.22", "$SYS/broker/uptime": "1987200 seconds", "$SYS/broker/clients/connected": "34", "$SYS/broker/clients/total": "36",
  "$SYS/broker/retained messages/count": "1284", "$SYS/broker/publish/messages/dropped": "0", "$SYS/broker/load/bytes/received/1min": "1440000", "$SYS/broker/load/bytes/sent/1min": "4260000",
};

// `scene`: quiet (a silent device and one offline), ok (every device answers), offline (the broker is down).
// `user: true`: a user without the administrator's rights (no live view, the sensors alone).
export const setup = (s) => {
  const down = s.scene === "offline";
  const devices = {};
  const entities = {};
  const states = {};
  const add = (id, state, attributes, hours, device_id) => {
    states[id] = st(id, down ? "unavailable" : state, attributes, hours);
    entities[id] = { entity_id: id, platform: "mqtt", ...(device_id ? { device_id } : {}) };
  };
  DEVICES.forEach((name, i) => {
    const id = `d${i}`;
    const slug = name.toLowerCase().replace(/ /g, "_");
    devices[id] = { id, name };
    const lost = s.scene === "quiet" && name === "Cellar board";
    const silent = s.scene === "quiet" && name === "Garden valve";
    add(`sensor.${slug}_signal`, lost ? "unavailable" : "82", { state_class: "measurement" }, lost ? 17 : silent ? 30 : 0.1, id);
    add(`switch.${slug}`, lost ? "unavailable" : "on", {}, lost ? 17 : 40, id);
  });
  const sys = (key, state, unit) => add(`sensor.mosquitto_${key}`, state, { ...(unit ? { unit_of_measurement: unit } : {}), state_class: "measurement" }, 0.01);
  sys("clients_connected", "34");
  sys("clients_total", "36");
  sys("retained_messages", "1284");
  sys("messages_dropped", "0");
  sys("load_messages_received_1min", "2310");
  sys("load_bytes_received_1min", "1440000");
  sys("load_bytes_sent_1min", "4260000");
  sys("uptime", "1987200", "s");
  sys("version", "mosquitto version 2.0.22");
  return {
    hass: {
      language: "en", locale: { language: "en", time_format: "24" }, config: { time_zone: "UTC" }, user: { is_admin: !s.user }, areas: {}, devices, entities, states,
    },
    config: { ...s.config },
    open: s.open,
  };
};

// The page's side: the fixed clock (a minute earlier until the live view starts, so that its count covers 60 s), the
// history of the messages sensor, and the broker's messages.
export const pageScript = () => `
{
  const Real = Date;
  let clock = ${NOW} - 60000;
  window.Date = class extends Real {
    constructor(...a) { super(...(a.length ? a : [clock])); }
    static now() { return clock; }
  };
  window.__ws = async (msg) => {
    if (msg.type !== "history/history_during_period") return null;
    const start = Real.parse(msg.start_time);
    const pts = [31,29,28,27,27,26,28,34,42,45,43,41,44,46,43,42,44,49,56,61,58,52,44,38];
    return { [msg.entity_ids[0]]: pts.map((v, i) => ({ s: String(v * 60), lu: (start + (i + 0.2) * 36e5) / 1000 })) };
  };
  window.__conn = {
    subscribeMessage: async (cb, msg) => {
      clock = ${NOW};
      if (msg.topic.startsWith("$SYS")) for (const [topic, payload] of Object.entries(${JSON.stringify(SYS)})) cb({ topic, payload, retain: true });
      else for (const [topic, n] of Object.entries(${JSON.stringify(TOPICS)})) for (let i = 0; i < Math.round(n * 60); i++) cb({ topic, payload: "", retain: false });
      return () => {};
    },
  };
}`;
