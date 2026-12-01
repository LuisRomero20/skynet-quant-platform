"use client";

import React, { useState, useMemo } from "react";
import {
  Compass,
  History,
  Shield,
  Swords,
  Target,
  Zap,
} from "lucide-react";

interface MatchIntelligenceProps {
  teams: any[];
}

export default function MatchIntelligence({ teams }: MatchIntelligenceProps) {
  const [homeCode, setHomeCode] = useState<string>("ESP");
  const [awayCode, setAwayCode] = useState<string>("GER");
  const [isNeutral, setIsNeutral] = useState<boolean>(false);

  const homeTeam = useMemo(() => teams?.find((t) => t.code === homeCode) || teams?.[0] || { code: "ESP", name_es: "España", flag: "🇪🇸", elo: 1965 }, [teams, homeCode]);
  const awayTeam = useMemo(() => teams?.find((t) => t.code === awayCode) || teams?.[1] || { code: "GER", name_es: "Alemania", flag: "🇩🇪", elo: 1726 }, [teams, awayCode]);

  // Point-in-time calculations
  const eloDiff = useMemo(() => {
    const rawDiff = homeTeam.elo - awayTeam.elo;
    return isNeutral ? rawDiff : rawDiff + 100;
  }, [homeTeam, awayTeam, isNeutral]);

  // Logistic win expectancy and Poisson simulated parameters
  const stats = useMemo(() => {
    const we = 1.0 / (1.0 + Math.pow(10, -eloDiff / 400));
    const pDraw = Math.max(0.15, Math.min(0.28, 0.26 * Math.exp(-Math.pow(eloDiff / 450, 2))));
    const pHome = Math.min(0.85, Math.max(0.08, we * (1 - pDraw)));
    const pAway = Math.max(0.05, 1.0 - (pHome + pDraw));

    // Expected goals lambda
    const lambdaHome = Math.max(0.4, Math.min(3.8, (isNeutral ? 1.35 : 1.55) * Math.pow(10, eloDiff / 800)));
    const lambdaAway = Math.max(0.3, Math.min(3.2, 1.20 * Math.pow(10, -eloDiff / 800)));

    // Over/Under 2.5 approximation
    const totalXg = lambdaHome + lambdaAway;
    const pOver25 = Math.min(0.85, Math.max(0.25, 1.0 - Math.exp(-totalXg) * (1 + totalXg + (totalXg * totalXg) / 2)));
    const pBtts = Math.min(0.80, Math.max(0.25, (1 - Math.exp(-lambdaHome)) * (1 - Math.exp(-lambdaAway))));

    return {
      pHome: Math.round(pHome * 100),
      pDraw: Math.round(pDraw * 100),
      pAway: Math.round(pAway * 100),
      lambdaHome: lambdaHome.toFixed(2),
      lambdaAway: lambdaAway.toFixed(2),
      pOver25: Math.round(pOver25 * 100),
      pUnder25: Math.round((1 - pOver25) * 100),
      pBttsYes: Math.round(pBtts * 100),
      pBttsNo: Math.round((1 - pBtts) * 100),
      mostLikelyScore: lambdaHome > lambdaAway ? "2 - 1" : (Math.abs(lambdaHome - lambdaAway) < 0.25 ? "1 - 1" : "0 - 1")
    };
  }, [eloDiff, isNeutral]);

  return (
    <div className="space-y-8 py-6">
      {/* Title */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400">
            <Compass className="h-5 w-5" />
            <span className="text-xs font-bold uppercase tracking-wider">Predictive Match Intelligence</span>
          </div>
          <h2 className="text-2xl font-black text-white">Head-to-Head &amp; Team Comparison</h2>
        </div>

        {/* Venue Toggle */}
        <div className="flex items-center space-x-3 rounded-lg border border-slate-800 bg-[#0E1524] p-1.5">
          <button
            onClick={() => setIsNeutral(false)}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              !isNeutral ? "bg-cyan-500 text-slate-950 font-bold shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Home / Away Venue (+100 Elo)
          </button>
          <button
            onClick={() => setIsNeutral(true)}
            className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
              isNeutral ? "bg-cyan-500 text-slate-950 font-bold shadow-sm" : "text-slate-400 hover:text-white"
            }`}
          >
            Neutral Ground (Tournament)
          </button>
        </div>
      </div>

      {/* Selectors and Face-off Banner */}
      <div className="rounded-2xl border border-slate-800 bg-gradient-to-r from-[#0C121E] via-[#0E1726] to-[#0C121E] p-6 shadow-md">
        <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-11">
          {/* Home Selector */}
          <div className="md:col-span-5 text-center md:text-left">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Team A (Home / Selected First)
            </label>
            <div className="mt-2 flex items-center space-x-3">
              <span className="text-4xl">{homeTeam.flag}</span>
              <select
                value={homeCode}
                onChange={(e) => setHomeCode(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base font-bold text-white focus:border-cyan-500 focus:outline-none"
              >
                {teams?.map((t) => (
                  <option key={`home-${t.code}`} value={t.code}>
                    {t.flag} {t.name_es} ({t.code}) · Elo {t.elo.toFixed(0)}
                  </option>
                ))}
              </select>
            </div>
            <div className="mt-3 flex items-center space-x-2 text-xs font-mono text-cyan-400">
              <span>Point-in-Time Elo: {homeTeam.elo.toFixed(1)}</span>
              <span>· Rank #{homeTeam.rank || 1}</span>
            </div>
          </div>

          {/* VS Divider */}
          <div className="md:col-span-1 text-center">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-950/40 text-cyan-300 font-black">
              VS
            </div>
          </div>

          {/* Away Selector */}
          <div className="md:col-span-5 text-center md:text-right">
            <label className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Team B (Away / Selected Second)
            </label>
            <div className="mt-2 flex items-center space-x-3 justify-end">
              <select
                value={awayCode}
                onChange={(e) => setAwayCode(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-base font-bold text-white focus:border-cyan-500 focus:outline-none"
              >
                {teams?.map((t) => (
                  <option key={`away-${t.code}`} value={t.code}>
                    {t.flag} {t.name_es} ({t.code}) · Elo {t.elo.toFixed(0)}
                  </option>
                ))}
              </select>
              <span className="text-4xl">{awayTeam.flag}</span>
            </div>
            <div className="mt-3 flex items-center justify-end space-x-2 text-xs font-mono text-indigo-400">
              <span>Point-in-Time Elo: {awayTeam.elo.toFixed(1)}</span>
              <span>· Rank #{awayTeam.rank || 2}</span>
            </div>
          </div>
        </div>

        {/* Prediction Probabilities Bar */}
        <div className="mt-8 rounded-xl border border-slate-800/80 bg-[#080C14] p-5">
          <div className="text-center mb-2">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Calibrated Probabilistic Forecast (1X2)
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center my-3">
            <div className="rounded-lg border border-cyan-900/40 bg-cyan-950/20 p-3">
              <div className="text-xs font-semibold text-slate-400 truncate">{homeTeam.name_es} Win</div>
              <div className="mt-1 text-3xl font-black text-cyan-400">{stats.pHome}%</div>
              <div className="text-[10px] text-slate-400 font-mono">Fair: {(100 / Math.max(stats.pHome, 1)).toFixed(2)}</div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-slate-900/40 p-3">
              <div className="text-xs font-semibold text-slate-400">Draw (Empate)</div>
              <div className="mt-1 text-3xl font-black text-slate-200">{stats.pDraw}%</div>
              <div className="text-[10px] text-slate-400 font-mono">Fair: {(100 / Math.max(stats.pDraw, 1)).toFixed(2)}</div>
            </div>

            <div className="rounded-lg border border-indigo-900/40 bg-indigo-950/20 p-3">
              <div className="text-xs font-semibold text-slate-400 truncate">{awayTeam.name_es} Win</div>
              <div className="mt-1 text-3xl font-black text-indigo-400">{stats.pAway}%</div>
              <div className="text-[10px] text-slate-400 font-mono">Fair: {(100 / Math.max(stats.pAway, 1)).toFixed(2)}</div>
            </div>
          </div>

          {/* Tri-color visual probability bar */}
          <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-slate-800">
            <div style={{ width: `${stats.pHome}%` }} className="bg-gradient-to-r from-cyan-400 to-cyan-500 transition-all duration-300" />
            <div style={{ width: `${stats.pDraw}%` }} className="bg-slate-500 transition-all duration-300" />
            <div style={{ width: `${stats.pAway}%` }} className="bg-gradient-to-r from-indigo-500 to-purple-500 transition-all duration-300" />
          </div>
        </div>
      </div>

      {/* Advanced Market Statistics Comparison Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {/* Expected Goals & Most Probable Score */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5">
          <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
            <Target className="h-4 w-4" />
            <h3 className="text-sm font-bold text-white">Expected Goals (xG)</h3>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">{homeTeam.name_es} xG Rate:</span>
              <span className="font-mono font-bold text-cyan-400 text-sm">{stats.lambdaHome}</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">{awayTeam.name_es} xG Rate:</span>
              <span className="font-mono font-bold text-indigo-400 text-sm">{stats.lambdaAway}</span>
            </div>
            <div className="border-t border-slate-800/80 pt-3 flex justify-between items-center">
              <span className="text-xs text-slate-300 font-medium">Most Probable Score:</span>
              <span className="rounded bg-slate-800 px-3 py-1 font-mono text-sm font-black text-white">
                {stats.mostLikelyScore}
              </span>
            </div>
          </div>
        </div>

        {/* Over / Under 2.5 Line */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5">
          <div className="flex items-center space-x-2 text-indigo-400 border-b border-slate-800 pb-3">
            <Zap className="h-4 w-4" />
            <h3 className="text-sm font-bold text-white">Goal Line: Over / Under 2.5</h3>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Over 2.5 Goles:</span>
              <span className="font-mono font-bold text-cyan-400 text-sm">{stats.pOver25}%</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Under 2.5 Goles:</span>
              <span className="font-mono font-bold text-slate-300 text-sm">{stats.pUnder25}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div style={{ width: `${stats.pOver25}%` }} className="h-full bg-cyan-400" />
            </div>
          </div>
        </div>

        {/* Both Teams To Score (BTTS) */}
        <div className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-5">
          <div className="flex items-center space-x-2 text-emerald-400 border-b border-slate-800 pb-3">
            <Shield className="h-4 w-4" />
            <h3 className="text-sm font-bold text-white">Both Teams to Score (BTTS)</h3>
          </div>
          <div className="mt-4 space-y-3">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">BTTS Sí (Ambos marcan):</span>
              <span className="font-mono font-bold text-emerald-400 text-sm">{stats.pBttsYes}%</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">BTTS No:</span>
              <span className="font-mono font-bold text-slate-300 text-sm">{stats.pBttsNo}%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
              <div style={{ width: `${stats.pBttsYes}%` }} className="h-full bg-emerald-400" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
