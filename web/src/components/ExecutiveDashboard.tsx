"use client";

import React from "react";
import WorldCup2026CaseStudy from "./WorldCup2026CaseStudy";
import benchmark from "../../public/data/world_cup_2026_benchmark.json";
import {
  Activity,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Database,
  Globe2,
  ShieldAlert,
  Sparkles,
  TrendingUp,
} from "lucide-react";

interface ExecutiveDashboardProps {
  summary: any;
  matches: any[];
  rankings: any[];
  setActiveTab: (tab: string) => void;
}

export default function ExecutiveDashboard({
  summary,
  matches,
  rankings,
  setActiveTab,
}: ExecutiveDashboardProps) {
  const kpis = summary?.kpis || {};
  const audited = benchmark.world_cup_holdout.trained_model;
  const baseline = benchmark.world_cup_holdout.historical_priors;

  const topRanked = rankings?.slice(0, 8) || [];
  const recentFeed = matches?.slice(0, 6) || [];

  return (
    <div className="space-y-8 py-6">
      {/* Hero Welcome / Mission Statement */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-gradient-to-r from-slate-900/90 via-[#0E1726]/80 to-[#080C14] p-6 sm:p-8">
        <div className="absolute right-0 top-0 -mt-10 -mr-10 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="relative z-10 max-w-3xl">
          <div className="inline-flex items-center space-x-2 rounded-full border border-cyan-800/50 bg-cyan-950/40 px-3 py-1 text-xs font-semibold text-cyan-300">
            <Sparkles className="h-3.5 w-3.5 text-cyan-400" />
            <span>Sports Data Engineering &amp; Quantitative Analytics</span>
          </div>
          <h2 className="mt-3 text-2xl font-black tracking-tight text-white sm:text-3xl">
            Executive Quantitative Intelligence
          </h2>
          <p className="mt-2 text-sm text-slate-300 sm:text-base leading-relaxed">
            Explore the 2026 World Cup through reconciled match data, frozen pre-tournament Elo ratings, and retrospective 90-minute probabilities.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={() => setActiveTab("match-intel")}
              className="inline-flex items-center space-x-2 rounded-lg bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-cyan-400 shadow-[0_0_15px_-3px_rgba(0,242,254,0.4)]"
            >
              <span>Explore Match Intelligence</span>
              <ArrowUpRight className="h-4 w-4" />
            </button>
            <button
              onClick={() => setActiveTab("performance")}
              className="inline-flex items-center space-x-2 rounded-lg border border-slate-700 bg-slate-900/80 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-800"
            >
              <span>View Scientific Benchmarks</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: Accuracy */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">World Cup accuracy</span>
            <Award className="h-4 w-4 text-cyan-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {(audited.accuracy * 100).toFixed(2)}%
          </div>
          <div className="mt-2 flex items-center text-xs text-emerald-400 font-medium">
            <span className="font-bold">{audited.correct}/{audited.n}</span>
            <span className="ml-1 text-slate-400">vs {baseline.correct}/{baseline.n} baseline</span>
          </div>
        </div>

        {/* Card 2: Brier Score */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Multi-Class Brier</span>
            <TrendingUp className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {audited.multiclass_brier.toFixed(4)}
          </div>
          <div className="mt-2 flex items-center text-xs text-emerald-400 font-medium">
            <span className="font-bold">{baseline.multiclass_brier.toFixed(4)}</span>
            <span className="ml-1 text-slate-400">baseline (lower is better)</span>
          </div>
        </div>

        {/* Card 3: Calibration Error */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">World Cup matches</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {kpis.official_world_cup_matches ?? audited.n}
          </div>
          <div className="mt-2 flex items-center text-xs text-slate-400 font-medium">
            <span>Scores reconciled to FIFA</span>
          </div>
        </div>

        {/* Card 4: Historical Dataset */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Training matches</span>
            <Database className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 text-3xl font-black text-white">
            {(kpis.training_rows ?? benchmark.training_rows).toLocaleString()}
          </div>
          <div className="mt-2 flex items-center text-xs text-slate-400 font-medium">
            <span>Before June 11, 2026</span>
          </div>
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Left Column: Recent Matches Live Feed (2/3 width) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Activity className="h-4 w-4 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Retrospective model vs 90-minute results</h3>
            </div>
            <button
              onClick={() => setActiveTab("historical")}
              className="text-xs font-semibold text-cyan-400 hover:text-cyan-300"
            >
              Explore all 104 matches →
            </button>
          </div>

          <div className="space-y-3">
            {recentFeed.map((m: any) => {
              const wasCorrect = m.was_correct;
              return (
                <div
                  key={m.match_id}
                  className="rounded-xl border border-slate-800 bg-[#0E1524]/70 p-4 transition hover:border-slate-700"
                >
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span className="font-mono">{m.date} · {m.tournament}</span>
                    <span
                      className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wider ${
                        wasCorrect
                          ? "bg-emerald-950/70 text-emerald-300 border border-emerald-800/40"
                          : "bg-rose-950/70 text-rose-300 border border-rose-800/40"
                      }`}
                    >
                      {wasCorrect ? "HIT · PREDICTION ACCURATE" : "MISS · UPSET OUTCOME"}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-12 items-center gap-2">
                    {/* Home Team */}
                    <div className="col-span-5 flex items-center justify-between pr-2">
                      <div className="flex items-center space-x-2 truncate">
                        <span className="text-xl">{m.home.flag}</span>
                        <span className="font-semibold text-white truncate text-sm">{m.home.name}</span>
                      </div>
                      <span className="text-lg font-black text-white">{m.home.score}</span>
                    </div>

                    {/* Middle: VS & Probabilities */}
                    <div className="col-span-2 text-center">
                      <span className="rounded bg-slate-800/80 px-2 py-0.5 text-[10px] font-mono font-bold text-slate-400">
                        FT
                      </span>
                    </div>

                    {/* Away Team */}
                    <div className="col-span-5 flex items-center justify-between pl-2">
                      <span className="text-lg font-black text-white">{m.away.score}</span>
                      <div className="flex items-center space-x-2 truncate">
                        <span className="font-semibold text-white truncate text-sm">{m.away.name}</span>
                        <span className="text-xl">{m.away.flag}</span>
                      </div>
                    </div>
                  </div>

                  {/* Probability Bar */}
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                      <span>Home {(m.home.prob_win * 100).toFixed(0)}%</span>
                      <span>Draw {(m.prob_draw * 100).toFixed(0)}%</span>
                      <span>Away {(m.away.prob_win * 100).toFixed(0)}%</span>
                    </div>
                    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                      <div style={{ width: `${m.home.prob_win * 100}%` }} className="bg-cyan-500" />
                      <div style={{ width: `${m.prob_draw * 100}%` }} className="bg-slate-500" />
                      <div style={{ width: `${m.away.prob_win * 100}%` }} className="bg-indigo-500" />
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-800/60 pt-2 text-[11px] text-slate-400"><span>Scores and probabilities refer to 90 minutes.</span><a className="text-cyan-300 underline" href={m.source} target="_blank" rel="noreferrer">FIFA report hub</a></div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Elo Top Rankings & Case Study Card (1/3 width) */}
        <div className="space-y-6">
          <WorldCup2026CaseStudy compact />

          {/* Top National Teams Elo Leaderboard */}
          <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Globe2 className="h-4 w-4 text-cyan-400" />
                <h4 className="text-sm font-bold text-white">World Cup teams · frozen Elo</h4>
              </div>
              <span className="text-[10px] font-mono text-slate-400">POINT-IN-TIME</span>
            </div>

            <div className="mt-3 divide-y divide-slate-800/60">
              {topRanked.map((team: any) => (
                <div key={team.code} className="flex items-center justify-between py-2 text-xs">
                  <div className="flex items-center space-x-2.5">
                    <span className="w-4 font-mono font-bold text-slate-500 text-[11px]">#{team.rank}</span>
                    <span className="text-base">{team.flag}</span>
                    <span className="font-semibold text-slate-200">{team.name_es}</span>
                  </div>
                  <span className="font-mono font-bold text-cyan-400">{team.elo.toFixed(1)}</span>
                </div>
              ))}
            </div>

            <button
              onClick={() => setActiveTab("match-intel")}
              className="mt-4 w-full rounded-lg border border-slate-800 bg-slate-900/60 py-2 text-center text-xs font-semibold text-slate-300 hover:bg-slate-800 hover:text-white"
            >
              Compare National Teams →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
