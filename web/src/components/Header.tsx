"use client";

import React from "react";
import Image from "next/image";
import {
  Activity,
  BarChart3,
  Compass,
  Cpu,
  Database,
  FileSpreadsheet,
  Layers,
  ShieldCheck,
  TrendingUp,
} from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const TABS = [
  { id: "dashboard", label: "Executive Dashboard", icon: BarChart3 },
  { id: "match-intel", label: "Match Intelligence", icon: Compass },
  { id: "probability-lab", label: "Forecasting Lab", icon: Cpu },
  { id: "performance", label: "Model Performance", icon: TrendingUp },
  { id: "historical", label: "Historical Explorer", icon: FileSpreadsheet },
  { id: "pipeline", label: "Data Quality & Pipeline", icon: ShieldCheck },
  { id: "architecture", label: "Architecture & Specs", icon: Layers },
];

export default function Header({ activeTab, setActiveTab }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#080C14]/90 backdrop-blur-md">
      {/* Top Banner */}
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <div className="flex items-center space-x-4">
          <div className="relative h-11 w-11 flex-shrink-0">
            <Image
              src="/icon.svg"
              alt="Skynet Quant Icon"
              width={44}
              height={44}
              className="drop-shadow-[0_0_12px_rgba(0,242,254,0.35)]"
              priority
            />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="text-xl font-black tracking-wider text-white">
                SKYNET <span className="bg-gradient-to-r from-cyan-400 to-sky-500 bg-clip-text text-transparent">QUANT</span>
              </h1>
              <span className="rounded bg-sky-950/80 px-2 py-0.5 text-[10px] font-bold tracking-wider text-cyan-400 border border-cyan-800/40">
                V2.1 ENTERPRISE
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-400 tracking-wide">
              Sports Data Engineering · Point-in-Time Elo · Predictive ML
            </p>
          </div>
        </div>

        <div className="hidden items-center space-x-6 md:flex">
          <div className="flex items-center space-x-2 rounded-full border border-emerald-900/60 bg-emerald-950/30 px-3 py-1">
            <span className="h-2 w-2 rounded-full bg-emerald-400 " />
            <span className="text-xs font-semibold text-emerald-300">World Cup data snapshot</span>
          </div>
          <div className="text-right">
            <div className="text-[11px] font-mono text-slate-400">TRAINED THROUGH: 2026-06-10</div>
            <div className="text-[11px] font-mono text-cyan-400">104 MATCHES · RETROSPECTIVE</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <nav className="flex space-x-1 overflow-x-auto py-1 scrollbar-none">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 whitespace-nowrap rounded-lg px-3.5 py-2 text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-cyan-950/60 to-slate-900 border border-cyan-500/40 text-cyan-300 shadow-[0_0_15px_-3px_rgba(0,242,254,0.2)]"
                    : "text-slate-400 hover:bg-slate-900/60 hover:text-slate-200"
                }`}
              >
                <Icon className={`h-4 w-4 ${isActive ? "text-cyan-400" : "text-slate-400"}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
