"use strict";
const form = document.querySelector("#scenario");
const status = document.querySelector("#status");
const figures = document.querySelector("#figures");
const [home, away] = [form.elements.local, form.elements.visitante];
const submit = form.querySelector("[type=submit]");
const buttons = [...document.querySelectorAll("[data-rates]")];
const percent = new Intl.NumberFormat("es-PE", { style: "percent", maximumFractionDigits: 1 });

let request = 0;
async function run() {
  const current = ++request;
  figures.hidden = true;
  submit.disabled = true;
  status.textContent = "Calculando con las tasas indicadas…";
  try {
    const params = new URLSearchParams({ local: home.value, visitante: away.value });
    const resp = await fetch(`/api/simular?${params}`);
    if (!resp.ok) throw Error("No se pudo calcular.");
    const result = await resp.json();
    if (current !== request) return;
    for (const key of ["local", "empate", "visitante"]) {
      document.querySelector(`#p-${key}`).value = result.probabilidades[key];
      document.querySelector(`#v-${key}`).textContent = percent.format(result.probabilidades[key]);
    }
    const scores = result.marcadores.map(score => {
      const row = document.createElement("li");
      const title = document.createElement("strong");
      const prob = document.createElement("small");
      title.textContent = `${score.local} : ${score.visitante}`;
      prob.textContent = percent.format(score.probabilidad);
      row.append(title, prob);
      return row;
    });
    document.querySelector("#scores").replaceChildren(...scores);
    status.textContent = `Tasas simuladas: local ${result.supuestos.local}, visitante ${result.supuestos.visitante}.`;
    figures.hidden = false;
  } catch {
    if (current === request) status.textContent = "No se pudo calcular. Revisa los valores e inténtalo de nuevo.";
  } finally {
    if (current === request) submit.disabled = false;
  }
}

for (const button of buttons) {
  button.addEventListener("click", () => {
    [home.value, away.value] = button.dataset.rates.split("|");
    for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
    run();
  });
}
form.addEventListener("input", () => {
  request++;
  submit.disabled = false;
  for (const item of buttons) item.setAttribute("aria-pressed", "false");
  status.textContent = "Recalcula para ver el escenario modificado.";
  figures.hidden = true;
});
form.addEventListener("submit", event => {
  event.preventDefault();
  run();
});
run();
