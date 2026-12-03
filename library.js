// library.js — source catalogue for the math study site
(function () {
  let catalogue = [];
  let papers = [];
  let topicTree = [];
  let currentPage = 1;
  const pageSize = 25;

  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, ch => ({
    "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"
  }[ch]));

  document.addEventListener("DOMContentLoaded", async () => {
    const searchBtn = document.getElementById("source-search-btn");
    const prevBtn = document.getElementById("source-prev");
    const nextBtn = document.getElementById("source-next");
    if (!searchBtn) return;

    searchBtn.addEventListener("click", () => { currentPage = 1; renderQuestions(); });
    prevBtn.addEventListener("click", () => { if (currentPage > 1) { currentPage--; renderQuestions(); } });
    nextBtn.addEventListener("click", () => {
      const pages = Math.max(1, Math.ceil(filteredQuestions().length / pageSize));
      if (currentPage < pages) { currentPage++; renderQuestions(); }
    });
    document.getElementById("source-search").addEventListener("keydown", e => {
      if (e.key === "Enter") { currentPage = 1; renderQuestions(); }
    });
    document.getElementById("source-kind").addEventListener("change", () => {
      currentPage = 1; renderQuestions();
    });

    try {
      const [cRes, pRes, tRes] = await Promise.all([
        fetch("source-question-catalog.json"),
        fetch("source-papers.json"),
        fetch("topic-tree.json")
      ]);
      catalogue = cRes.ok ? await cRes.json() : [];
      papers = pRes.ok ? await pRes.json() : [];
      topicTree = tRes.ok ? await tRes.json() : [];
      renderTopics();
      renderPapers();
      renderQuestions();
    } catch (err) {
      document.getElementById("source-question-list").textContent =
        "题源索引加载失败。请确认 source-question-catalog.json 与 source-papers.json 已部署。";
    }
  });

  function filteredQuestions() {
    const term = (document.getElementById("source-search")?.value || "").trim().toLowerCase();
    const kind = document.getElementById("source-kind")?.value || "";
    return catalogue.filter(q => {
      const is200 = String(q.id || "").startsWith("source200-");
      if (kind === "source200" && !is200) return false;
      if (kind === "exam" && is200) return false;
      if (!term) return true;
      return [
        q.id, q.title, q.topic, q.knowledgePointName, (q.tags || []).join(" "),
        q.source, q.questionNo, q.answerKey, q.knowledgePointName
      ].join(" ").toLowerCase().includes(term);
    });
  }

  function renderQuestions() {
    const items = filteredQuestions();
    const pages = Math.max(1, Math.ceil(items.length / pageSize));
    currentPage = Math.min(currentPage, pages);
    const start = (currentPage - 1) * pageSize;
    const visible = items.slice(start, start + pageSize);

    document.getElementById("source-result-count").textContent = `（${items.length}条）`;
    document.getElementById("source-page-status").textContent = `${currentPage} / ${pages}`;
    document.getElementById("source-prev").disabled = currentPage <= 1;
    document.getElementById("source-next").disabled = currentPage >= pages;

    const host = document.getElementById("source-question-list");
    if (!visible.length) {
      host.innerHTML = "<p>没有找到符合条件的题源条目。</p>";
      return;
    }
    host.innerHTML = visible.map(q => {
      const tags = [q.knowledgePointName, q.topic, ...(q.tags || [])].filter(Boolean).filter((v, i, a) => a.indexOf(v) === i).map(esc).join(" · ");
      const answer = q.answerKey ? `答案索引：${esc(q.answerKey)}` : "答案请在对应试卷解析中核对";
      const snippet = q.questionTextExtract && q.textDisplayApproved === true ? `<p class="source-extract">${esc(q.questionTextExtract.slice(0, 260))}${q.questionTextExtract.length > 260 ? "…" : ""}</p>` : "";
      const status = q.playableStatus ? `<small class="source-review-status">${esc(q.playableStatus)}</small>` : "";
      return `<article class="source-row">
        <div class="source-row-head"><strong>${esc(q.title)}</strong><span>${esc(q.section || "题源")}</span></div>
        <p>${tags || "综合题 / 待核验分类"}</p>
        ${snippet}
        <small>${esc(q.source || "")} · 原题页 ${esc(q.sourcePage ?? "—")} · ${answer}</small>
        ${status}
      </article>`;
    }).join("");
  }

  function renderTopics() {
    const host = document.getElementById("topic-tree-container");
    if (!host) return;
    host.innerHTML = topicTree.map(topic => `
      <details class="topic-node">
        <summary>${esc(topic.name)}</summary>
        <ul>${(topic.children || []).map(child => `<li>${esc(child)}</li>`).join("")}</ul>
      </details>
    `).join("");
  }

  function renderPapers() {
    const host = document.getElementById("source-paper-list");
    if (!host) return;
    host.innerHTML = papers.map(p => {
      const isExternal = Boolean(p.sourceUrl);
      const link = isExternal
        ? `<a href="${esc(p.sourceUrl)}" target="_blank" rel="noopener noreferrer">打开真题来源</a>`
        : `<span class="private-source">原卷待接入私有存储</span>`;
      const count = p.questionCount ? `${esc(p.questionCount)}题` : "教材层";
      const detail = [p.questionPages, p.answerPages].filter(Boolean).map(esc).join(" · ");
      return `<article class="source-paper">
        <div class="source-row-head"><strong>${esc(p.title)}</strong><span>${count}</span></div>
        <p>${detail || esc(p.accessMode || "")}</p>
        <small>${esc(p.integrationStatus || p.copyrightNote || "")}</small>
        <div>${link}</div>
      </article>`;
    }).join("");
  }
})();
