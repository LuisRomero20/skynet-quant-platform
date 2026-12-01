"use client";

import React, { useState, useMemo } from "react";
import { FileSpreadsheet, Filter, Search, ArrowLeft, ArrowRight } from "lucide-react";

interface HistoricalExplorerProps {
  matches: any[];
}

export default function HistoricalExplorer({ matches }: HistoricalExplorerProps) {
  const [search, setSearch] = useState<string>("");
  const [tournamentFilter, setTournamentFilter] = useState<string>("ALL");
  const [page, setPage] = useState<number>(1);
  const itemsPerPage = 12;

  // Filter matches
  const filtered = useMemo(() => {
    return matches.filter((m) => {
      const matchText = `${m.home.name} ${m.away.name} ${m.tournament}`.toLowerCase();
      const matchesSearch = matchText.includes(search.toLowerCase());

      const matchesTournament =
        tournamentFilter === "ALL"
          ? true
          : tournamentFilter === "WC"
          ? m.tournament.includes("World Cup")
          : tournamentFilter === "EURO"
          ? m.tournament.includes("Euro")
          : tournamentFilter === "COPA"
          ? m.tournament.includes("Copa")
          : true;

      return matchesSearch && matchesTournament;
    });
  }, [matches, search, tournamentFilter]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage) || 1;
  const paginated = filtered.slice((page - 1) * itemsPerPage, page * itemsPerPage);

  return (
    <div className="space-y-8 py-6">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-2 text-cyan-400">
          <FileSpreadsheet className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Historical Intelligence Archive</span>
        </div>
        <h2 className="text-2xl font-black text-white">Historical Match Explorer</h2>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Search and inspect point-in-time ratings, scores, and probabilistic evaluations across 49,525
          reconciled international fixtures from 1872 to the 2026 World Cup case study.
        </p>
      </div>

      {/* Search and Filters Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between rounded-xl border border-slate-800 bg-[#0E1524] p-4">
        <div className="relative w-full sm:w-80">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
          <input
            type="text"
            placeholder="Search team or tournament..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-lg border border-slate-700 bg-slate-900 py-2 pl-9 pr-4 text-xs font-medium text-white placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center space-x-2 w-full sm:w-auto overflow-x-auto">
          <Filter className="h-4 w-4 text-slate-400 hidden sm:block" />
          {[
            { id: "ALL", label: "All Tournaments" },
            { id: "WC", label: "World Cup Fixtures" },
            { id: "EURO", label: "UEFA Euro" },
            { id: "COPA", label: "Copa América" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setTournamentFilter(tab.id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                tournamentFilter === tab.id
                  ? "bg-cyan-500 text-slate-950 font-bold"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Matches Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {paginated.map((m: any) => (
          <div
            key={m.match_id}
            className="rounded-xl border border-slate-800 bg-[#0E1524]/80 p-4 transition hover:border-slate-700 space-y-3"
          >
            <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono">
              <span>{m.date} · 90 min</span>
              <span className="truncate max-w-[140px] text-right">{m.tournament}</span>
            </div>

            <div className="flex items-center justify-between py-1">
              <div className="flex items-center space-x-2 truncate">
                <span className="text-xl">{m.home.flag}</span>
                <span className="font-bold text-white text-sm truncate">{m.home.name}</span>
              </div>
              <span className="text-xl font-black text-white">{m.home.score}</span>
            </div>

            <div className="flex items-center justify-between py-1 border-t border-slate-800/60">
              <div className="flex items-center space-x-2 truncate">
                <span className="text-xl">{m.away.flag}</span>
                <span className="font-bold text-white text-sm truncate">{m.away.name}</span>
              </div>
              <span className="text-xl font-black text-white">{m.away.score}</span>
            </div>

            <div className="flex justify-between items-center text-[11px] font-mono border-t border-slate-800/80 pt-2 text-slate-400">
              <span>Elo: {m.home.elo_before?.toFixed(0)} vs {m.away.elo_before?.toFixed(0)}</span>
              <span className="text-cyan-400 font-bold">Retrospective home: {(m.home.prob_win * 100).toFixed(0)}%</span>
            </div>
          </div>
        ))}
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between border-t border-slate-800 pt-4 text-xs text-slate-400">
        <div>
          Showing page <strong className="text-white">{page}</strong> of <strong className="text-white">{totalPages}</strong> ({filtered.length} matches found)
        </div>
        <div className="flex space-x-2">
          <button
            onClick={() => setPage((p) => Math.max(p - 1, 1))}
            disabled={page === 1}
            className="inline-flex items-center space-x-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-300 disabled:opacity-40"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>
          <button
            onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
            disabled={page === totalPages}
            className="inline-flex items-center space-x-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-300 disabled:opacity-40"
          >
            <span>Next</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
