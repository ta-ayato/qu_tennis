document.addEventListener("DOMContentLoaded", async () => {
  const resultsMenuContainer = document.getElementById("results_menu");
  const yearMenuContainer = document.getElementById("year_menu");

  const response = await fetch("./results_top.html");
  const text = await response.text();
  const parser = new DOMParser();
  const doc = parser.parseFromString(text, "text/html");

  const topYears = Array.from(doc.querySelectorAll(".year_result a")).map(a => ({
    text: a.textContent.trim(),
    href: a.getAttribute("href")
  }));

  const selectedYear = typeof currentYear !== "undefined" ? currentYear : "";

  resultsMenuContainer.innerHTML = `
    <section class="results_menu">
      <p class="year_selected">${selectedYear ? selectedYear + ":" : ""}</p>
      <li class="category" onclick="dantaiButton()">団体戦試合結果</li>
      <li class="category" onclick="kojinButton()">個人戦試合結果</li>
    </section>
  `;

  yearMenuContainer.innerHTML = `
    <section class="year_menu">
      ${topYears.map(y => `<li class="year"><a href="${y.href}">${y.text}</a></li>`).join("\n")}
    </section>
  `;
});

function dantaiButton() {
  const dantai = document.getElementById("dantai_title");
  if (dantai) {
    dantai.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}
function kojinButton() {
  const kojin = document.getElementById("kojin_title");
  if (kojin) {
    kojin.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}
