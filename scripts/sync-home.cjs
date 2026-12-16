// Keep the initial layout independent of deferred scripts. No build step at deploy time.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const escape = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

function syncHome(html) {
  const window = {};
  vm.runInNewContext(fs.readFileSync(path.join(root, "config.js"), "utf8"), { window });
  const { i18n, links } = window.SITE_CONFIG;
  const localized = render => ["en", "zh", "ja"].map(lang =>
    `<span data-initial-lang="${lang}">${render(i18n[lang])}</span>`).join("");
  const tags = localized(loc => loc.tags.map(text => `<span class="tag"># ${escape(text)}</span>`).join(""));
  const cards = links.map(item => {
    const copy = item.type === "copy";
    const tag = copy ? "button" : "a";
    const attrs = copy ? 'type="button" disabled' :
      `href="${escape(item.url)}" target="_blank" rel="noopener noreferrer"`;
    return `        <${tag} class="link-card" data-accent="${escape(item.accent || "sakura")}" ${attrs}>
          <span class="link-icon" aria-hidden="true"></span>
          <span class="link-body">
            <span class="link-name">${escape(item.name)}</span>
            <span class="link-desc">${localized(loc => escape(loc.linksDesc[item.id] || item.desc || ""))}</span>
          </span>
          <span class="link-arrow" aria-hidden="true">${copy ? "⧉" : "↗"}</span>
        </${tag}>`;
  }).join("\n");
  const eol = html.includes("\r\n") ? "\r\n" : "\n";
  for (const [id, content] of [
    ["profile-bio", localized(loc => escape(loc.bio))],
    ["profile-tags", tags],
    ["links-grid", "\n" + cards + "\n      "]
  ]) {
    const pattern = new RegExp('(<(p|div) id="' + id + '"[^>]*>)[\\s\\S]*?(</\\2>)');
    if (!pattern.test(html)) throw Error("Missing homepage element " + id);
    html = html.replace(pattern, (_, start, tag, end) => start + content.replaceAll("\n", eol) + end);
  }
  if (html.includes('id="explore-title"')) {
    const { explore } = require("./home-explore.cjs");
    html = html.replace(/    <section class="section" aria-labelledby="explore-title">[\s\S]*?<\/section>/,
      () => explore().replaceAll("\n", eol));
  }
  return html;
}

if (require.main === module) {
  for (const name of ["index.html", "classic.html"]) {
    const page = path.join(root, name);
    fs.writeFileSync(page, syncHome(fs.readFileSync(page, "utf8")));
  }
}
module.exports = { syncHome };
