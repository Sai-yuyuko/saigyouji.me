const { buildIndex } = require("./build-search-index.cjs");

function localized(en, zh, ja) {
  return ["en", "zh", "ja"].map((lang, i) =>
    `<span data-initial-lang="${lang}">${[en, zh, ja][i]}</span>`).join("");
}

function explore() {
  const records = buildIndex();
  const count = type => records.filter(row => row.type === type).length;
  const works = count("work"), articles = count("article"), recipes = count("recipe");
  const total = count("travel"), visited = records.filter(row => row.status === "visited").length;
  const cards = [
    {
      page: "projects",
      title: localized("Selected Works", "作品与技术文章", "制作物と技術記事"),
      subtitle: localized(`${works} projects · ${articles} articles`, `${works} 个项目 · ${articles} 篇文章`, `プロジェクト ${works} 件 · 記事 ${articles} 本`),
      art: `<g transform="rotate(-8 100 60)">
        <rect opacity=".28" x="61" y="12" width="113" height="74" rx="9"/>
        <rect x="41" y="26" width="114" height="75" rx="9" fill="var(--surface)"/>
        <path opacity=".45" d="M42 45h112M52 36h2m5 0h2m5 0h2"/>
        <path d="m73 62-12 10 12 10m21-20 12 10-12 10M88 55 79 88" stroke-width="2.6"/>
        <path opacity=".6" d="M118 64h21m-21 9h13m-13 9h18"/>
      </g><path d="M24 36h10m-5-5v10m135 41h16m-8-8v16"/>`
    },
    {
      page: "arcade",
      title: localized("Rhythm Journey", "音游履历", "音ゲーの軌跡"),
      subtitle: "CHUNITHM · Arcaea · maimai",
      art: `<path opacity=".3" d="M31 109h138M44 114h27m62 0h17"/>
        <path fill="var(--wash)" d="M57 22 65 9h70l8 13zM54 69h92l10 15H44z"/>
        <path d="M59 22h82v47H59zM65 27h70v37H65zM44 84v6h112v-6M54 90l4 19h84l4-19"/>
        <path opacity=".55" d="M65 91l3 13h64l3-13M84 97h32M73 16h12m30 0h12"/>
        <path d="M54 28h-6l-4 5v35h10zM146 28h6l4 5v35h-10z"/>
        <g class="cabinet-lights" stroke="var(--sakura)">
          <path d="M49 35v22m102-22v22M90 16h5l3-4 4 8 3-4h5"/>
          <path stroke-width="2.4" d="M75 58h50M82 51h8m11-7h5m4 9h6"/>
        </g>
        <path opacity=".52" d="M72 63l19-31h18l19 31M91 63l6-31m12 31-6-31"/>
        <path d="M59 73h82l5 7H54zM69 73l-3 7m13-7-2 7m13-7-1 7m11-7v7m10-7 1 7m10-7 2 7m8-7 3 7"/>
        <path d="M22 46h12m-6-6v12m132-32h14m-7-7v14m4 42h8m-4-4v8"/>
        <path d="M28 83V68l10-3v6l-10 3" fill="var(--wash)"/><ellipse cx="24" cy="84" rx="4" ry="3"/>`
    },
    {
      page: "travel",
      title: localized("Across Japan", "全国行脚", "全国行脚"),
      subtitle: localized(`${visited} / ${total} prefectures`, `已到访 ${visited} / ${total} 个都道府县`, `${total} 都道府県のうち ${visited} か所を訪問`),
      progress: `<progress value="${visited}" max="${total}" aria-hidden="true"></progress>`,
      art: `<circle cx="119" cy="41" r="26" fill="currentColor" opacity=".14"/>
        <path opacity=".5" d="M12 78Q57 66 85 29h10q26 33 70 48M67 49l13-5 4 5 8-9 9 7 9-2M21 86h155m-129 7h48m22 0h39m-90 7h29m9 0h18"/>
        <path d="M96 44q33 6 68 0m-64 4q30 5 60 0m-55 11h50m-40-8-3 34m32-34 3 34m-17-34v8" stroke-width="2.8"/>
        <path d="M31 41q5-2 10 3 2-6 9-7m1-11q4-1 7 2 2-4 6-4"/>`
    },
    {
      page: "kitchen",
      title: localized("Kitchen", "白玉楼厨房", "白玉楼キッチン"),
      subtitle: localized(`${recipes} homemade recipes`, `${recipes} 道自制食谱`, `手作りレシピ ${recipes} 品`),
      art: `<g class="tea-steam" stroke="var(--cerulean)">
          <path d="M135 32c-8-8 7-10 0-19m11 17c-7-7 6-9 1-16m10 19c-5-6 5-8 2-13"/>
        </g>
        <path opacity=".48" d="M121 73c18 4 50 1 55-5 3-3-4-5-13-6m-39 16c19 3 40 0 46-5"/>
        <ellipse cx="144" cy="43" rx="26" ry="6" fill="var(--wash)"/>
        <path d="M118 43q1 14 11 23c6 5 24 5 30 0q10-9 11-23m0 5c20-9 16 13-7 14"/>
        <path opacity=".55" d="M124 46q20-6 40 0m-38 7q2 6 7 9"/>
        <path d="M35 78C7 84 11 98 56 102s81-4 78-15q-1-6-23-10M28 97q8 11 47 11t47-11" opacity=".6"/>
        <g fill="var(--wash)">
          <ellipse cx="74" cy="54" rx="39" ry="12"/>
          <path d="M35 54v8c0 16 78 16 78 0v-8M36 65q-3 3-2 8c1 16 80 16 80 0q1-5-2-8M36 76q-3 3-2 8c1 16 80 16 80 0q1-5-2-8"/>
        </g>
        <path d="M61 52l14-5 13 5-14 5zM61 52v4l13 5 14-5v-4m-14 5v4" fill="var(--sakura-soft)"/>
        <path stroke="var(--cerulean)" d="M46 54q2-4 11-5m36 3q13 6 3 10c-6 2-1 14-7 14s0-10-8-10"/>
        <path d="M34 31h12m-6-6v12m43-14h8m-4-4v8m65 67h12m-6-6v12"/>`
    }
  ];
  return `    <section class="section" aria-labelledby="explore-title">
      <div class="section-head">
        <span class="section-eyebrow">01 / EXPLORE</span>
        <h2 class="section-title" id="explore-title">${localized("Explore Hakugyokurou", "探索白玉楼", "白玉楼を巡る")}</h2>
      </div>
      <div class="explore-grid">
${cards.map(card => `        <a class="card explore-card" href="./${card.page}.html">
          <svg class="explore-art" aria-hidden="true" viewBox="0 0 200 120" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${card.art}</svg>
          <div class="explore-copy">
            <h3>${card.title}<span aria-hidden="true">→</span></h3>
            <div>${card.subtitle}</div>
            ${card.progress || ""}
          </div>
        </a>`).join("\n")}
      </div>
    </section>`.replace(/[ \t]+$/gm, "");
}

module.exports = { explore };
