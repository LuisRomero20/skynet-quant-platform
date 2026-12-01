"use client";

import React from "react";
import verified from "../../public/data/pipeline_monitor.json";
import { CheckCircle2, Database, GitBranch, Layers, ShieldCheck, Terminal } from "lucide-react";

interface PipelineMonitorProps {
  pipelineData: any;
}

export default function PipelineMonitor({ pipelineData }: PipelineMonitorProps) {
  const snapshot = pipelineData?.checks ? pipelineData : verified;
  const checks = snapshot.checks;
  const lineage = snapshot.lineage_stages;

  return (
    <div className="space-y-8 py-6">
      {/* Title */}
      <div>
        <div className="flex items-center space-x-2 text-emerald-400">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Data Observability &amp; Lineage</span>
        </div>
        <h2 className="text-2xl font-black text-white">Data Quality &amp; Pipeline Monitor</h2>
        <p className="mt-1 text-sm text-slate-400 max-w-3xl">
          Recorded checks for the published World Cup snapshot. This page does not run live ingestion.
        </p>
      </div>

      {/* Health Banner */}
      <div className="rounded-xl border border-emerald-900/60 bg-gradient-to-r from-emerald-950/40 to-[#0E1524] p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{snapshot.checks_passed}/{snapshot.total_checks} snapshot checks passed</h3>
              <p className="text-xs text-emerald-300">
                Recorded for this published dataset and retrospective model.
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-4 text-xs font-mono text-slate-400">
            <div>TOTAL MATCHES: <span className="text-white font-bold">{snapshot.total_records_processed}</span></div>
            <div>SCOPE: <span className="text-cyan-400 font-bold">World Cup 2026</span></div>
          </div>
        </div>
      </div>

      {/* Quality Checks Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0E1524] overflow-hidden shadow-sm">
        <div className="border-b border-slate-800 p-4">
          <h3 className="text-sm font-bold text-white">Automated Verification Battery</h3>
        </div>
        <div className="divide-y divide-slate-800/70">
          {checks.map((chk: any) => (
            <div key={chk.name} className="flex items-center justify-between p-4 text-xs">
              <div className="space-y-0.5">
                <div className="flex items-center space-x-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0" />
                  <span className="font-bold text-slate-200">{chk.name}</span>
                  <span className="rounded bg-slate-800 px-1.5 py-0.2 text-[10px] font-mono text-slate-400">
                    {chk.severity}
                  </span>
                </div>
                <div className="text-[11px] text-slate-400 pl-6">{chk.details}</div>
              </div>
              <span className="rounded bg-emerald-950/60 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-400 border border-emerald-800/40">{chk.passed ? "PASSED" : "FAILED"}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Data Lineage Architecture Flow */}
      <div className="rounded-xl border border-slate-800 bg-[#0E1524] p-5 shadow-sm space-y-4">
        <div className="flex items-center space-x-2 text-cyan-400 border-b border-slate-800 pb-3">
          <GitBranch className="h-4 w-4" />
          <h3 className="text-sm font-bold text-white">End-to-End Data Lineage</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 pt-2">
          {lineage.map((stg: any, idx: number) => (
            <div
              key={stg.stage}
              className="rounded-lg border border-slate-800 bg-slate-900/70 p-3.5 space-y-2 relative"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-cyan-950/80 px-2 py-0.5 text-[10px] font-mono font-bold text-cyan-300 border border-cyan-800/40">
                  STEP 0{idx + 1}
                </span>
                <span className="text-[10px] font-mono text-slate-500">
                  {stg.count ? `${stg.count.toLocaleString()} rows` : (stg.cutoff ? `Cutoff ${stg.cutoff}` : "Evaluated")}
                </span>
              </div>
              <h4 className="font-bold text-white text-xs">{stg.stage}</h4>
              <ul className="text-[10px] text-slate-400 space-y-1 list-disc pl-3">
                {(stg.sources || stg.operations || stg.models || stg.metrics || []).slice(0, 3).map((item: string) => (
                  <li key={item} className="truncate">{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
