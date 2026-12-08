(() => {
  const script = document.currentScript;
  const api = (script?.dataset.api ?? "").replace(/\/$/, "");
  const lang = ["da", "de"].find(code => (document.documentElement.lang || "").startsWith(code)) ?? "en";
  const words = {
    en: { send: "Send", checking: "Checking…", published: "Published.", held: "Received. It shows once it is checked.", rejected: "Your comment was not approved", discussion: "Comment this article", add: "Add to the discussion", anonymous: "Anonymous", fresh: "New avatar", mail: "Email for replies, never shown", none: "No comments yet.", reply: "Reply", replyTo: "Reply to {name}", ask: "Send me your site address. I answer what the move takes.", site: "yoursite.com", email: "Your email", received: "Thank you. I will answer by email.", failed: "That did not go through. Try again.", tooMany: "Too many in a short time. Try again in an hour." },
    da: { send: "Send", checking: "Tjekker…", published: "Offentliggjort.", held: "Modtaget. Den vises, når den er tjekket.", rejected: "Din kommentar blev ikke godkendt", discussion: "Kommentér denne artikel", add: "Vær med i diskussionen", anonymous: "Anonym", fresh: "Ny avatar", mail: "E-mail til svar, vises aldrig", none: "Ingen kommentarer endnu.", reply: "Svar", replyTo: "Svar til {name}", ask: "Send mig adressen på dit website. Jeg svarer, hvad flytningen kræver.", site: "ditwebsite.dk", email: "Din e-mail", received: "Tak. Jeg svarer på e-mail.", failed: "Det gik ikke igennem. Prøv igen.", tooMany: "For mange på kort tid. Prøv igen om en time." },
    de: { send: "Senden", checking: "Wird geprüft…", published: "Veröffentlicht.", held: "Erhalten. Erscheint nach der Prüfung.", rejected: "Ihr Kommentar wurde nicht freigegeben", discussion: "Kommentieren Sie diesen Artikel", add: "Zur Diskussion beitragen", anonymous: "Anonym", fresh: "Neuer Avatar", mail: "E-Mail für Antworten, wird nie gezeigt", none: "Noch keine Kommentare.", reply: "Antworten", replyTo: "Antwort an {name}", ask: "Schicken Sie mir die Adresse Ihrer Website. Ich antworte, was der Umzug braucht.", site: "ihrewebsite.de", email: "Ihre E-Mail", received: "Danke. Ich antworte per E-Mail.", failed: "Das hat nicht geklappt. Bitte erneut versuchen.", tooMany: "Zu viele in kurzer Zeit. Bitte in einer Stunde erneut versuchen." },
  }[lang];

  const css = `
    .dz-mark, .dz-send { all: unset; box-sizing: border-box; cursor: pointer; font-family: "Inter Arrows", var(--comp); text-transform: uppercase; letter-spacing: 0.06em; font-size: calc(13px * var(--ds-sf, 1)); line-height: var(--u); color: var(--muted); white-space: nowrap; }
    .dz-mark { border-bottom: 1px dashed currentColor; }
    @media (hover: hover) and (pointer: fine) { .dz-mark:hover, .dz-send:hover { color: var(--ink); } }
    .dz-mark:focus-visible, .dz-send:focus-visible { outline: 1px solid var(--ink); outline-offset: 2px; }
    .dz-field { outline: 0; transition: border-color 120ms ease-out; }
    .dz-field:focus { border-bottom-color: var(--ink); }
    .dz-send { color: var(--ink); padding: 0 calc(var(--u) / 2); border: 1px solid var(--ink); }
    .dz-send[disabled] { opacity: 0.4; cursor: default; }
    .dz-row { display: flex; align-items: center; gap: calc(var(--u) / 2); min-height: calc(2 * var(--u)); }
    .dz-field { flex: 1 1 calc(8 * var(--u)); min-width: 0; box-sizing: border-box; height: var(--u); margin: 0; padding: 0; border: 0; border-bottom: 1px solid var(--rule); border-radius: 0; background: transparent; color: var(--ink); font-family: "Inter Arrows", var(--sans); font-size: calc(15px * var(--ds-sf, 1)); line-height: var(--u); }
    .dz-field.dz-short { flex: 0 1 calc(12 * var(--u)); }
    .dz-who { display: none; }
    .dz-talk[data-writing] .dz-who { display: flex; }
    .dz-said { flex: 1 0 100%; font-family: "Inter Arrows", var(--sans); font-size: calc(13px * var(--ds-sf, 1)); line-height: var(--u); color: var(--muted); }
    .dz-said:empty { display: none; }
    .dz-said[data-state="checking"]::before { content: ""; display: inline-block; box-sizing: border-box; width: calc(var(--u) / 2); height: calc(var(--u) / 2); margin-right: calc(var(--u) / 4); vertical-align: -0.1em; border: 1px solid currentColor; border-top-color: transparent; border-radius: 50%; animation: dz-turn 700ms linear infinite; }
    .dz-said[data-state="rejected"] { color: var(--ink); }
    @keyframes dz-turn { to { rotate: 1turn; } }
    @media (prefers-reduced-motion: reduce) { .dz-said[data-state="checking"]::before { animation: none; border-top-color: currentColor; } }
    .dz-band { margin-top: calc(2 * var(--u)); padding: var(--u) 0 calc(3 * var(--u)); }
    .dz-band > * { max-width: calc(30 * var(--u)); }
    .dz-comments { list-style: none; margin: var(--u) 0 calc(2 * var(--u)); padding: 0; font-family: "Inter Arrows", var(--sans); font-size: calc(15px * var(--ds-sf, 1)); line-height: var(--u); }
    .dz-comments li { display: grid; grid-template-columns: calc(2 * var(--u)) minmax(0, 1fr); column-gap: var(--u); padding: var(--u) 0; box-shadow: inset 0 -1px 0 var(--rule); }
    .dz-comments li > * { grid-column: 2; }
    .dz-comments li > .dz-avatar { grid-column: 1; grid-row: 1 / span 2; }
    .dz-comments li.dz-none { display: block; color: var(--muted); }
    .dz-head { display: flex; align-items: baseline; gap: calc(var(--u) / 2); }
    .dz-head b { font-weight: 700; }
    .dz-head time { color: var(--muted); font-size: calc(13px * var(--ds-sf, 1)); }
    .dz-text { margin: 0; }
    .dz-reply { margin-left: auto; opacity: 0; }
    .dz-comments li:hover > .dz-head .dz-reply, .dz-reply:focus-visible { opacity: 1; }
    @media (hover: none) { .dz-reply { opacity: 1; } }
    .dz-replies { list-style: none; margin: var(--u) 0 0; padding: 0; }
    .dz-comments .dz-replies li { padding: 0 0 var(--u); box-shadow: none; }
    .dz-comments .dz-replies li:last-child { padding-bottom: 0; }
    .dz-avatar { all: unset; box-sizing: border-box; display: block; flex: none; width: calc(2 * var(--u)); height: calc(2 * var(--u)); }
    .dz-avatar svg { display: block; width: 100%; height: 100%; }
    button.dz-avatar { cursor: pointer; width: var(--u); height: var(--u); }
    button.dz-avatar:focus-visible { outline: 1px solid var(--ink); outline-offset: 2px; }
    .dz-talk { display: grid; row-gap: calc(var(--u) / 2); }
    .dz-ask { font-family: "Inter Arrows", var(--sans); font-size: calc(15px * var(--ds-sf, 1)); line-height: var(--u); color: var(--ink); margin: 0; }
    .dz-contact { margin: 0; }
    .dz-contact .dz-row { flex-direction: column; align-items: stretch; margin-top: calc(var(--u) / 2); }
    .dz-contact .dz-field { flex: none; width: 100%; }
    .dz-contact .dz-send { align-self: flex-start; }
    .dz-end { border-top: 1px solid var(--rule); padding-top: var(--u); }
    @media (max-width: 700px), (pointer: coarse) and (max-width: 960px) {
      .dz-who { flex-wrap: wrap; }
      .dz-who .dz-field.dz-short { flex: 1 1 calc(8 * var(--u)); }
      .dz-comments li { column-gap: calc(var(--u) / 2); }
    }
    @media (pointer: coarse) {
      .dz-field { height: calc(2 * var(--u)); padding-top: var(--u); font-size: max(16px, calc(15px * var(--ds-sf, 1))); }
      .dz-talk .dz-row { align-items: flex-end; }
      .dz-send, .dz-mark, button.dz-avatar { position: relative; -webkit-user-select: none; user-select: none; }
      .dz-send::after, .dz-mark::after, button.dz-avatar::after { content: ""; position: absolute; inset: calc(var(--u) / -2); }
      .dz-send:active, .dz-mark:active, button.dz-avatar:active { opacity: 0.55; }
    }
  `;

  const make = (tag, props = {}, ...children) => {
    const node = Object.assign(document.createElement(tag), props);
    node.append(...children);
    return node;
  };

  const call = async (path, body) => {
    try {
      const response = await fetch(api + path, body ? { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, lang }) } : undefined);
      return { code: response.status, ...(await response.json().catch(() => ({}))) };
    } catch {
      return { code: 0 };
    }
  };

  const said = result => {
    if (result.status === "published") return words.published;
    if (result.status === "held") return words.held;
    if (result.status === "received") return words.received;
    if (result.status === "rejected") return result.why ? `${words.rejected}: ${result.why}` : `${words.rejected}.`;
    if (result.code === 429) return words.tooMany;
    return words.failed;
  };

  const field = (name, placeholder, props = {}) => make("input", { className: "dz-field", name, placeholder, required: true, autocomplete: "off", enterKeyHint: "send", ...props });
  const sender = () => make("button", { className: "dz-send", type: "submit", textContent: words.send });

  const submitting = (form, path, read, done) => form.addEventListener("submit", async event => {
    event.preventDefault();
    const output = form.querySelector(".dz-said"), button = form.querySelector(".dz-send");
    button.disabled = true;
    output.dataset.state = "checking";
    output.textContent = words.checking;
    const result = await call(path, read());
    output.dataset.state = result.status ?? "failed";
    output.textContent = said(result);
    button.disabled = false;
    if (result.status) done?.(result);
  });

  const palette = ["dark-red-variant", "winning", "sharp", "hysteric", "lobelia", "viridian"];
  const freshSeed = () => crypto.getRandomValues(new Uint32Array(1))[0].toString(16).padStart(8, "0");
  const hashed = text => {
    let hash = 2166136261;
    for (const letter of text) hash = Math.imul(hash ^ letter.codePointAt(0), 16777619);
    return (hash >>> 0).toString(16).padStart(8, "0");
  };
  const drawn = seed => {
    const bits = parseInt(seed, 16), colour = `var(--ds-palette-${palette[bits % palette.length]})`;
    let cells = "";
    for (let y = 0; y < 5; y++) for (let x = 0; x < 3; x++) if ((bits >>> (3 + y * 3 + x)) & 1) cells += `<rect x="${x}" y="${y}" width="1" height="1"/>${x < 2 ? `<rect x="${4 - x}" y="${y}" width="1" height="1"/>` : ""}`;
    return `<svg viewBox="0 0 5 5" shape-rendering="crispEdges" aria-hidden="true" style="background: color-mix(in srgb, ${colour} 14%, transparent); fill: ${colour}">${cells}</svg>`;
  };
  const face = (seed, tag = "span", props = {}) => make(tag, { className: "dz-avatar", innerHTML: drawn(seed), ...props });
  const titles = ["Sleepy", "Grumpy", "Sneaky", "Captain", "Doctor", "Baron", "Tiny", "Turbo", "Lazy", "Fancy", "Wobbly", "Sir", "Cosmic", "Soggy", "Humble", "Suspicious"], things = ["Plugin", "Cache", "Widget", "Cron Job", "Shortcode", "Permalink", "Sidebar", "Cookie", "Pixel", "Backup", "Hamster", "Potato", "Pancake", "Walrus", "Noodle", "Database"];
  const nickname = seed => `${titles[parseInt(seed.slice(0, 2), 16) % titles.length]} ${things[parseInt(seed.slice(2, 4), 16) % things.length]}`;
  const faces = [], names = [];
  let mine = /^[0-9a-f]{8}$/.test(localStorage.getItem("dz-seed") ?? "") ? localStorage.getItem("dz-seed") : freshSeed();

  const threads = [];

  const paint = (comments = []) => {
    for (const { list, answer } of threads) {
      const row = (comment, top) => {
        const replies = top ? comments.filter(reply => reply.parent === comment.id) : [];
        return make("li", {}, face(comment.avatar || hashed(comment.name + comment.at)), make("div", { className: "dz-head" }, make("b", { textContent: comment.name || words.anonymous }), make("time", { textContent: new Date(comment.at).toLocaleDateString(lang, { day: "numeric", month: "short", year: "numeric" }) }), ...(top ? [make("button", { className: "dz-mark dz-reply", type: "button", textContent: words.reply, onclick: () => answer(comment) })] : [])), make("p", { className: "dz-text", textContent: comment.text }), ...(replies.length ? [make("ol", { className: "dz-replies" }, ...replies.map(reply => row(reply, false)))] : []));
      };
      list.replaceChildren(...(comments.length ? comments.filter(comment => !comment.parent).map(comment => row(comment, true)) : [make("li", { className: "dz-none", textContent: words.none })]));
    }
  };

  const load = async () => {
    const result = await call("/api/discussion");
    if (result.code === 200) paint(result.comments);
  };

  const contactForm = () => {
    const site = field("site", words.site, { maxLength: 200, inputMode: "url", autocapitalize: "none", spellcheck: false }), email = field("email", words.email, { type: "email", maxLength: 200, autocomplete: "email" });
    const form = make("form", { className: "dz-contact" }, make("p", { className: "dz-ask", textContent: words.ask }), make("div", { className: "dz-row" }, site, email, sender()), make("output", { className: "dz-said" }));
    submitting(form, "/api/contact", () => ({ site: site.value.trim(), email: email.value.trim() }), () => form.querySelector(".dz-row").remove());
    return form;
  };

  const start = () => {
    document.head.append(make("style", { textContent: css }));
    for (const area of lang === "en" ? document.querySelectorAll("#start, section.page.area[id]") : []) {
      const list = make("ol", { className: "dz-comments" });
      const me = face(mine, "button", { type: "button", title: words.fresh, ariaLabel: words.fresh });
      me.addEventListener("click", () => {
        mine = freshSeed();
        faces.forEach(node => (node.innerHTML = drawn(mine)));
        names.forEach(node => (node.placeholder = nickname(mine)));
      });
      faces.push(me);
      const name = field("name", nickname(mine), { className: "dz-field dz-short", required: false, maxLength: 60, autocomplete: "name", value: localStorage.getItem("dz-name") ?? "" }), mail = field("email", words.mail, { className: "dz-field dz-short", type: "email", required: false, maxLength: 200, autocomplete: "email", value: localStorage.getItem("dz-mail") ?? "" }), text = field("text", words.add, { maxLength: 600 });
      names.push(name);
      let replying = null;
      const answer = comment => {
        replying = replying?.id === comment?.id ? null : comment;
        text.placeholder = replying ? words.replyTo.replace("{name}", replying.name || words.anonymous) : words.add;
        if (replying) text.focus();
      };
      const form = make("form", { className: "dz-talk" }, make("div", { className: "dz-row" }, text, sender()), make("div", { className: "dz-row dz-who" }, me, name, mail), make("output", { className: "dz-said" }));
      text.addEventListener("input", () => form.toggleAttribute("data-writing", text.value.trim() !== ""));
      submitting(form, "/api/comments", () => ({ name: name.value.trim() || nickname(mine), text: text.value.trim(), avatar: mine, parent: replying?.id, email: mail.value.trim() }), result => {
        localStorage.setItem("dz-name", name.value.trim());
        localStorage.setItem("dz-mail", mail.value.trim());
        localStorage.setItem("dz-seed", mine);
        if (result.status === "rejected") return;
        text.value = "";
        form.removeAttribute("data-writing");
        answer(null);
        load();
      });
      threads.push({ list, answer });
      (area.querySelector(".sheet") ?? area).append(make("section", { className: "dz-band", ariaLabel: words.discussion }, make("p", { className: "label", textContent: words.discussion }), list, form));
    }
    document.querySelector("#future-proof .side")?.append(make("div", { className: "dz-end" }, contactForm()));
    paint();
    if (threads.length) load();
  };

  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", start, { once: true }) : start();
})();
