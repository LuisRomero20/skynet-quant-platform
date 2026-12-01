import { Flame } from "lucide-react";
import worldCup from "../../public/data/world_cup_2026_case_study.json";
import benchmark from "../../public/data/world_cup_2026_benchmark.json";

export default function WorldCup2026CaseStudy({ compact = false }: { compact?: boolean }) {
  const model = benchmark.world_cup_holdout.trained_model;
  const baseline = benchmark.world_cup_holdout.historical_priors;
  return (
    <section className="space-y-3 rounded-xl border border-indigo-900/50 bg-gradient-to-b from-[#131B2E] to-[#0A0F1D] p-5" aria-label="World Cup 2026 case study">
      <div className="flex items-center gap-2 text-indigo-300">
        <Flame className="h-4 w-4" aria-hidden="true" />
        <span className="text-xs font-bold uppercase tracking-wider">Retrospective case study</span>
      </div>
      <h3 className="text-lg font-black text-white">FIFA World Cup 2026</h3>
      <p className="text-xs leading-relaxed text-slate-300">
        {worldCup.counts.total} matches across {worldCup.counts.teams} teams. Teams, final scores and shootouts were reconciled with FIFA reports. This is not a FIFA certification.
      </p>
      <dl className="grid grid-cols-2 gap-3 border-t border-indigo-950 pt-3">
        <div><dt className="text-[11px] text-slate-400">90-minute accuracy</dt><dd className="text-xl font-black text-cyan-300">{(100 * model.accuracy).toFixed(2)}%</dd></div>
        <div><dt className="text-[11px] text-slate-400">Multiclass Brier</dt><dd className="text-xl font-black text-indigo-300">{model.multiclass_brier.toFixed(4)}</dd></div>
      </dl>
      <p className="text-xs leading-relaxed text-slate-300">
        Logistic regression using Elo and recent form, trained on {benchmark.training_rows.toLocaleString("en-US")} historical matches before June 11. {model.correct}/{model.n} correct vs. {baseline.correct}/{baseline.n} for historical outcome frequencies. No World Cup results used to fit or select the model.
      </p>
      <p className="text-[11px] leading-relaxed text-slate-400">Backtest, not a forecast issued at the time. Training history has not been independently verified match by match.</p>
      {!compact && (
        <>
          <div className="flex flex-wrap gap-3 text-xs">
            <a className="text-cyan-300 underline" href={worldCup.sources.fifa.group} target="_blank" rel="noreferrer">FIFA group-stage reports</a>
            <a className="text-cyan-300 underline" href={worldCup.sources.fifa.knockout} target="_blank" rel="noreferrer">FIFA knockout reports</a>
            <a className="text-cyan-300 underline" href="/data/world_cup_2026_case_study.json">Match data and provenance</a>
            <a className="text-cyan-300 underline" href="/data/world_cup_2026_benchmark.json">Evaluation details</a>
          </div>
          <details className="rounded-lg border border-slate-700 p-3">
            <summary className="cursor-pointer text-sm font-semibold text-white">Explore all {worldCup.counts.total} matches</summary>
            <div className="mt-3 max-h-96 overflow-auto">
              <table className="w-full min-w-[500px] text-left text-xs text-slate-300">
                <caption className="sr-only">World Cup 2026 results at 90 minutes, after extra time and in shootouts</caption>
                <thead className="sticky top-0 bg-[#0A1020] text-slate-200"><tr>{["Local date","Match","90 min","After extra time","Shootout"].map((x) => <th key={x} scope="col" className="px-2 py-2">{x}</th>)}</tr></thead>
                <tbody className="divide-y divide-slate-800">{worldCup.matches.map((m) => <tr key={m.match_id}>
                  <td className="px-2 py-2 whitespace-nowrap"><time dateTime={m.date_local}>{m.date_local}</time></td>
                  <td className="px-2 py-2"><a href={m.official_report_hub} target="_blank" rel="noreferrer" className="hover:underline">{m.home} vs {m.away}</a></td>
                  <td className="px-2 py-2">{m.score_90.join("–")}</td>
                  <td className="px-2 py-2">{m.score_after_extra_time?.join("–") ?? "—"}</td>
                  <td className="px-2 py-2">{m.penalties?.join("–") ?? "—"}</td>
                </tr>)}</tbody>
              </table>
            </div>
          </details>
        </>
      )}
    </section>
  );
}
