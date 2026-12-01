"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
import Header from "../components/Header";
import ExecutiveDashboard from "../components/ExecutiveDashboard";
import MatchIntelligence from "../components/MatchIntelligence";
import ProbabilityLab from "../components/ProbabilityLab";
import ModelPerformanceCenter from "../components/ModelPerformanceCenter";
import HistoricalExplorer from "../components/HistoricalExplorer";
import PipelineMonitor from "../components/PipelineMonitor";
import ArchitectureMethodology from "../components/ArchitectureMethodology";

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [summary, setSummary] = useState<any>(null);
  const [teams, setTeams] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [benchmarks, setBenchmarks] = useState<any>(null);
  const [pipelineData, setPipelineData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [sumRes, teamsRes, matchesRes, benchRes, pipeRes] = await Promise.all([
          fetch("/data/dashboard_summary.json").then((r) => r.json()).catch(() => null),
          fetch("/data/teams_rankings.json").then((r) => r.json()).catch(() => []),
          fetch("/data/matches_recent.json").then((r) => r.json()).catch(() => []),
          fetch("/data/model_benchmarks.json").then((r) => r.json()).catch(() => null),
          fetch("/data/pipeline_monitor.json").then((r) => r.json()).catch(() => null),
        ]);

        if (sumRes) setSummary(sumRes);
        if (teamsRes) setTeams(teamsRes);
        if (matchesRes) setMatches(matchesRes);
        if (benchRes) setBenchmarks(benchRes);
        if (pipeRes) setPipelineData(pipeRes);
      } catch (err) {
        console.error("Data load error:", err);
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#080C14] text-slate-100">
      <Header activeTab={activeTab} setActiveTab={setActiveTab} />

      <p className="mx-auto max-w-7xl px-4 pt-3 text-xs text-slate-400 sm:px-6">
        Portfolio lab. Match results are reconciled against FIFA reports. Ratings and probabilities are reconstructed; interactive scenarios are not live forecasts.
      </p>
      <main className="flex-1 mx-auto max-w-7xl px-4 sm:px-6 w-full">
        {loading ? (
          <div className="flex h-96 items-center justify-center">
            <div className="flex flex-col items-center space-y-3">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-cyan-400 border-t-transparent" />
              <div className="text-xs font-mono text-cyan-400 tracking-wider">
                INITIALIZING QUANT PLATFORM STREAM...
              </div>
            </div>
          </div>
        ) : (
          <>
            {activeTab === "dashboard" && (
              <ExecutiveDashboard
                summary={summary}
                matches={matches}
                rankings={teams}
                setActiveTab={setActiveTab}
              />
            )}
            {activeTab === "match-intel" && <MatchIntelligence teams={teams} />}
            {activeTab === "probability-lab" && <ProbabilityLab />}
            {activeTab === "performance" && <ModelPerformanceCenter benchmarks={benchmarks} />}
            {activeTab === "historical" && <HistoricalExplorer matches={matches} />}
            {activeTab === "pipeline" && <PipelineMonitor pipelineData={pipelineData} />}
            {activeTab === "architecture" && <ArchitectureMethodology />}
          </>
        )}
      </main>

      {/* Enterprise Footer */}
      <footer className="border-t border-slate-800/80 bg-[#06090F] py-8 text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <Image src="/icon.svg" alt="Skynet Quant Icon" width={28} height={28} />
            <div>
              <div className="font-bold text-white tracking-wider">
                SKYNET QUANT <span className="text-cyan-400">INTELLIGENCE PLATFORM</span>
              </div>
              <div className="text-[11px] text-slate-500">
                Sports Data Engineering · Dynamic Point-in-Time Elo · Predictive ML
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-6 text-[11px]">
            <span>MIT License</span>
            <span>·</span>
            <span>Python 3.13 / Next.js 16 Standalone</span>
            <span>·</span>
            <a
              href="https://github.com/LuisRomero20/skynet-quant-platform"
              target="_blank"
              rel="noreferrer"
              className="text-cyan-400 hover:text-cyan-300 transition font-semibold"
            >
              GitHub Repository ↗
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
