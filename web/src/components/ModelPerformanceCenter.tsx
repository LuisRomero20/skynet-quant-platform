"use client";

import { Activity } from "lucide-react";
import reference from "../../public/data/world_cup_2026_benchmark.json";

type Result = typeof reference.world_cup_holdout.trained_model;
const descriptions = {
  trained_model: "Logistic regression · Elo + recent form",
  historical_priors: "Historical outcome frequencies",
  uniform: "Uniform probabilities",
};

export default function ModelPerformanceCenter({ benchmarks }: { benchmarks?: typeof reference | null }) {
  const report = benchmarks?.world_cup_holdout ? benchmarks : reference;
  return (
    <section className="space-y-6 py-6" aria-labelledby="model-performance">
      <div>
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-300"><Activity className="h-4 w-4" aria-hidden="true" /> Reproducible evaluation</p>
        <h2 id="model-performance" className="mt-2 text-2xl font-black text-white">Model Performance Center</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-400">The World Cup is a separate 104-match holdout. Accuracy is measured at 90 minutes plus added time. Extra time and shootouts do not change the model outcome.</p>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-800 bg-[#0E1524]">
        <table className="w-full min-w-[500px] text-left text-sm">
          <caption className="px-4 py-3 text-left text-xs font-semibold text-slate-300">World Cup 2026 · 104 matches not used to select or fit the model</caption>
          <thead className="border-y border-slate-800 text-xs text-slate-300"><tr>{["Model", "Correct", "Accuracy", "Brier ↓", "Log loss ↓"].map((x) => <th scope="col" key={x} className="px-4 py-3">{x}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-800 text-slate-200">
            {Object.entries(report.world_cup_holdout).map(([name, row]) => {
              const m = row as Result;
              return <tr key={name}>
                <th scope="row" className="px-4 py-3 font-semibold text-cyan-200">{descriptions[name as keyof typeof descriptions]}</th>
                <td className="px-4 py-3">{m.correct}/{m.n}</td>
                <td className="px-4 py-3">{(m.accuracy * 100).toFixed(2)}%</td>
                <td className="px-4 py-3">{m.multiclass_brier.toFixed(4)}</td>
                <td className="px-4 py-3">{m.log_loss.toFixed(4)}</td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <article className="rounded-xl border border-slate-800 bg-[#0E1524] p-4">
          <h3 className="font-bold text-white">Model selection, 2022–2024</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">Logistic regression was chosen before looking at the World Cup. It had lower development log loss than Random Forest ({report.development.logistic_elo_form.log_loss.toFixed(4)} vs. {report.development.random_forest_elo_form.log_loss.toFixed(4)}).</p>
        </article>
        <article className="rounded-xl border border-slate-800 bg-[#0E1524] p-4">
          <h3 className="font-bold text-white">Data boundary</h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">The final fit used {report.training_rows.toLocaleString("en-US")} historical matches, with ratings and recent form frozen through {report.last_historical_outcome}. The historical training archive was not audited match by match; this is not a FIFA-approved evaluation.</p>
        </article>
      </div>
      <a href="/data/world_cup_2026_benchmark.json" className="text-sm text-cyan-300 underline">Download the evaluation report</a>
    </section>
  );
}
