/**
 * mqtt-card / mqtt-mini-card: the MQTT broker, illustrated. Its clients and retained messages, who talks and how much
 * (counted live, administrators only), the busiest topics of a source, the devices gone quiet and the messages over 24 h.
 * https://github.com/juju35/ha-mqtt-card
 */

const MQ_HOUR = 36e5;
// The 24 h curve is read again every 10 min, and drawn in half hours.
const MQ_REFRESH = 10 * 60e3;
// What Home Assistant refused or failed to answer (it is starting, MQTT is reloading) is asked again after this long.
const MQ_RETRY = 60e3;
// Out of the screen (scrolled, another tab), the broker is still followed this long: coming back starts neither the count
// nor the broker's retained messages again.
const MQ_LEAVE = 30e3;
const MQ_SLOTS = 48;
// One loop of the envelopes along the cables (s).
const MQ_LOOP = 3;
// Sources drawn at most, and topics listed under the one selected.
const MQ_SOURCES = 5;
const MQ_TOPICS = 5;
const MQ_COLORS = ["#1f6fd0", "#b86a00", "#7a4fd0", "#2b8a4b", "#0b7f95"];

// ── Banner ───────────────────────────────────────────────────────────────────
// The illustrated header's scene: 230 × 80, drawn to the banner's right edge. A shelf with a Zigbee gateway, an ESP
// board, a smart plug, a thermostat and a plant; under it the broker, a small computer, each device wired to it, and a
// tablet with its curve. Envelopes run along the cables while messages come (animated); offline, none, and its light is red.
const MQ_CABLES = [
  ["M93 37 V50 Q93 62 118 62 H126", "#1f62c4"],
  ["M130 37 V46 Q130 50 136 50 T146 56", "#a85f00"],
  ["M159 37 V56", "#1f7a44"],
  ["M184 37 V44 Q184 52 178 56", "#6f42c1"],
];
const mqEnvelope = `<rect x="-4.5" y="-3.1" width="9" height="6.2" rx=".8" fill="#fff" stroke="#5d6472" stroke-width=".6"/><path d="M-3.9 -2.3 L0 .7 L3.9 -2.3" stroke="#5d6472" stroke-width=".6" fill="none"/>`;
const mqScene = ({ night, on, animate }) => {
  const [wood, edge, white] = night ? ["#3f342b", "#52443a", "#c9d0da"] : ["#c49c6e", "#dab88f", "#fdfdfd"];
  const box = `fill="${white}" stroke="#9aa3b1" stroke-width=".6"`;
  const led = on ? "#3ddc84" : "#e5484d";
  const shelf = `<rect x="72" y="33" width="152" height="4" fill="${wood}"/><path d="M72 33 h152" stroke="${edge}"/><path d="M82 37 v6 l6 -6 M212 37 v6 l-6 -6" fill="${wood}"/>`;
  const gateway = `<path d="M88 16 V2" stroke="#3d4553" stroke-width="2.4" stroke-linecap="round"/><rect x="80" y="16" width="26" height="17" rx="2.5" ${box}/><circle cx="100" cy="21" r="1.2" fill="#2f8f3b"/><path d="M84 27h14" stroke="#c2c9d3" stroke-width="1.2"/>`;
  const board = `<rect x="118" y="24" width="24" height="9" rx="1" fill="#1e5b46"/><rect x="121" y="21.5" width="9" height="6" rx=".5" fill="#b9c0ca" stroke="#828b98" stroke-width=".4"/><path d="M133 25.5h6M133 27.8h6" stroke="#d9b24a" stroke-width=".8"/><path d="M119.5 31.6h21" stroke="#d9b24a" stroke-width=".9" stroke-dasharray="1 1"/>`;
  const plug = `<circle cx="159" cy="24" r="8.5" ${box}/><circle cx="159" cy="24" r="5.6" fill="none" stroke="#c2c9d3"/><circle cx="156.8" cy="24" r="1" fill="#3d4553"/><circle cx="161.2" cy="24" r="1" fill="#3d4553"/>`;
  const thermostat = `<rect x="176" y="18" width="16" height="15" rx="2.4" ${box}/><rect x="178" y="20" width="12" height="8" rx="1" fill="#cfd6c6"/><path d="M180.5 26 v-3.4 l2.4 -1 v4.4 M186 22 h2.4 v4 h-2.4 z" stroke="#26301c" stroke-width=".8" fill="none"/>`;
  const plant = `<path d="M202 33 v-9 q0 -2 2 -2 h10 q2 0 2 2 v9Z" fill="#b5654a"/><path d="M209 22 q-7 -4 -7 -12 q7 2 7 12 q0 -11 7 -14 q2 9 -7 14Z" fill="${night ? "#3b6b4b" : "#5f9a55"}"/>`;
  const cables = MQ_CABLES.map(([d, c]) => `<path d="${d}" stroke="${on ? c : "#8a929c"}" stroke-width="1.7" fill="none" stroke-linecap="round"/>`).join("");
  const broker = `<rect x="126" y="56" width="58" height="22" rx="3" fill="#2b313c"/><rect x="126" y="56" width="58" height="3.5" rx="1.7" fill="#3d4553"/><path d="M131 64h14M131 67h14M131 70h14M131 73h14" stroke="#11151c" stroke-width="1.1"/><circle class="led" cx="177" cy="65" r="1.6" fill="${led}"/><rect x="151" y="65" width="8" height="5" rx=".6" fill="#0d1016"/><rect x="162" y="65" width="8" height="5" rx=".6" fill="#0d1016"/><path d="M130 78v2M180 78v2" stroke="#11151c" stroke-width="3"/>`;
  const tablet = `<rect x="196" y="64" width="22" height="15" rx="1.4" fill="#2b313c"/><rect x="198" y="66" width="18" height="10.5" fill="#dfeaf6"/><path d="${on ? "M199.5 74 l3 -3 2.4 1.6 3.4 -4 2.6 2 3 -2.6" : "M199.5 74 h15"}" stroke="#1f62c4" stroke-width=".9" fill="none"/>`;
  // Still (no animation): the envelopes halfway down their cable.
  const still = [[93, 46], [159, 46], [109, 61.3]];
  const mail = !on
    ? ""
    : animate
      ? MQ_CABLES.map(([d], i) => `<g class="mail">${mqEnvelope}<animateMotion path="${d}" dur="${MQ_LOOP}s" begin="-${(i * MQ_LOOP) / 4}s" repeatCount="indefinite"/></g>`).join("")
      : still.map(([x, y]) => `<g class="mail" transform="translate(${x} ${y})">${mqEnvelope}</g>`).join("");
  return `${cables}${mail}${shelf}${gateway}${board}${plug}${thermostat}${plant}${broker}${tablet}`;
};

// The status pill's place, decided by measurement after each render and each new width (the same rule on every
// card): on the title row, right after the title, only when the whole title and the pill's whole label fit there;
// otherwise on its own line under the subtitle (clamped to one line). When the label is still cut there, or the text
// block leaves the banner or runs over its ground strip, the pill keeps its dot alone, on the title row (its label
// stays in title and aria-label). A card of 200 px or less shows the dot alone anyway (CSS), beside the title.
// A text's whole width (px, fractional), cut or not: its text measured by a range, which neither the ellipsis nor the
// box clips — scrollWidth and clientWidth are whole pixels, so a text cut by less than one went unseen.
const mqTextWidth = (el) => {
  let w = 0;
  try {
    const range = el.ownerDocument.createRange();
    range.selectNodeContents(el);
    w = range.getBoundingClientRect().width;
  } catch {
    // No range (an old engine): the box's measures below.
  }
  return Math.max(w, el.scrollWidth > el.clientWidth ? el.scrollWidth : el.getBoundingClientRect().width);
};
const mqPlacePill = (head, row, ground) => {
  if (!head) return;
  head.removeAttribute("data-wrap");
  head.removeAttribute("data-dot");
  const pill = row.querySelector(":scope > .bpill, :scope > .pill");
  const text = pill?.querySelector(".bpt, .pt");
  if (!text?.getBoundingClientRect || text.getBoundingClientRect().width <= 1) return;
  const name = row.querySelector(".title");
  const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
  const title = name ? mqTextWidth(name) + gap : 0;
  if (title + pill.getBoundingClientRect().width <= row.getBoundingClientRect().width + 0.05) return;
  head.setAttribute("data-wrap", "");
  const box = row.parentElement.getBoundingClientRect();
  const frame = head.getBoundingClientRect();
  const out = ground && (box.bottom > ground.getBoundingClientRect().top + 0.5 || box.top < frame.top - 0.5);
  if (mqTextWidth(text) > text.getBoundingClientRect().width + 0.05 || out) {
    head.removeAttribute("data-wrap");
    head.setAttribute("data-dot", "");
  }
};

// ── Card ─────────────────────────────────────────────────────────────────────
class MqttCard extends RcCard {
  static tag = "mqtt-card";
  static i18n = MQ_I18N;
  static defaults = {
    live: true,
    topic: "#",
    quiet_after: 24,
    illustration: true,
    illustration_theme: "auto",
    show_subtitle: true,
    animations: true,
  };

  static getStubConfig() {
    return {};
  }

  constructor() {
    super();
    this._open = new Set();
    this._sys = {};
    this._onAway = (ev) => {
      if (rcOutside(this, ev)) this._fold();
    };
    this._onVisibility = () => {
      this._follow();
      if (this._shown()) this._render();
    };
  }

  // On screen, as far as known (before the first answer of the observer, it is).
  _shown() {
    return this._seen !== false && !document.hidden;
  }

  // Off the screen, a card already drawn waits to be seen again.
  set hass(hass) {
    if (this._sig && this.isConnected && !this._shown()) this._hass = hass;
    else super.hass = hass;
  }

  getCardSize() {
    return 9;
  }

  connectedCallback() {
    super.connectedCallback?.();
    this._outside ??= watchOutside(this, this._onAway);
    this._outside.on();
    this._left = false;
    document.addEventListener("visibilitychange", this._onVisibility);
    // Live: redrawn with the counts of the last minute; the curve is read again now and then.
    this._timer ??= setInterval(() => {
      if (this._meter && this._shown()) this._render();
      const now = Date.now();
      if (this._seen && this._histAt && now - this._histAt > (this._histFailed ? MQ_RETRY : MQ_REFRESH)) this._history();
      if (this._refusedAt && now - this._refusedAt > MQ_RETRY) {
        this._followed = null;
        this._follow();
      }
    }, MQ_STEP);
    // Followed only on screen: every message of the broker comes through Home Assistant's connection.
    if (typeof IntersectionObserver === "function") {
      this._io ??= new IntersectionObserver((entries) => {
        this._seen = entries.at(-1).isIntersecting;
        this._follow();
        // What came while it was off the screen.
        if (this._seen) this._render();
      });
      this._io.observe(this);
    } else this._seen = true;
    if (typeof ResizeObserver === "function") {
      this._resize ??= new ResizeObserver((entries) => {
        const w = entries.at(-1).contentRect.width;
        if (w === this._fitWidth) return;
        this._fitWidth = w;
        cancelAnimationFrame(this._fitFrame);
        this._fitFrame = requestAnimationFrame(() => this._fitPill());
      });
      this._resize.observe(this);
    }
    // The page's font can come after the first drawing: the title is wider with it, the pill is placed again.
    this._onFonts ??= () => this._fitPill();
    document.fonts?.addEventListener?.("loadingdone", this._onFonts);
    this._follow();
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    this._outside?.off();
    document.removeEventListener("visibilitychange", this._onVisibility);
    clearInterval(this._timer);
    this._timer = undefined;
    this._io?.disconnect();
    this._resize?.disconnect();
    document.fonts?.removeEventListener?.("loadingdone", this._onFonts);
    this._fitWidth = undefined;
    if (this._fitFrame) cancelAnimationFrame(this._fitFrame);
    this._seen = false;
    this._left = true;
    this._follow();
    this._fold();
  }

  // Back to the folded sections and no source selected.
  _fold() {
    if (!this._sel && !this._open.size) return;
    this._sel = null;
    this._open.clear();
    this._sig = null;
    this._render();
  }

  // The mini card folded: nothing followed live.
  _compact() {
    return false;
  }

  // The broker's messages, only for an administrator (Home Assistant keeps `mqtt/subscribe` to them), on screen.
  _follow() {
    const h = this._hass;
    if (!h || !this._config) return;
    const seen = !!this._seen && !document.hidden;
    if (seen && !this._histAt) this._history();
    const may = !this._compact() && this._config.live !== false && !!h.user?.is_admin && !!h.connection?.subscribeMessage;
    if (seen || this._left) {
      clearTimeout(this._leave);
      this._leave = null;
      if (seen) this._left = false;
    } else if (may && this._followed === this._config.topic) {
      this._leave ??= setTimeout(() => {
        this._left = true;
        this._follow();
      }, MQ_LEAVE);
      return;
    }
    const want = seen && may;
    const key = want ? this._config.topic : null;
    if (key === (this._followed ?? null)) return;
    this._followed = key;
    for (const sub of this._subs || []) sub.then((off) => off?.()).catch(() => {});
    this._subs = [];
    this._meter = null;
    this._refusedAt = null;
    if (!want) return;
    const meter = new MqMeter(Date.now());
    const listen = (topic, on) => {
      const sub = Promise.resolve().then(() => h.connection.subscribeMessage(on, { type: "mqtt/subscribe", topic }));
      this._subs.push(sub);
      return sub;
    };
    listen(key, (m) => {
      if (m && !m.retain && !m.topic?.startsWith("$SYS")) meter.add(m.topic, Date.now());
    })
      .then(() => {
        if (this._followed !== key) return;
        this._meter = meter;
        this._render();
      })
      // Refused (MQTT not ready, or no right to it): what the sensors say, until the next try.
      .catch(() => {
        if (this._followed === key) this._refusedAt = Date.now();
      });
    listen("$SYS/broker/#", (m) => {
      const k = MQ_SYS[m?.topic];
      if (k) this._sys[k] = m.payload;
    }).catch(() => {});
  }

  // The messages sensor over 24 h, averaged by half hours (messages per second).
  async _history() {
    const h = this._hass;
    this._histAt = Date.now();
    const id = this._sensors().messages;
    if (!id || !h.callWS) return;
    const end = this._histAt;
    const start = end - 24 * MQ_HOUR;
    const r = await h
      .callWS({ type: "history/history_during_period", start_time: new Date(start).toISOString(), end_time: new Date(end).toISOString(), entity_ids: [id], minimal_response: true, no_attributes: true, significant_changes_only: false })
      .catch(() => null);
    // No answer: the curve already there stays.
    this._histFailed = !r;
    if (!r) return;
    const slots = Array.from({ length: MQ_SLOTS }, () => []);
    for (const p of r?.[id] || []) {
      const v = Number.parseFloat(p.s);
      const i = Math.floor(((p.lu ?? p.lc) * 1000 - start) / (MQ_HOUR / 2));
      if (Number.isFinite(v)) slots[Math.min(MQ_SLOTS - 1, Math.max(0, i))].push(v);
    }
    const unit = this._hass.states[id]?.attributes?.unit_of_measurement;
    // A slot without a new state keeps the one before.
    let last = null;
    const pts = slots.map((s) => {
      if (s.length) last = mqPerSecond(s.reduce((a, b) => a + b, 0) / s.length, unit);
      return last;
    });
    this._hist = pts.some((v) => v != null) ? { start, end, pts } : null;
    this._sig = null;
    this._render();
  }

  _sensors() {
    const h = this._hass;
    return rcMemo((this._memo ||= {}), "sensors", [this._config, Object.keys(h.states).length], () => mqSensors(h, this._config));
  }

  _fmt(v, digits = 0) {
    return new Intl.NumberFormat(this._lang(), { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(v);
  }

  _rate(v) {
    return this._t("rate", { v: this._fmt(v, v < 100 ? 1 : 0) });
  }

  // "23 days", "6 hr", "12 min", in the card's language.
  _span(ms) {
    const min = ms / 60e3;
    const [n, unit] = min < 60 ? [Math.max(1, min), "minute"] : min < 48 * 60 ? [min / 60, "hour"] : [min / 1440, "day"];
    return new Intl.NumberFormat(this._lang(), { style: "unit", unit, unitDisplay: "short", maximumFractionDigits: 0 }).format(Math.floor(n));
  }

  // Bytes per second in base 1000: "24.3 kB/s".
  _bytes(v) {
    const [n, unit] = v >= 1e6 ? [v / 1e6, "MB/s"] : [v / 1e3, "kB/s"];
    return `${this._fmt(n, n < 100 ? 1 : 0)} ${unit}`;
  }

  _collect() {
    const h = this._hass;
    const c = this._config;
    const now = Date.now();
    this._follow();
    const sensors = this._sensors();
    // Each figure from the live $SYS topics, else from its sensor.
    const text = (k) => (this._meter && this._sys[k] != null ? this._sys[k] : sensors[k] && !["unavailable", "unknown"].includes(h.states[sensors[k]]?.state) ? h.states[sensors[k]]?.state : null);
    const num = (k) => {
      const v = Number.parseFloat(text(k));
      return Number.isFinite(v) ? v : null;
    };
    const persec = (k) => {
      const live = this._meter && this._sys[k] != null;
      return mqPerSecond(num(k), live ? "" : h.states[sensors[k]]?.attributes?.unit_of_measurement);
    };
    const { entities, list } = mqDevices(h, (this._memo ||= {}));
    // Looked at again when one of their entities changed, and every minute for the time that passes.
    const q = this._quietNow;
    const quiet =
      q && q.list === list && q.config === c && now - q.at < 60e3 && (q.states === h.states || list.every((d) => d.ids.every((id) => q.states[id] === h.states[id])))
        ? q.quiet
        : mqQuiet(h, list, { now, after: (Number(c.quiet_after) || 0) * MQ_HOUR, exclude: c.exclude });
    this._quietNow = { list, config: c, at: quiet === q?.quiet ? q.at : now, states: h.states, quiet };
    // Counted again every MQ_STEP, not at each of the home's updates: the rates would redraw the card for each of them.
    if (!this._meter) this._flowNow = null;
    else if (this._flowNow?.meter !== this._meter || this._flowNow.config !== c || now - this._flowNow.at >= MQ_STEP - 100) this._flowNow = { meter: this._meter, config: c, at: now, flow: this._meter.read(now, c.sources) };
    const flow = this._flowNow?.flow ?? null;
    const figures = { clients: num("clients"), clients_total: num("clients_total"), retained: num("retained"), dropped: num("dropped") };
    const found = entities || flow || Object.values(sensors).some(Boolean);
    const lost = quiet.list.filter((d) => d.kind === "lost").length;
    let state;
    if (!found) state = "none";
    // Every device lost and nothing said for a minute, live or not: the broker is down, not each device.
    else if (!flow?.total && quiet.known && quiet.lost === quiet.known) state = "offline";
    else if (lost) state = "lost";
    else if (quiet.list.length) state = "quiet";
    else state = "ok";
    const up = mqSeconds(text("uptime"), now);
    return {
      state,
      name: c.title || this._t("title"),
      figures,
      sensors,
      version: mqVersion(text("version")),
      up: up == null ? null : up * 1000,
      flow,
      rate: flow ? flow.total : persec("messages"),
      bytes: [persec("bytes_in"), persec("bytes_out")],
      entities,
      devices: list.length,
      quiet: quiet.list,
      lost,
      now,
    };
  }

  _dark() {
    return !!this._hass.themes?.darkMode;
  }

  // The banner's night: forced by `illustration_theme`, else Home Assistant's dark theme alone.
  _nightTheme() {
    const theme = this._config.illustration_theme;
    if (theme === "night" || theme === "day") return theme === "night";
    return this._dark();
  }

  _animate() {
    if (this._config.animations === false) return false;
    try {
      return !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    } catch {
      return true;
    }
  }

  _status(m) {
    if (m.state === "lost") return this._t("st_lost", { n: this._fmt(m.lost) });
    if (m.state === "quiet") return this._t("st_quiet", { n: this._fmt(m.quiet.length) });
    return this._t(`st_${m.state}`);
  }

  _sub(m) {
    // The version without its patch number: the line is short.
    return [m.version.replace(/(\d+\.\d+)\.\S+/, "$1"), m.up != null && this._t("up", { d: this._span(m.up) })].filter(Boolean).join(" · ");
  }

  // The header: the illustrated banner, or the classic one (`illustration: false`).
  _head(m, sub) {
    const c = this._config;
    const nav = c.navigation_path;
    const status = rcEsc(this._status(m));
    const attrs = nav ? ' role="link" tabindex="0"' : "";
    const badge = '<div class="badge"><ha-icon icon="mdi:message-processing"></ha-icon></div>';
    const row = (pill) => `<div class="tt"><div class="trow"><div class="title">${rcEsc(m.name)}</div>${pill}</div>${sub}</div>`;
    if (c.illustration === false)
      return `<div class="head${nav ? " nav" : ""}"${attrs}>${badge}${row(`<span class="pill" title="${status}" aria-label="${status}"><span class="pt">${status}</span></span>`)}</div>`;
    const night = this._nightTheme();
    const scene = mqScene({ night, on: !["offline", "none"].includes(m.state), animate: this._animate() });
    return `
      <div class="banner${night ? " night" : ""}">
        <div class="head${nav ? " nav" : ""}"${attrs}>${badge}${row(`<span class="bpill" title="${status}" aria-label="${status}"><span class="bdot"></span><span class="bpt">${status}</span></span>`)}</div>
        <svg class="room" viewBox="0 0 230 80" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">${scene}</svg>
        <div class="ground"></div>
      </div>`;
  }

  // A pill on a line of its own leaves it for a moment to be measured: the card keeps the height it had before the
  // drawing meanwhile, or a page scrolled to its end would move up.
  _fitPill() {
    const { style } = this;
    if (style) style.minHeight = `${this._fitHeight || 0}px`;
    // The mini card's zoom button takes its room on the title's row: there before the pill is measured.
    this._addZoom?.();
    this._measurePill();
    if (!style) return;
    style.minHeight = "";
    this._fitHeight = this.offsetHeight;
  }

  // The status pill's place, on the banner and on the classic header (see mqPlacePill).
  _measurePill() {
    for (const row of this.shadowRoot?.querySelectorAll?.(".trow") || []) {
      const banner = row.closest(".banner");
      mqPlacePill(banner || row.closest(".head"), row, banner?.querySelector(".ground"));
    }
  }

  // After a drawing: Home Assistant's ha-card draws itself a moment after it is created, nothing has a size before.
  _fitDrawn() {
    const drawn = this.shadowRoot.querySelector?.("ha-card")?.updateComplete;
    if (drawn?.then) drawn.then(() => this._fitPill());
    else this._fitPill();
  }

  // Clients, retained and dropped messages; without the live view, the messages per second too.
  _figures(m) {
    const f = m.figures;
    const out = [];
    if (f.clients != null) out.push(["clients", this._fmt(f.clients), f.clients_total > f.clients ? this._t("of", { n: this._fmt(f.clients_total) }) : ""]);
    if (!m.flow && m.rate != null) out.push(["messages", this._fmt(m.rate, m.rate < 100 ? 1 : 0), "/s"]);
    if (f.retained != null) out.push(["retained", this._fmt(f.retained), ""]);
    if (f.dropped != null) out.push(["dropped", this._fmt(f.dropped), ""]);
    if (!out.length) return "";
    return `<div class="sts">${out
      .map(([k, v, s]) => {
        const id = m.sensors[k];
        const body = `<span class="sk">${rcEsc(this._t(k))}</span><span class="sv">${rcEsc(v)}${s ? ` <small>${rcEsc(s)}</small>` : ""}</span>`;
        return id ? `<button class="sx" data-more="${rcEsc(id)}" data-k="f-${k}">${body}</button>` : `<div class="sx">${body}</div>`;
      })
      .join("")}</div>`;
  }

  // Who talks: the busiest sources at the left, each joined to the broker by a line as thick as its share; Home
  // Assistant over it, the MQTT devices under it. A tap on a source lists its busiest topics.
  _flow(m) {
    if (!m.flow) return "";
    const head = `<div class="sh"><span class="st">${rcEsc(this._t("who"))}</span><span class="sd">${rcEsc(this._t("live"))}</span></div>`;
    const all = m.flow.sources;
    if (!all.length) return `<div class="sec">${head}<div class="hint">${rcEsc(this._t("listening"))}</div></div>`;
    const top = all.slice(0, MQ_SOURCES);
    const total = m.flow.total || 1;
    const src = top
      .map(
        (s, i) =>
          `<button class="fs${this._sel === s.key ? " on" : ""}" style="--t:${MQ_COLORS[i]}" data-src="${rcEsc(s.key)}" data-k="s-${rcEsc(s.key)}" aria-pressed="${this._sel === s.key}"><ha-icon icon="${rcEsc(s.icon)}"></ha-icon><span class="fx"><span class="fn">${rcEsc(s.name)}</span><span class="fv">${rcEsc(this._rate(s.rate))}</span></span></button>`,
      )
      .join("");
    const lines = top
      .map((s, i) => {
        const y = (((i + 0.5) / top.length) * 100).toFixed(1);
        return `<path d="M0 ${y} C55 ${y} 45 50 100 50" stroke="${MQ_COLORS[i]}" stroke-width="${(1.5 + (s.rate / total) * 11).toFixed(1)}"/>`;
      })
      .join("");
    const node = (cls, icon, name, value) => `<div class="fb ${cls}"><ha-icon icon="${icon}"></ha-icon><span class="fx"><span class="fn">${rcEsc(name)}</span><span class="fv">${value}</span></span></div>`;
    const rest = all.length - top.length;
    const under = rest
      ? node("ot", "mdi:dots-horizontal", this._t("others"), rcEsc(this._rate(all.slice(MQ_SOURCES).reduce((a, s) => a + s.rate, 0))))
      : node("ot", "mdi:lan-connect", this._t("devices"), rcEsc(this._fmt(m.devices)));
    const broker = m.version.split(" ")[0] || this._t("broker");
    const flow = `<div class="flow"><div class="fl">${src}</div><svg class="fw" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg><div class="fr">${node("ha", "mdi:home-assistant", "Home Assistant", rcEsc(this._t("entities", { n: this._fmt(m.entities) })))}<i class="ln big"></i>${node("br", "mdi:message-processing", broker, `<b>${rcEsc(this._rate(m.flow.total))}</b>`)}<i class="ln"></i>${under}</div></div>`;
    return `<div class="sec">${head}${flow}</div>${this._topics(all.find((s) => s.key === this._sel))}`;
  }

  // The busiest topics of the source selected.
  _topics(s) {
    if (!s) return "";
    const top = s.topics.slice(0, MQ_TOPICS);
    const max = top[0]?.rate || 1;
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("topics_of", { name: s.name }))}</span></div><div class="box tp">${top
      .map((t) => `<div class="tr"><span class="tn" title="${rcEsc(t.name)}">${rcEsc(t.name)}</span><b>${rcEsc(this._rate(t.rate))}</b><i style="width:${((t.rate / max) * 100).toFixed(0)}%"></i></div>`)
      .join("")}</div></div>`;
  }

  _quiet(m) {
    // The broker down, every device is lost: the status says it.
    if (!m.quiet.length || m.state === "offline") return "";
    const rows = m.quiet
      .slice(0, 4)
      .map(
        (d) =>
          `<button class="row k-${d.kind}" data-more="${rcEsc(d.entity)}" data-k="q-${rcEsc(d.id)}"><span class="ri"><ha-icon icon="${d.kind === "lost" ? "mdi:lan-disconnect" : "mdi:sleep"}"></ha-icon></span><span class="rx"><span class="rn">${rcEsc(d.name)}</span><span class="rs2">${rcEsc(d.since ? this._t(`${d.kind}_for`, { d: this._span(m.now - d.since) }) : this._t(d.kind))}</span></span><span class="rb">${rcEsc(this._t(d.kind))}</span></button>`,
      )
      .join("");
    return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("gone"))}</span><span class="sd">${rcEsc(this._fmt(m.quiet.length))}</span></div>${rows}</div>`;
  }

  _curve() {
    const h = this._hist;
    if (!h) return "";
    const W = 320;
    const H = 64;
    const max = Math.max(...h.pts.filter((v) => v != null), 0.1) * 1.08;
    const p = h.pts.map((v, i) => [(i / (MQ_SLOTS - 1)) * W, v == null ? null : H - (v / max) * H]).filter((x) => x[1] != null);
    const line = p.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
    const zone = this._hass.locale?.time_zone === "local" ? undefined : this._hass.config?.time_zone;
    const at = (t) => new Intl.DateTimeFormat(this._lang(), { hour: "2-digit", minute: "2-digit", timeZone: zone, ...(["12", "24"].includes(this._hass.locale?.time_format) ? { hour12: this._hass.locale.time_format === "12" } : {}) }).format(new Date(t));
    return `<div class="box"><svg class="cv" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="${rcEsc(this._t("last24"))}"><path d="${line} L${p.at(-1)[0].toFixed(1)} ${H} L${p[0][0].toFixed(1)} ${H} Z" class="ar"/><path d="${line}" class="li"/></svg><div class="ax">${[0, 8, 16, 24].map((k) => `<span>${rcEsc(at(h.start + k * MQ_HOUR))}</span>`).join("")}</div></div>`;
  }

  // A foldable section: chevron right when folded, down when open.
  _section(key, title, value, body, open = this._open.has(key)) {
    return `<div class="sec"><button class="fd" data-fold="${key}" data-k="d-${key}" aria-expanded="${open}"><span class="st">${rcEsc(title)}</span><span class="sd">${rcEsc(value)}</span><ha-icon icon="${open ? "mdi:chevron-down" : "mdi:chevron-right"}"></ha-icon></button>${open ? body : ""}</div>`;
  }

  // The messages over 24 h: a section to unfold under the live view, shown at once without it.
  _day(m) {
    if (!this._hist) return "";
    const max = this._t("max", { v: this._rate(Math.max(...this._hist.pts.filter((v) => v != null))) });
    if (!m.flow) return `<div class="sec"><div class="sh"><span class="st">${rcEsc(this._t("last24"))}</span><span class="sd">${rcEsc(max)}</span></div>${this._curve()}</div>`;
    return this._section("day", this._t("last24"), max, this._curve());
  }

  _traffic(m) {
    const [i, o] = m.bytes;
    if (i == null && o == null) return "";
    const cell = (k, v) => (v == null ? "" : `<div class="sx"><span class="sk">${rcEsc(this._t(k))}</span><span class="sv">${rcEsc(this._bytes(v))}</span></div>`);
    const total = this._bytes((i || 0) + (o || 0));
    return this._section("traffic", this._t("traffic"), total, `<div class="sts in">${cell("received", i)}${cell("sent", o)}</div>`);
  }

  _parts(m) {
    const r1 = (v) => (v == null ? null : Math.round(v * 10));
    const flow = m.flow && [r1(m.flow.total), m.flow.sources.map((s) => [s.key, r1(s.rate), s.key === this._sel ? s.topics.slice(0, MQ_TOPICS).map((t) => [t.name, r1(t.rate)]) : 0])];
    return [m.state, m.figures, m.version, m.up == null ? null : this._span(m.up), flow, r1(m.rate), m.bytes.map(r1), m.entities, m.devices, m.quiet.map((d) => [d.id, d.kind, d.since && this._span(m.now - d.since)]), this._sel, [...this._open], this._histAt, this._nightTheme(), this._dark()];
  }

  _draw(m) {
    if (!this._changed(this._parts(m))) return;
    const sub = this._sub(m);
    const head = this._head(m, this._config.show_subtitle !== false && sub ? `<div class="subt">${rcEsc(sub)}</div>` : "");
    const dk = this._dark() ? " dk" : "";
    const body = m.state === "none" ? `<div class="hint">${rcEsc(this._t("hint_none"))}</div>` : this._figures(m) + this._flow(m) + this._quiet(m) + this._day(m) + this._traffic(m);
    const under = body || `<div class="hint">${rcEsc(this._t("hint_sys"))}</div>`;
    // The same header: only what is under it is drawn again, so the envelopes go on their way and nothing is measured.
    const frame = JSON.stringify([m.state, dk, head]);
    const banner = this._frame === frame && this.shadowRoot.querySelector("ha-card > .banner[data-full]");
    if (banner) {
      // The same again (decimals that nothing shows): left alone.
      if (under === this._below) return;
      this._content = null;
      this._under(banner, under);
    } else {
      this._paint(m.state, head + under, "", dk);
      this.shadowRoot.querySelector("ha-card > .banner")?.setAttribute("data-full", "");
      this._frame = frame;
      this._fitDrawn();
    }
    this._below = under;
  }

  _under(banner, html) {
    const root = this.shadowRoot;
    const key = this._byPointer ? null : root.activeElement?.dataset?.k;
    while (banner.nextSibling) banner.nextSibling.remove();
    banner.insertAdjacentHTML("afterend", html);
    this._bindAfter(root);
    if (key) root.querySelector(`[data-k="${key}"]`)?.focus({ preventScroll: true });
  }

  _bindAfter(root) {
    const on = (sel, fn) => {
      for (const el of root.querySelectorAll(sel)) el.addEventListener("click", () => fn(el));
    };
    const redraw = () => {
      this._sig = null;
      this._render();
    };
    on("[data-more]", (el) => rcMoreInfo(this, el.dataset.more));
    on("[data-src]", (el) => {
      this._sel = this._sel === el.dataset.src ? null : el.dataset.src;
      redraw();
    });
    on("[data-fold]", (el) => {
      if (!this._open.delete(el.dataset.fold)) this._open.add(el.dataset.fold);
      redraw();
    });
  }

  static styles = `
    ha-card.lvl-ok { --c: #2b8a4b; }
    ha-card.lvl-quiet { --c: #b86a00; }
    ha-card.lvl-lost, ha-card.lvl-offline { --c: #d63a3a; }
    ha-card.lvl-none { --c: var(--rc-idle); }
    button { font: inherit; }
    .tt { flex: 1 1 0; min-width: 5ch; display: flex; flex-direction: column; }
    .tt .title { flex: none; }
    .subt { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([hide-title]) .head .tt { visibility: hidden; }
    .hint { margin-top: 10px; border-radius: 10px; padding: 10px 12px; font-size: 13px; color: var(--secondary-text-color); background: var(--mq-bg); }
    :host { --mq-bg: var(--secondary-background-color, rgba(127,127,127,.08)); }
    .sec { margin-top: 12px; }
    .sh, .fd { display: flex; justify-content: space-between; align-items: center; gap: 8px; margin: 0 2px 8px; }
    .st { flex: 1 1 auto; margin: 0; font-size: 11px; font-weight: 600; letter-spacing: .06em; text-transform: uppercase; color: var(--secondary-text-color); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    .sd { flex: none; font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; }
    .fd { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 4px; min-height: 32px; padding: 0 2px; cursor: pointer; border-radius: 8px; }
    .fd ha-icon { --mdc-icon-size: 18px; color: var(--secondary-text-color); }
    .fd:focus-visible, .fs:focus-visible, .row:focus-visible, .sx:focus-visible { outline: 2px solid var(--primary-color); outline-offset: 1px; }
    .box { border-radius: 10px; padding: 10px; background: var(--mq-bg); }
    /* The broker's figures. */
    .sts { display: grid; grid-template-columns: repeat(auto-fit, minmax(88px, 1fr)); gap: 8px; margin-top: 12px; }
    .sts.in { margin-top: 4px; }
    .sx { all: unset; box-sizing: border-box; display: flex; flex-direction: column; min-width: 0; padding: 8px 10px; border-radius: 10px; background: var(--mq-bg); }
    button.sx { cursor: pointer; }
    .sk { font-size: 12px; color: var(--secondary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv { font-size: 18px; font-weight: 700; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .sv small { font-size: 12px; font-weight: 500; color: var(--secondary-text-color); }
    /* Who talks. */
    .flow { display: grid; grid-template-columns: minmax(0, 1fr) minmax(28px, .5fr) minmax(0, 1.1fr); }
    .fl { display: grid; grid-auto-rows: 1fr; gap: 8px; }
    .fs, .fb { all: unset; box-sizing: border-box; display: flex; align-items: center; gap: 8px; min-width: 0; min-height: 46px; padding: 6px 8px; border-radius: 10px; background: var(--mq-bg); color: var(--primary-text-color); }
    .fs { cursor: pointer; }
    .fs.on { box-shadow: inset 0 0 0 1.5px var(--t); }
    .fs ha-icon, .fb ha-icon { flex: none; --mdc-icon-size: 20px; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); }
    .fx { display: flex; flex-direction: column; min-width: 0; }
    .fn { font-size: 13px; font-weight: 600; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .fv { font-size: 12px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; color: color-mix(in srgb, var(--t) 65%, var(--primary-text-color)); }
    .fv b { font-size: 14px; }
    .fw { width: 100%; height: 100%; min-height: 0; }
    .fw path { fill: none; opacity: .6; vector-effect: non-scaling-stroke; }
    .fr { display: grid; grid-template-rows: auto minmax(10px, 1fr) auto minmax(10px, 1fr) auto; }
    .fb.ha { --t: #1f6fd0; } .fb.br { --t: #2b8a4b; } .fb.ot { --t: var(--secondary-text-color); }
    .ln { justify-self: center; width: 3px; background: color-mix(in srgb, var(--secondary-text-color) 45%, transparent); }
    .ln.big { width: 9px; background: color-mix(in srgb, #1f6fd0 50%, transparent); }
    /* The topics of a source. */
    .tp { display: grid; gap: 9px; }
    .tr { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: 4px 8px; font-size: 12px; color: var(--primary-text-color); }
    .tn { font-family: ui-monospace, Menlo, Consolas, monospace; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tr i { grid-column: 1 / -1; height: 5px; border-radius: 3px; background: color-mix(in srgb, #1f6fd0 80%, var(--primary-text-color)); min-width: 3px; }
    /* The devices gone quiet. */
    .row { all: unset; box-sizing: border-box; width: 100%; display: flex; align-items: center; gap: 10px; padding: 8px 10px; border-radius: 10px; background: var(--mq-bg); cursor: pointer; }
    .row + .row { margin-top: 8px; }
    .k-quiet { --t: #b86a00; } .k-lost { --t: #d63a3a; }
    .ri { flex: none; width: 34px; height: 34px; border-radius: 50%; display: grid; place-items: center; color: color-mix(in srgb, var(--t) 80%, var(--primary-text-color)); background: color-mix(in srgb, var(--t) 16%, transparent); }
    .ri ha-icon { --mdc-icon-size: 18px; }
    .rx { flex: 1; min-width: 0; display: flex; flex-direction: column; }
    .rn { font-size: 13px; font-weight: 600; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .rs2 { font-size: 12px; color: color-mix(in srgb, var(--t) 60%, var(--primary-text-color)); }
    .rb { flex: none; padding: 2px 8px; border-radius: 999px; font-size: 11px; font-weight: 600; color: color-mix(in srgb, var(--t) 60%, var(--primary-text-color)); border: 1px solid color-mix(in srgb, var(--t) 60%, transparent); }
    .cv { display: block; width: 100%; height: 64px; }
    .cv .li { fill: none; stroke: #1f6fd0; stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .cv .ar { fill: #1f6fd0; opacity: .14; }
    .dk .cv .li { stroke: #7fb0f5; }
    .ax { display: flex; justify-content: space-between; margin-top: 4px; font-size: 11px; color: var(--secondary-text-color); }
    @container (max-width: 300px) { .flow { grid-template-columns: minmax(0, 1fr); gap: 8px; } .fw { display: none; } .fr { gap: 8px; grid-template-rows: none; } .ln { display: none; } }
    /* Illustrated header (banner): 90 px, edge to edge, the title on the sky at the left, the shelf and the broker at the right,
       planks behind, a 10 px ground strip at the bottom. The badge's icon is in the state's colour, grey when idle. */
    .banner { position: relative; display: flex; height: 90px; margin: -12px -12px 0; overflow: hidden; background: repeating-linear-gradient(90deg, #dbe1ea 0 1px, #e6eaf0 1px 28px);
              --bt: #0d2a45; --bs: #3b5b78; --ic: color-mix(in srgb, var(--c) 85%, #10283f); --sw: min(230px, 60%); }
    .banner.night { background: repeating-linear-gradient(90deg, #252d3b 0 1px, #1d2430 1px 28px); --bt: #fff; --bs: rgba(255,255,255,.78); --ic: color-mix(in srgb, var(--c) 72%, #fff); }
    .lvl-offline .banner, .lvl-none .banner { --ic: #6b7680; }
    .lvl-offline .banner.night, .lvl-none .banner.night { --ic: #a7b0b8; }
    .banner .head { position: relative; z-index: 1; flex: 1; min-width: 0; height: 80px; box-sizing: border-box;
                    padding: 0 calc(var(--sw) + 4px) 0 14px; flex-wrap: nowrap; }
    .banner .head::after { content: none; }
    .banner .badge { position: relative; color: var(--ic); background: rgba(255,255,255,.62); box-shadow: inset 0 0 0 1px rgba(13,42,69,.12); }
    .banner.night .badge { background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.14); }
    .banner .title { color: var(--bt); }
    .banner .subt { color: var(--bs); font-size: 13px; }
    .banner .room { position: absolute; right: 0; bottom: 10px; width: var(--sw); height: calc(80px * var(--sk, 1)); }
    .banner .ground { position: absolute; left: 0; right: 0; bottom: 0; height: 10px; background: #c49c6e; box-shadow: inset 0 1px 0 #dab88f; }
    .banner.night .ground { background: #3f342b; box-shadow: inset 0 1px 0 #52443a; }
    /* The mini card's expand / collapse button: 24 px, frosted, 5 px from the banner's top right corner. */
    .banner .zoom { position: absolute; z-index: 2; top: 5px; right: 5px; width: 24px; height: 24px; margin: 0; color: #33506b;
                    background: rgba(255,255,255,.55); box-shadow: inset 0 0 0 1px rgba(255,255,255,.7); backdrop-filter: blur(4px); }
    .banner.night .zoom { color: #fff; background: rgba(255,255,255,.12); box-shadow: inset 0 0 0 1px rgba(255,255,255,.2); }
    .banner .zoom:hover { background: rgba(255,255,255,.75); color: #33506b; }
    .banner.night .zoom:hover { background: rgba(255,255,255,.22); color: #fff; }
    .banner .tt { min-width: 0; flex: 1 1 auto; }
    /* Status pill right after the title (see mqPlacePill). */
    .trow { display: flex; align-items: center; gap: 8px; min-width: 0; }
    .trow > .title { flex: 0 1 auto; min-width: 0; }
    .trow > .bpill, .trow > .pill { flex: none; max-width: none; }
    :host([hide-title]) .trow .title { visibility: hidden; }
    .head:has(.trow) { flex-wrap: nowrap; }
    .head:has(.trow)::after { content: none; }
    .bpill { display: inline-flex; align-items: center; gap: 4px; min-width: 0; box-sizing: border-box; overflow: hidden;
             white-space: nowrap; padding: 1px 8px; border-radius: 12px; font-size: 11px; font-weight: 500; line-height: 16px;
             background: color-mix(in srgb, var(--c) 18%, rgba(255,255,255,.78)); color: color-mix(in srgb, var(--c) 45%, #0d2a45); }
    .banner.night .bpill { background: color-mix(in srgb, var(--c) 30%, rgba(8,18,38,.55)); color: color-mix(in srgb, var(--c) 35%, #ffffff); }
    .bdot { width: 7px; height: 7px; border-radius: 50%; background: var(--c); flex: none; }
    .bpt { min-width: 0; overflow: hidden; text-overflow: ellipsis; }
    [data-wrap] .trow { display: contents; }
    [data-wrap] .trow > .bpill, [data-wrap] .trow > .pill { order: 9; align-self: flex-start; max-width: 100%; margin-top: 3px; }
    .banner[data-wrap] .trow > .bpill { max-width: calc(100cqw - 80px); }
    [data-wrap] .subt { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    [data-dot] .bpill { padding: 0; background: none; }
    [data-dot] .bpt, [data-dot] .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
    [data-dot] .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
    [data-dot] .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    @container (max-width: 200px) {
      .bpill { padding: 0; background: none; }
      .bpt, .trow > .pill .pt { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
      .trow > .pill { padding: 0; width: 18px; height: 18px; justify-content: center; background: none; }
      .trow > .pill::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--c); }
    }
    /* The mini card: the banner alone, its readings as chips. */
    ha-card.bn { padding: 0; }
    ha-card.bn > .banner { margin: 0; --sw: min(230px, 50%); }
    /* Narrower cards: the scene is drawn smaller (75 %, 62 %, then 50 % of its height, its left part cropped). */
    @container (max-width: 420px) { .banner, ha-card.bn > .banner { --sw: 172px; --sk: .75; } }
    @container (max-width: 340px) { .banner, ha-card.bn > .banner { --sw: 129px; --sk: .62; } }
    @container (max-width: 260px) { .banner, ha-card.bn > .banner { --sw: 80px; --sk: .5; } }
    /* The chips that do not fit wrap to a second line, hidden: never a chip cut to "R…". */
    .banner .rs { display: flex; flex-wrap: wrap; gap: 4px; height: 20px; margin: 3px 0 0 -2px; min-width: 0; overflow: hidden; }
    .banner .r { flex: none; line-height: 20px; padding: 0 7px; color: var(--bt); background: rgba(255,255,255,.62); }
    .banner.night .r { background: rgba(10,20,40,.4); }
  `;
}

// ── Editor ───────────────────────────────────────────────────────────────────
const mqSchema = (booleans) => (lang) => [
  { name: "messages", selector: { entity: { domain: "sensor" } } },
  { name: "clients", selector: { entity: { domain: "sensor" } } },
  { name: "live", selector: { boolean: {} } },
  { name: "quiet_after", selector: { number: { min: 0, max: 168, step: 1, mode: "box" } } },
  { name: "title", selector: { text: {} } },
  { name: "navigation_path", selector: { navigation: {} } },
  ...rcBooleans(...booleans),
  {
    name: "illustration_theme",
    selector: { select: { mode: "dropdown", options: ["auto", "day", "night"].map((value) => ({ value, label: rcT(MQ_I18N, lang, `ed_theme_${value}`) })) } },
  },
  ...rcAdvanced(MQ_I18N, lang, "language"),
];

const MQ_HELPERS = ["messages", "clients", "live", "quiet_after", "zoom", "language"];

const MqttCardEditor = rcEditor({
  card: MqttCard,
  helpers: MQ_HELPERS,
  schema: mqSchema(["show_title", "show_subtitle", "illustration", "animations"]),
});

rcRegister(MqttCard, MqttCardEditor, "MQTT Card", "The MQTT broker, illustrated: who talks and on which topics, the devices gone quiet and the messages over 24 h");

// ── Mini card ────────────────────────────────────────────────────────────────
// The broker on two lines: the banner alone, its clients, its messages and what went quiet as chips; the zoom button
// opens the full card. Folded, nothing is followed live: its figures come from the sensors.
class MqttMiniCard extends rcMini(MqttCard, "mqtt-mini-card", "") {
  getCardSize() {
    return this._zoomed ? super.getCardSize() : 1;
  }

  _compact() {
    return !this._zoomed;
  }

  _drawMini(m) {
    if (!this._changed(["mini", this._parts(m)])) return;
    const chip = (text, id) => (id ? `<button class="r" data-id="${rcEsc(id)}" title="${rcEsc(text)}"><span>${rcEsc(text)}</span></button>` : `<span class="r"><span>${rcEsc(text)}</span></span>`);
    const chips =
      m.state === "none"
        ? chip(this._t("hint_none"))
        : [
            m.rate != null && chip(this._rate(m.rate), m.sensors.messages),
            m.figures.clients != null && chip(`${this._t("clients")} ${this._fmt(m.figures.clients)}`, m.sensors.clients),
            m.quiet[0] && chip(m.quiet[0].name, m.quiet[0].entity),
          ]
            .filter(Boolean)
            .join("");
    const c = this._config;
    const dk = this._dark() ? " dk" : "";
    const drawn = c.illustration !== false
      ? this._fill(`lvl-${m.state} bn${dk}`, this._head(m, chips ? `<div class="rs">${chips}</div>` : ""))
      : this._paintMini({ level: m.state, icon: "mdi:message-processing", status: this._status(m), chips, cls: dk, bindChips: false, title: m.name });
    if (!drawn) return;
    const root = this.shadowRoot;
    if (c.illustration !== false && c.navigation_path) rcBindNav(root.querySelector(".head"), c.navigation_path);
    for (const el of root.querySelectorAll(".r[data-id]")) el.addEventListener("click", () => rcMoreInfo(this, el.dataset.id));
    this._fitDrawn();
  }
}

const MqttMiniCardEditor = rcEditor({
  card: MqttMiniCard,
  helpers: MQ_HELPERS,
  schema: mqSchema(["show_title", "show_subtitle", "illustration", "animations", "zoom"]),
});

rcRegister(MqttMiniCard, MqttMiniCardEditor, "MQTT Mini Card", "The MQTT broker on two lines: its messages, its clients and what went quiet, with a zoom to the full card");
