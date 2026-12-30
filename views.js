// The views: a tile with the last things that came in, and a full page that can also send something.
// What's shown comes from an AI and from people, so it only ever goes in as text: see `h`.

/** An element. Text goes in as text, whatever is in it. */
function h(tag, props, ...children) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
    else e.setAttribute(k, v === true ? "" : v);
  }
  e.append(...children.flat(9).filter((c) => c !== null && c !== undefined && c !== false && c !== ""));
  return e;
}

/** When something came in, on the family's clock: "10:05", "Yesterday 10:05", "Mon 10:05" or "4 Jan". */
export function when(at, zone, now = Date.now(), lang = globalThis.navigator?.language) {
  const say = (options) => new Intl.DateTimeFormat(lang, { timeZone: zone, ...options }).format(at);
  const day = (ms) => Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: zone }).format(ms)) / 86_400_000;
  const ago = day(now) - day(at);
  const time = say({ hour: "numeric", minute: "2-digit" }).replace(/\s/g, "\u00a0"); // so "9:07" and "AM" stay on one line
  return ago < 1 ? time : ago === 1 ? `Yesterday ${time}` : ago < 7 ? `${say({ weekday: "short" })} ${time}` : say({ day: "numeric", month: "short" });
}

/** What to do first, the longest that fits. One step at a time. */
const STEPS = {
  key: ["First, choose an AI key for Inbox. That's in Settings, under Modules.", "First, choose an AI key for Inbox in Settings", "Choose an AI key"],
  may: ["Next, choose what Inbox may use, like your calendar. That's in Settings, under Modules, on Inbox's page.", "Next, choose what Inbox may use, in Settings", "Choose what it may use"],
  send: ["Ready. Make an address for your phone on Inbox's page in Settings. Or tap here to send something now.", "Ready. Make an address for your phone, or tap to send something", "Ready. Tap to send something"],
};
const NUMBER = { key: 1, may: 2, send: 3 };
const EXAMPLE = {
  step: null, zone: undefined, busy: [],
  log: [["Added Maya's party to the calendar.", "Sam's phone", "done", 0.2], ["Added milk, eggs and 6 more to the list.", "Alex's phone", "done", 3], ["Not sure what this is: a photo of a garden.", "Maya's phone", "same", 26], ["Moved 1 plan and removed 1.", "Sam's work phone", "done", 29], ["Put a note on the wall about the plumber.", "Alex's phone", "done", 50]]
    .map(([said, by, state, hours], i) => ({ id: `${i}`, said, by, state, what: "a picture", at: Date.now() - hours * 3_600_000 })),
};

/** What came in as rows: { texts, by, state }, newest first. `texts` are ways to say it, the longest first. */
export function rowsOf({ step, zone, busy, log }) {
  const first = step ?? (busy.length || log.length ? null : "send");
  if (first) return [{ texts: STEPS[first], by: `Step ${NUMBER[first]} of 3`, state: "step" }];
  return [
    ...busy.map((b) => ({ texts: ["Reading it now…"], by: b.by, state: "busy" })),
    ...log.map((e) => ({ texts: [e.said, e.state === "failed" ? "That didn't work. Tap to see why." : e.state === "same" ? "Nothing was changed. Tap to see why." : "Done. Tap to read it.", e.state === "done" ? "Done" : "Tap to see"], by: `${e.by}, ${when(e.at, zone)}`, state: e.state })),
  ];
}

const TILE = `
  /* The same room at every text size. */
  button { --edge: calc(1em / var(--text-scale, 1)); width: 100%; height: 100%; padding: calc(.45 * var(--edge)) calc(.8 * var(--edge)); border: 0; margin: 0; background: none; color: inherit; font: inherit; text-align: start; cursor: pointer; overflow: hidden; display: block; }
  button:focus-visible { outline: 3px solid var(--accent); outline-offset: -4px; }
  .room { height: 100%; display: grid; align-content: center; }
  .rows { display: grid; gap: .55em 1.4em; align-items: start; }
  .two { grid-template-columns: 1fr 1fr; }
  .row { min-width: 0; line-height: 1.22; }
  .said { font-weight: 600; text-wrap: balance; }
  /* Lines that go on to the edge, where lines of the same length would leave a lot of room next to them. */
  .smaller .said, .said.on { text-wrap: wrap; text-wrap: pretty; }
  .by { color: var(--dim); font-size: max(.72em, var(--least)); }
  .same .said, .busy .said { color: var(--dim); } .failed .said { color: var(--danger); } .step .by { color: var(--accent); font-weight: 600; }
`;
/** Letters in em: what reads well from across a room, the smallest worth showing, and the largest that isn't shouting. */
const GOOD = 1.15, LEAST = 0.62, MOST = 4.2;
/** Lets a very long word go on in the next line. */
const split = (text) => text.replace(/[\p{L}\p{M}]{14,}/gu, (word) => word.replace(/(.{4})(?=.{4})/gu, "$1\u00ad"));

/**
 * Makes what's shown at 100 percent, `best`, smaller or larger. Smaller letters leave room for more rows. Larger ones get fewer,
 * and when one row by itself doesn't fit either, `grow` makes it as large as it can. `fits(rows, text, size)` tries one.
 */
export function resize(best, scale, { count, tiny, fits, grow }) {
  const size = Math.max(best.size * scale, Math.min(best.size, tiny));
  for (let text = scale < 1 ? 0 : best.text; text <= best.text; text++)
    for (let rows = text ? 1 : scale < 1 ? count : best.rows; rows > 0; rows--) if (fits(rows, text, size)) return;
  grow(best.text, best.size, size);
}

/**
 * Shows the rows as large as they fit: first one in good letters, then more of them, then larger letters. Nothing is cut off.
 * `em` is at 100 percent, and `scale` how large someone wants the letters next to that.
 */
function fit(room, rows, em, cols, scale) {
  const coarse = globalThis.matchMedia?.("(pointer: coarse)").matches;
  const tiny = coarse ? 13 : 11, least = Math.max(LEAST * em, tiny), good = Math.max(GOOD * em, least), most = Math.max(MOST * em, good);
  const box = h("div", { class: `rows${scale < 1 ? " smaller" : ""}` });
  room.style.setProperty("--least", `${coarse ? 11 : 10}px`);
  room.replaceChildren(box);
  const wide = room.clientWidth, high = room.clientHeight;
  if (!wide || !high) return; // not on the screen: measured again when it is
  const put = (n, i = 0) => {
    box.classList.toggle("two", n > 1 && cols >= 9);
    box.replaceChildren(...rows.slice(0, n).map((r) => h("div", { class: `row ${r.state}` }, h("div", { class: "said" }, split(r.texts[Math.min(i, r.texts.length - 1)])), h("div", { class: "by" }, split(r.by)))));
  };
  const fits = (size) => { box.style.fontSize = `${size}px`; return box.offsetHeight <= high && [...box.querySelectorAll("div")].every((e) => e.scrollWidth <= e.clientWidth); };
  const largest = (a = least, b = most) => { while (b - a > 0.4) { const m = (a + b) / 2; if (fits(m)) a = m; else b = m; } fits(a); return a; };
  let n = 1, i = 0;
  for (put(n); n < rows.length && (put(n + 1), fits(good)); n++);
  put(n);
  while (n === 1 && !fits(least) && i < rows[0].texts.length - 1) put(1, ++i);
  if (n === 1 && !fits(least)) return;
  const size = largest();
  if (scale !== 1) resize({ rows: n, text: i, size }, scale, { count: rows.length, tiny, fits: (n, i, size) => { put(n, i); return fits(size); }, grow: (i, from, to) => { put(1, i); largest(from, to); } });
  if (scale >= 1) for (const e of box.querySelectorAll(".said")) e.classList.toggle("on", widest(e) < e.clientWidth * 0.75);
}
/** How wide the longest line in `e` is. */
function widest(e) {
  const all = document.createRange();
  all.selectNodeContents(e);
  return all.getBoundingClientRect().width;
}

function mountTile(el, frame) {
  const room = h("div", { class: "room" });
  el.replaceChildren(h("style", null, TILE), h("button", { onclick: () => frame.openFull() }, room));
  let known = null, drawn = "";
  const draw = (again) => {
    if (!known) return;
    const rows = rowsOf(known), now = JSON.stringify(rows);
    if (now === drawn && !again) return;
    drawn = now;
    const scale = frame.text ?? 1; // a frame from before this doesn't have it
    fit(room, rows, parseFloat(getComputedStyle(el).fontSize) / scale || frame.cell * 0.3, frame.cols, scale);
  };
  const load = async () => { known = frame.example ? EXAMPLE : await frame.call("now"); draw(); };
  const again = () => draw(true);
  document.fonts?.addEventListener("loadingdone", again);
  const sized = new ResizeObserver(again);
  sized.observe(el);
  const retry = () => load().catch((e) => console.error("inbox:", e));
  frame.onRefresh(retry);
  // "10:05" becomes "Yesterday 10:05" at midnight. And while something still has to be set up, see whether it was.
  const timer = setInterval(() => (known?.step ? retry() : draw()), 30_000);
  const done = () => { document.fonts?.removeEventListener("loadingdone", again); sized.disconnect(); clearInterval(timer); };
  return load().then(() => done, (e) => { done(); throw e; });
}

// ---- The full page --------------------------------------------------------------------------------------------------------

const PAGE = `
  * { box-sizing: border-box; } [hidden] { display: none !important; } h1, h2, p, ul { margin: 0; padding: 0; }
  .page { height: 100%; padding: .8em 1.2em; display: grid; grid-template-rows: auto minmax(0, 1fr); gap: .8em; line-height: 1.35; }
  header { display: flex; align-items: center; gap: .9em; } h1 { font: 700 1.9em/1.1 var(--font-display); } h2 { font: 700 1.2em/1.2 var(--font-display); }
  button, textarea, .pick { font: inherit; color: inherit; background: var(--field); border: 1px solid var(--line); border-radius: calc(var(--radius) / 2); }
  button, .pick { min-height: 2.4em; padding: .4em 1em; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; }
  button.main { background: var(--accent); color: var(--on-accent); border-color: transparent; } button:disabled { opacity: .5; cursor: default; }
  .parts { min-height: 0; display: grid; gap: 1.6em; } .wide .parts { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
  .narrow .parts { overflow: auto; align-content: start; margin: -6px; padding: 6px; } .narrow form { order: -1; }
  form, ul { display: grid; gap: .8em; align-content: start; } .wide ul, .wide form { overflow: auto; padding: 2px; }
  textarea { width: 100%; min-height: 6em; padding: .6em .8em; resize: vertical; } ::placeholder { color: var(--dim); opacity: 1; }
  input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  :focus-visible, input:focus-visible + .pick { outline: 3px solid var(--accent); outline-offset: 2px; }
  .buttons { display: flex; flex-wrap: wrap; gap: .6em; align-items: center; }
  li { list-style: none; display: grid; gap: .25em; justify-items: start; padding-bottom: .8em; border-bottom: 1px solid var(--line); overflow-wrap: anywhere; } li:last-child { border-bottom: 0; }
  .said { font-size: 1.25em; font-weight: 600; line-height: 1.25; } .by, .dim { color: var(--dim); }
  .same .said, .busy .said { color: var(--dim); } .failed .said, .bad { color: var(--danger); }
  .step, .step:last-child { padding: .9em 1.1em; border: 1px solid var(--accent); border-radius: calc(var(--radius) / 2); } .step b { color: var(--accent); }
  @media (pointer: coarse) { .page { font-size: max(1em, 16px); } button, .pick { min-height: 44px; } }
`;
const HOW = {
  key: "Choose an AI key for Inbox. Go to Settings, Modules, Inbox. It reads what you send.",
  may: "Choose what Inbox may use, like your calendar and your shopping list. Go to Settings, Modules, Inbox.",
  send: "Make an address for your phone. Go to Settings, Modules, Inbox. Or send something from here first.",
};

/** What someone is typing or has chosen, so it's still there when the page is drawn anew. Forgotten after ten minutes. */
let draft = { text: "", pictures: [], at: 0 };

/** A picture as a JPEG that isn't larger than an AI looks at. */
async function shrink(file) {
  const picture = await createImageBitmap(file).catch(() => { throw new Error("That picture can't be read here. Try another one."); });
  const by = Math.min(1, 2000 / Math.max(picture.width, picture.height));
  const canvas = h("canvas", { width: Math.round(picture.width * by), height: Math.round(picture.height * by) });
  const pen = canvas.getContext("2d");
  pen.fillStyle = "#fff"; // behind what's see-through
  pen.fillRect(0, 0, canvas.width, canvas.height);
  pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return { type: "image/jpeg", data: canvas.toDataURL("image/jpeg", 0.88).split(",")[1] };
}

function mountPage(el, frame) {
  if (Date.now() - draft.at > 10 * 60_000) draft = { text: "", pictures: [], at: 0 };
  let known = frame.example ? EXAMPLE : null, held = false, sending = false, hush;
  const problem = h("p", { class: "bad", role: "alert" }), list = h("ul"), count = h("span", { class: "dim" });
  const text = h("textarea", { "aria-label": "What to send", placeholder: "Like: the plumber comes Friday at 10", oninput: () => { Object.assign(draft, { text: text.value, at: Date.now() }); ready(); } });
  const file = h("input", { type: "file", id: "file", accept: "image/*", multiple: true, onchange: () => void choose() });
  const clear = h("button", { type: "button", onclick: () => { draft.pictures = []; ready(); } }, "Remove"), go = h("button", { class: "main" }, "Send");
  text.value = draft.text;

  const say = (message) => { clearTimeout(hush); problem.textContent = message; hush = setTimeout(() => (problem.textContent = ""), 10_000); };
  const ready = () => {
    const n = draft.pictures.length;
    count.textContent = n ? (n === 1 ? "1 picture" : `${n} pictures`) : "";
    clear.hidden = !n;
    go.disabled = sending || !(n || draft.text.trim());
  };
  const choose = async () => {
    try {
      const more = await Promise.all([...file.files].slice(0, 6).map(shrink));
      if (draft.pictures.length + more.length > 6) say("At most 6 pictures at once.");
      Object.assign(draft, { pictures: [...draft.pictures, ...more].slice(0, 6), at: Date.now() });
    } catch (e) { say(e.message); }
    file.value = "";
    ready();
  };
  const ask = async (path, body) => { known = await frame.call(path, body); draw(); };
  const send = async (e) => {
    e.preventDefault();
    if (go.disabled) return;
    sending = true;
    ready();
    try {
      const who = await frame.who();
      await ask("send", { text: draft.text, pictures: draft.pictures, by: who?.id });
      draft = { text: "", pictures: [], at: 0 };
      text.value = "";
    } catch (e) { say(e.message); }
    sending = false;
    ready();
  };

  const draw = () => {
    if (!known || held) return; // not under a finger
    const { step, busy, log, zone } = known, first = step ?? (log.length || busy.length ? null : "send");
    list.replaceChildren(...[
      first && h("li", { class: "step" }, h("b", null, `Step ${NUMBER[first]} of 3`), h("span", null, HOW[first])),
      ...busy.map((b) => h("li", { class: "busy" }, h("span", { class: "said" }, "Reading it now…"), h("span", { class: "by" }, b.by))),
      ...log.map((e) => h("li", { class: e.state }, h("span", { class: "said" }, e.said), h("span", { class: "by" }, `${e.by}, ${when(e.at, zone)}, ${e.what}`),
        e.again && h("button", { type: "button", onclick: () => ask("again", { id: e.id }).catch((x) => say(x.message)) }, "Try again"))),
    ].filter(Boolean));
  };
  const hold = () => { held = true; }, free = () => setTimeout(() => { held = false; draw(); }, 50); // after the click
  list.addEventListener("pointerdown", hold);
  for (const end of ["pointerup", "pointercancel"]) window.addEventListener(end, free);

  const wide = frame.cols >= 10 && el.clientWidth >= 600;
  el.replaceChildren(h("style", null, PAGE), h("div", { class: `page ${wide ? "wide" : "narrow"}` },
    h("header", null, h("button", { type: "button", onclick: () => frame.close() }, "Back"), h("h1", null, "Inbox")),
    h("div", { class: "parts" }, list, h("form", { onsubmit: send },
      h("h2", null, "Send something"), text,
      h("div", { class: "buttons" }, file, h("label", { class: "pick", for: "file" }, "Add a picture"), count, clear),
      h("div", { class: "buttons" }, go), problem,
      h("p", { class: "dim" }, "AI reads it and puts it where it belongs, right away. It goes to the AI service whose key you chose.")))));
  ready();
  draw();
  const load = () => (frame.example ? null : ask("now").catch((e) => say(e.message)));
  frame.onRefresh(load);
  const timer = setInterval(() => (known?.step || !known ? load() : draw()), 30_000);
  void load();
  return () => { clearInterval(timer); clearTimeout(hush); for (const end of ["pointerup", "pointercancel"]) window.removeEventListener(end, free); };
}

export function mount(el, frame) {
  return (frame.view === "page" ? mountPage : mountTile)(el, frame);
}
