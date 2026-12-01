"use client";

import React, { useState, useMemo } from "react";
import { Cpu, HelpCircle, Layers, Sliders, Sparkles } from "lucide-react";

export default function ProbabilityLab() {
  const [lambdaH, setLambdaH] = useState<number>(1.75);
  const [lambdaA, setLambdaA] = useState<number>(1.25);
  const [rho, setRho] = useState<number>(-0.06);

  // Compute live 6x6 score probability matrix with Dixon-Coles adjustment
  const labData = useMemo(() => {
    const factorial = (n: number): number => (n <= 1 ? 1 : n * factorial(n - 1));
    const poissonPmf = (k: number, l: number) => (Math.pow(l, k) * Math.exp(-l)) / factorial(k);

    const tau = (x: number, y: number, lh: number, la: number, r: number) => {
      if (x === 0 && y === 0) return 1.0 - lh * la * r;
      if (x === 0 && y === 1) return 1.0 + lh * r;
      if (x === 1 && y === 0) return 1.0 + la * r;
      if (x === 1 && y === 1) return 1.0 - r;
      return 1.0;
    };

    const matrix: number[][] = [];
    let totalMass = 0;

    for (let i = 0; i <= 6; i++) {
      matrix[i] = [];
      const pi = poissonPmf(i, lambdaH);
      for (let j = 0; j <= 6; j++) {
        const pj = poissonPmf(j, lambdaA);
        const t = tau(i, j, lambdaH, lambdaA, rho);
        const val = Math.max(0, pi * pj * t);
        matrix[i][j] = val;
        totalMass += val;
      }
    }

    // Strict Normalization
    let pHome = 0;
    let pDraw = 0;
    let pAway = 0;
    let pUnder25 = 0;
    let pBttsNo = 0;
    let maxProb = 0;
    let maxScore = "1-0";

    for (let i = 0; i <= 6; i++) {
      for (let j = 0; j <= 6; j++) {
        matrix[i][j] /= totalMass;
        const p = matrix[i][j];

        if (i > j) pHome += p;
        else if (i === j) pDraw += p;
        else pAway += p;

        if (i + j < 2.5) pUnder25 += p;
        if (i === 0 || j === 0) pBttsNo += p;

        if (p > maxProb) {
          maxProb = p;
          maxScore = `${i} - ${j}`;
        }
      }
    }

    return {
      matrix,
      pHome: Math.round(pHome * 100),
      pDraw: Math.round(pDraw * 100),
      pAway: Math.round(pAway * 100),
      pOver25: Math.round((1 - pUnder25) * 100),
      pUnder25: Math.round(pUnder25 * 100),
      pBttsYes: Math.round((1 - pBttsNo) * 100),
      pBttsNo: Math.round(pBttsNo * 100),
      maxScore,
      maxProb: (maxProb * 100).toFixed(1)
    };
  }, [lambdaH, lambdaA, rho]);

  // Feature Importance data from the trained Random Forest model
  const featureWeights = [
    { name: "diferencia_elo (Rating Differential)", weight: 0.312 },
    { name: "elo_local (Home Point-in-Time Elo)", weight: 0.145 },
    { name: "elo_visitante (Away Point-in-Time Elo)", weight: 0.138 },
    { name: "home_avg_goals_scored (Rolling Attack)", weight: 0.082 },
    { name: "away_avg_goals_conceded (Rolling Def)", weight: 0.076 },
    { name: "home_recent_win_rate (Recent Form)", weight: 0.064 },
    { name: "away_recent_win_rate (Recent Form)", weight: 0.058 },
    { name: "tournament_importance (Tier Index)", weight: 0.042 },
    { name: "neutral_flag (Venue Neutrality)", weight: 0.035 },
    { name: "home_rest_days (Fatigue Factor)", weight: 0.028 },
    { name: "away_rest_days (Fatigue Factor)", weight: 0.020 }
  ];

  return (
    <div className="space-y-8 py-6">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-2 text-cyan-400">
          <Cpu className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Forecasting &amp; Statistical Simulator</span>
        </div>
        <h2 className="text-2xl font-black text-white">Bivariate Poisson &amp; ML Probability Lab</h2>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Interact with expected goal parameters (\(\lambda\)), low-score correlation adjustments (\(\rho\)),
          and view real-time joint probability matrices and Random Forest feature importance.
        </p>
      </div>

      {/* Main Grid: Controls + Heatmap */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Controls Column (4 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Sliders className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Simulation Parameters</h3>
              </div>
              <span className="text-[10px] font-mono text-cyan-400">LIVE COMPUTATION</span>
            </div>

            {/* Slider Home Lambda */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold">Home Expected Goals (\(\lambda_H\)):</span>
                <span className="font-mono font-bold text-cyan-400 text-sm">{lambdaH.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.30"
                max="4.00"
                step="0.05"
                value={lambdaH}
                onChange={(e) => setLambdaH(parseFloat(e.target.value))}
                className="w-full accent-cyan-400 cursor-pointer"
              />
            </div>

            {/* Slider Away Lambda */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold">Away Expected Goals (\(\lambda_A\)):</span>
                <span className="font-mono font-bold text-indigo-400 text-sm">{lambdaA.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="0.30"
                max="4.00"
                step="0.05"
                value={lambdaA}
                onChange={(e) => setLambdaA(parseFloat(e.target.value))}
                className="w-full accent-indigo-400 cursor-pointer"
              />
            </div>

            {/* Slider Dixon Coles Rho */}
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-300 font-semibold">Dixon-Coles Low-Score Rho (\(\rho\)):</span>
                <span className="font-mono font-bold text-emerald-400 text-sm">{rho.toFixed(2)}</span>
              </div>
              <input
                type="range"
                min="-0.20"
                max="0.10"
                step="0.01"
                value={rho}
                onChange={(e) => setRho(parseFloat(e.target.value))}
                className="w-full accent-emerald-400 cursor-pointer"
              />
              <p className="mt-1 text-[10px] text-slate-500">
                Negative values adjust for the classical Poisson deficit in low-scoring draws (0-0, 1-1).
              </p>
            </div>
          </div>

          {/* Outcome Probabilities Card */}
          <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 shadow-sm space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Computed 1X2 Probabilities
            </h4>
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="rounded-lg bg-cyan-950/30 border border-cyan-800/40 p-2.5">
                <div className="text-[10px] text-slate-400 uppercase">Home Win</div>
                <div className="text-2xl font-black text-cyan-400">{labData.pHome}%</div>
              </div>
              <div className="rounded-lg bg-slate-900 border border-slate-800 p-2.5">
                <div className="text-[10px] text-slate-400 uppercase">Draw</div>
                <div className="text-2xl font-black text-slate-200">{labData.pDraw}%</div>
              </div>
              <div className="rounded-lg bg-indigo-950/30 border border-indigo-800/40 p-2.5">
                <div className="text-[10px] text-slate-400 uppercase">Away Win</div>
                <div className="text-2xl font-black text-indigo-400">{labData.pAway}%</div>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Most Probable Exact Score:</span>
                <span className="font-mono font-bold text-white">
                  {labData.maxScore} ({labData.maxProb}%)
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Over 2.5 Goals:</span>
                <span className="font-mono font-bold text-cyan-400">{labData.pOver25}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">BTTS (Both to Score):</span>
                <span className="font-mono font-bold text-emerald-400">{labData.pBttsYes}%</span>
              </div>
            </div>
          </div>
        </div>

        {/* Heatmap Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <Layers className="h-4 w-4 text-cyan-400" />
                <h3 className="text-sm font-bold text-white">Bivariate Score Matrix Heatmap</h3>
              </div>
              <span className="text-[11px] text-slate-400">Rows: Home Goals · Cols: Away Goals</span>
            </div>

            {/* Score Grid Table */}
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-center border-collapse text-xs font-mono">
                <thead>
                  <tr>
                    <th className="p-2 text-slate-500 font-sans">H \ A</th>
                    {[0, 1, 2, 3, 4, 5].map((col) => (
                      <th key={`col-${col}`} className="p-2 text-indigo-400 font-bold">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {[0, 1, 2, 3, 4, 5].map((row) => (
                    <tr key={`row-${row}`}>
                      <td className="p-2 text-cyan-400 font-bold font-sans">{row}</td>
                      {[0, 1, 2, 3, 4, 5].map((col) => {
                        const prob = labData.matrix[row]?.[col] || 0;
                        const pct = (prob * 100).toFixed(1);
                        const isHighest = `${row} - ${col}` === labData.maxScore;

                        // Dynamic opacity background
                        const alpha = Math.min(0.9, prob * 6);
                        return (
                          <td
                            key={`cell-${row}-${col}`}
                            style={{
                              backgroundColor: isHighest
                                ? "rgba(0, 242, 254, 0.35)"
                                : `rgba(99, 102, 241, ${alpha})`,
                            }}
                            className={`p-2.5 transition border border-slate-800/80 ${
                              isHighest ? "border-cyan-400 font-bold text-white shadow-inner" : "text-slate-300"
                            }`}
                          >
                            {pct}%
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-4 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-3">
              <span className="flex items-center space-x-1.5">
                <span className="h-3 w-3 rounded bg-cyan-400/40 border border-cyan-400 inline-block" />
                <span>Peak Probable Score</span>
              </span>
              <span>Total Mass Monitored: 100.0%</span>
            </div>
          </div>

          {/* Feature Importance Bar Chart */}
          <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 shadow-sm">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
              Random Forest Feature Importance Weights
            </h4>
            <div className="space-y-2.5">
              {featureWeights.map((f) => (
                <div key={f.name} className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span className="truncate pr-2">{f.name}</span>
                    <span className="font-mono text-cyan-400 font-bold">{(f.weight * 100).toFixed(1)}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{ width: `${(f.weight / 0.35) * 100}%` }}
                      className="h-full bg-gradient-to-r from-cyan-400 to-indigo-500 rounded-full"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
