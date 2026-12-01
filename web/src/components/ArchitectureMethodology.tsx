"use client";

import React from "react";
import WorldCup2026CaseStudy from "./WorldCup2026CaseStudy";
import { ArrowDown, BookOpen, Code2, Cpu, Database, FileJson, Layers, LayoutDashboard, ShieldAlert, ShieldCheck } from "lucide-react";

export default function ArchitectureMethodology() {
  return (
    <div className="space-y-8 py-6">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-2 text-cyan-400">
          <Layers className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Engineering Architecture &amp; Theory</span>
        </div>
        <h2 className="text-2xl font-black text-white">System Architecture &amp; Methodology</h2>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Comprehensive technical specification of the decoupled data engineering pipeline, point-in-time
          feature formulation, mathematical probability invariants, and scientific validation design.
        </p>
      </div>

      {/* Architecture Topology Card */}
      <section aria-labelledby="topology-title" className="rounded-xl border border-slate-800 bg-[#0E1524] p-4 shadow-sm sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Cpu aria-hidden="true" className="h-4 w-4 shrink-0 text-cyan-400" />
              <h3 id="topology-title" className="text-base font-bold text-white">Decoupled Full-Stack Architecture</h3>
            </div>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-400">
              Offline Python processing prepares the data. Next.js serves the exported World Cup and historical snapshots without running the models on each visit.
            </p>
          </div>
          <span className="rounded-full border border-cyan-400/25 bg-cyan-400/10 px-3 py-1 text-xs font-semibold text-cyan-200">World Cup 2026</span>
        </div>

        <div className="mt-5 space-y-3">
          <div className="rounded-lg border border-slate-700/80 bg-[#0A1020] p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-indigo-300">Offline · Python batch</p>
            <ol className="grid gap-2 lg:grid-cols-3" aria-label="Offline data processing">
              <li className="rounded-lg border border-indigo-400/20 bg-indigo-400/5 px-3 py-3">
                <div className="flex items-center gap-2 text-indigo-200"><Database aria-hidden="true" className="h-4 w-4 shrink-0" /><h4 className="text-sm font-semibold">01 · Data preparation</h4></div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">Reconcile World Cup results against FIFA, and rebuild Elo and recent form from earlier matches.</p>
              </li>
              <li className="rounded-lg border border-indigo-400/20 bg-indigo-400/5 px-3 py-3">
                <div className="flex items-center gap-2 text-indigo-200"><ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0" /><h4 className="text-sm font-semibold">02 · Quality &amp; models</h4></div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">Select logistic regression or Random Forest on earlier validation data by log loss, then evaluate the selected model on all 104 World Cup matches.</p>
              </li>
              <li className="rounded-lg border border-indigo-400/20 bg-indigo-400/5 px-3 py-3">
                <div className="flex items-center gap-2 text-indigo-200"><FileJson aria-hidden="true" className="h-4 w-4 shrink-0" /><h4 className="text-sm font-semibold">03 · Export</h4></div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">Export verified fixtures, retrospective probabilities and the evaluation report as JSON.</p>
                <code className="mt-2 block break-all text-[11px] text-indigo-200">scripts/export_worldcup2026_verified_web.py</code>
              </li>
            </ol>
          </div>

          <div className="flex flex-col gap-1 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-cyan-200"><ArrowDown aria-hidden="true" className="h-4 w-4 shrink-0" /> Exported JSON is the handoff</div>
            <p className="text-xs leading-relaxed text-slate-300"><code>data/verified</code> → <code>web/public/data</code></p>
          </div>

          <div className="rounded-lg border border-slate-700/80 bg-[#0A1020] p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-cyan-300">Online · Next.js web</p>
            <ol start={4} className="grid gap-2 lg:grid-cols-2" aria-label="Web serving and exploration">
              <li className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-3">
                <div className="flex items-center gap-2 text-cyan-200"><Layers aria-hidden="true" className="h-4 w-4 shrink-0" /><h4 className="text-sm font-semibold">04 · Serve the snapshot</h4></div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">The UI reads bundled JSON. Read-only API routes expose the same source files.</p>
              </li>
              <li className="rounded-lg border border-cyan-400/20 bg-cyan-400/5 px-3 py-3">
                <div className="flex items-center gap-2 text-cyan-200"><LayoutDashboard aria-hidden="true" className="h-4 w-4 shrink-0" /><h4 className="text-sm font-semibold">05 · Explore the results</h4></div>
                <p className="mt-2 text-xs leading-relaxed text-slate-300">Browse match intelligence, rankings and model reports. The Probability Lab calculates scenarios in the browser.</p>
              </li>
            </ol>
          </div>
        </div>

        <p className="mt-4 border-t border-slate-800 pt-3 text-xs leading-relaxed text-slate-400">
          <strong className="text-slate-200">Runtime boundary:</strong> the web build does not query a database or retrain a model. The snapshot changes when new data files are published.
        </p>
      </section>

      {/* Mathematical Formulations Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Elo Formulation */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-2">
            <BookOpen className="h-4 w-4" />
            <h4 className="text-sm font-bold text-white">Dynamic Point-in-Time Elo Formulation</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Win expectancy \(W_e\) is computed with a \(+100\) home ground advantage (0 on neutral tournament venues):
          </p>
          <div className="rounded bg-slate-900/90 p-3 font-mono text-xs text-cyan-300 border border-slate-800">
            W_e = 1 / (10^(-dr / 400) + 1)<br />
            dr = (Elo_Home + Home_Advantage) - Elo_Away
          </div>
          <p className="text-xs text-slate-400">
            Rating updates enforce strict zero-sum conservation (Δ_Home + Δ_Away = 0) with tournament factors K in [20..60] and goal difference weighting G = (11 + |Δgoals|) / 8.
          </p>
        </div>

        {/* Bivariate Poisson & Dixon-Coles */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 space-y-3">
          <div className="flex items-center space-x-2 text-indigo-400 border-b border-slate-800 pb-2">
            <Code2 className="h-4 w-4" />
            <h4 className="text-sm font-bold text-white">Poisson Dixon-Coles Correlation</h4>
          </div>
          <p className="text-xs text-slate-300 leading-relaxed">
            Joint probability matrix with low-score correlation adjustment τ(x, y):
          </p>
          <div className="rounded bg-slate-900/90 p-3 font-mono text-xs text-indigo-300 border border-slate-800">
            P(X=x, Y=y) = τ(x, y) · [λ_H^x e^(-λ_H) / x!] · [λ_A^y e^(-λ_A) / y!]<br />
            τ(0,0) = 1 - λ_H λ_A ρ,  τ(1,1) = 1 - ρ (with ρ = -0.06)
          </div>
          <p className="text-xs text-slate-400">
            Evaluated on an 11 × 11 grid with exact tail closure, guaranteeing sum(M_ij) = 1.0.
          </p>
        </div>
      </div>

      <WorldCup2026CaseStudy />

      {/* Scientific & Ethical Disclaimer */}
      <div className="rounded-xl border border-amber-900/30 bg-amber-950/10 p-5 space-y-2 text-xs text-slate-400">
        <div className="flex items-center space-x-2 text-amber-400 font-bold">
          <ShieldAlert className="h-4 w-4" />
          <span>Scientific &amp; Regulatory Notice</span>
        </div>
        <p>
          Skynet Quant is an enterprise quantitative sports data engineering and predictive modeling research platform.
          It does not provide gambling advice, guarantee future sports results, or execute automated betting operations.
          All probabilities and metrics reflect retrospective scientific evaluations on historical datasets.
        </p>
      </div>
    </div>
  );
}
