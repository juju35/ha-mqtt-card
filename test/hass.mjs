// A mock Home Assistant with MQTT devices, the broker's $SYS figures as sensors and a connection whose mqtt/subscribe
// subscriptions are kept, for the tests to send messages through.
export const HOUR = 36e5;

export const st = (entity_id, state, attributes = {}, at = "2026-01-01T00:00:00Z") => ({ entity_id, state, attributes, last_changed: at, last_updated: at });

export const makeHass = ({ now = Date.now(), admin = true, sensors = true, refuse = false, devices = {}, ...overrides } = {}) => {
  const iso = (hours) => new Date(now - hours * HOUR).toISOString();
  const hass = {
    language: "en",
    locale: { language: "en", time_format: "24" },
    config: { time_zone: "UTC" },
    themes: { darkMode: false },
    user: { is_admin: admin },
    areas: {},
    devices: {},
    entities: {},
    states: {},
    calls: [],
    ws: [],
    subs: [],
    callService(domain, service, data) {
      this.calls.push([domain, service, data]);
    },
    callWS: async (msg) => {
      hass.ws.push(msg);
      if (msg.type !== "history/history_during_period") return null;
      return { [msg.entity_ids[0]]: [{ s: "1200", lu: (now - 20 * HOUR) / 1000 }, { s: "unavailable", lu: (now - 10 * HOUR) / 1000 }, { s: "3600", lu: (now - HOUR) / 1000 }] };
    },
    connection: {
      subscribeMessage: async (cb, msg) => {
        if (refuse) throw new Error("unauthorized");
        const sub = { cb, msg, off: false };
        hass.subs.push(sub);
        return () => {
          sub.off = true;
        };
      },
    },
    ...overrides,
  };
  const add = (id, state, attributes, hours, device_id) => {
    hass.states[id] = st(id, state, attributes, iso(hours));
    hass.entities[id] = { entity_id: id, platform: "mqtt", ...(device_id ? { device_id } : {}) };
  };
  // `devices`: { name: [state, hours since its last measurement] }.
  for (const [name, [state, hours]] of Object.entries({ Plug: ["12", 0.1], ...devices })) {
    const id = name.toLowerCase().replace(/ /g, "_");
    hass.devices[id] = { id, name };
    add(`sensor.${id}_power`, state, { state_class: "measurement" }, hours, id);
    add(`button.${id}_restart`, "unknown", {}, hours, id);
  }
  if (sensors) {
    const all = { clients_connected: "34", clients_total: "36", retained_messages: "1284", messages_dropped: "2", load_messages_received_1min: "2310", uptime: "1987200", version: "mosquitto version 2.0.22" };
    for (const [k, v] of Object.entries(all)) add(`sensor.mosquitto_${k}`, v, {}, 0.1);
  }
  return hass;
};
