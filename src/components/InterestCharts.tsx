'use client';

import React from 'react';
import { Calendar, Users, TrendingUp, Award, Activity } from 'lucide-react';

interface AnalyticsData {
  eventMinatData: Array<{
    name: string;
    pendaftar: number;
    level: string;
    tipe: string;
    penyelenggara: string;
  }>;
  levelData: Array<{
    name: string;
    value: number;
  }>;
  kementerianData: Array<{
    name: string;
    value: number;
  }>;
  typeData: Array<{
    name: string;
    value: number;
  }>;
  totalEvents: number;
  totalPendaftaran: number;
  totalUsers: number;
}

interface InterestChartsProps {
  data: AnalyticsData;
}

export default function InterestCharts({ data }: InterestChartsProps) {
  const {
    eventMinatData,
    levelData,
    kementerianData,
    typeData,
    totalEvents,
    totalPendaftaran
  } = data;

  // Mencari pendaftar tertinggi untuk skala grafik
  const maxPendaftar = Math.max(...eventMinatData.map(e => e.pendaftar), 1);
  const maxKementerian = Math.max(...kementerianData.map(k => k.value), 1);

  // Menghitung persentase tipe event
  const totalType = typeData.reduce((sum, item) => sum + item.value, 0) || 1;
  const kegiatanPercent = Math.round(((typeData.find(t => t.name === 'Kegiatan')?.value || 0) / totalType) * 100);
  const kepanitiaanPercent = 100 - kegiatanPercent;

  // Warna khusus per level - Terang
  const getLevelColorClass = (levelName: string) => {
    if (levelName.includes('Level 3')) return 'bg-purple-600';
    if (levelName.includes('Level 2')) return 'bg-emerald-600';
    if (levelName.includes('Level 1')) return 'bg-rose-600';
    return 'bg-amber-600';
  };

  const getLevelTextColorClass = (levelName: string) => {
    if (levelName.includes('Level 3')) return 'text-purple-600';
    if (levelName.includes('Level 2')) return 'text-emerald-600';
    if (levelName.includes('Level 1')) return 'text-rose-600';
    return 'text-amber-600';
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Row KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        
        {/* KPI 1 */}
        <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden flex items-center gap-4 shadow-sm">
          <div className="absolute right-2 -bottom-2 opacity-5 text-indigo-800 pointer-events-none">
            <Calendar className="w-20 h-20" />
          </div>
          <div className="p-3 bg-indigo-50 border border-indigo-150 rounded-xl text-indigo-700">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Event Aktif</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{totalEvents}</h4>
          </div>
        </div>

        {/* KPI 2 */}
        <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden flex items-center gap-4 shadow-sm">
          <div className="absolute right-2 -bottom-2 opacity-5 text-emerald-800 pointer-events-none">
            <Users className="w-20 h-20" />
          </div>
          <div className="p-3 bg-emerald-50 border border-emerald-150 rounded-xl text-emerald-700">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Total Partisipan</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">{totalPendaftaran}</h4>
          </div>
        </div>

        {/* KPI 3 */}
        <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl relative overflow-hidden flex items-center gap-4 shadow-sm">
          <div className="absolute right-2 -bottom-2 opacity-5 text-purple-800 pointer-events-none">
            <TrendingUp className="w-20 h-20" />
          </div>
          <div className="p-3 bg-purple-50 border border-purple-150 rounded-xl text-purple-700">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Rasio Pendaftaran</p>
            <h4 className="text-2xl font-black text-slate-800 mt-1">
              {totalEvents > 0 ? (totalPendaftaran / totalEvents).toFixed(1) : 0} <span className="text-xs text-slate-400 font-normal">per event</span>
            </h4>
          </div>
        </div>

      </div>

      {/* 2. Main Analytics Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Grafik Minat Mahasiswa (Bar Chart) - Left 2 Columns */}
        <div className="glass-panel p-6 bg-white border border-slate-200 rounded-xl lg:col-span-2 flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 mb-1.5">
              <TrendingUp className="w-4.5 h-4.5 text-indigo-700" />
              Tingkat Minat Kepesertaan per Event
            </h3>
            <p className="text-[11px] text-slate-500 mb-6">Visualisasi tren pendaftaran mahasiswa pada event aktif</p>
          </div>

          {/* Bar Chart Container */}
          <div className="space-y-4">
            {eventMinatData.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-xs">Belum ada data event.</div>
            ) : (
              eventMinatData.map((evt, idx) => {
                const percent = Math.round((evt.pendaftar / maxPendaftar) * 100);
                return (
                  <div key={idx} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold text-slate-700 truncate max-w-[200px] sm:max-w-sm" title={evt.name}>
                        {evt.name}
                      </span>
                      <span className="font-extrabold text-slate-800 flex items-center gap-1">
                        {evt.pendaftar} <span className="text-[10px] text-slate-400 font-normal">Pendaftar</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      {/* Bar Track */}
                      <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                        <div
                          className={`h-full rounded-full transition-all duration-1000 ease-out bg-gradient-to-r ${
                            evt.level === 'Level 3' ? 'from-purple-600 to-indigo-500' :
                            evt.level === 'Level 2' ? 'from-emerald-600 to-teal-500' :
                            evt.level === 'Level 1' ? 'from-rose-600 to-pink-500' : 'from-amber-600 to-yellow-500'
                          }`}
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                      {/* Sub-label Type */}
                      <span className={`text-[9px] font-bold uppercase w-16 text-right ${
                        evt.tipe === 'Kepanitiaan' ? 'text-pink-600' : 'text-cyan-600'
                      }`}>
                        {evt.tipe}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Distribusi Minat per Level (Pie/Progress Card) - Right Column */}
        <div className="glass-panel p-6 bg-white border border-slate-200 rounded-xl flex flex-col justify-between shadow-sm">
          <div>
            <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 mb-1.5">
              <Activity className="w-4.5 h-4.5 text-emerald-600" />
              Distribusi Minat per Level
            </h3>
            <p className="text-[11px] text-slate-500 mb-6">Porsi pendaftaran mahasiswa berdasarkan tingkatan organisasi</p>
          </div>

          <div className="space-y-4 my-auto">
            {levelData.map((lvl, idx) => {
              const total = levelData.reduce((sum, item) => sum + item.value, 0) || 1;
              const percent = Math.round((lvl.value / total) * 100);
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-semibold text-slate-700">{lvl.name}</span>
                    <span className={`font-bold ${getLevelTextColorClass(lvl.name)}`}>
                      {lvl.value} ({percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                    <div
                      className={`h-full rounded-full transition-all duration-1000 ${getLevelColorClass(lvl.name)}`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100">
            {/* Tipe Event Ratio */}
            <div className="flex justify-between items-center text-xs mb-2">
              <span className="text-slate-500">Rasio Tipe Event:</span>
              <span className="font-bold text-slate-800">
                {kegiatanPercent}% Kegiatan / {kepanitiaanPercent}% Kepanitiaan
              </span>
            </div>
            {/* Stacked Progress Bar */}
            <div className="w-full h-3 rounded-full flex overflow-hidden border border-slate-200 bg-slate-100">
              <div className="bg-cyan-500 h-full transition-all duration-1000" style={{ width: `${kegiatanPercent}%` }} title="Kegiatan" />
              <div className="bg-pink-500 h-full transition-all duration-1000" style={{ width: `${kepanitiaanPercent}%` }} title="Kepanitiaan" />
            </div>
          </div>
        </div>

      </div>

      {/* 3. Efektivitas Promosi Kementerian (Leaderboard) */}
      <div className="glass-panel p-6 bg-white border border-slate-200 rounded-xl shadow-sm">
        <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-2 mb-1.5">
          <Award className="w-4.5 h-4.5 text-amber-600" />
          Efektivitas Promosi Kementerian / Penyelenggara BEM
        </h3>
        <p className="text-[11px] text-slate-500 mb-6">Peringkat penyelenggara dengan daya tarik pendaftaran mahasiswa tertinggi</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {kementerianData.length === 0 ? (
            <div className="py-6 text-slate-400 text-xs md:col-span-2 text-center">Belum ada data pendaftaran.</div>
          ) : (
            kementerianData.map((item, idx) => {
              const percent = Math.round((item.value / maxKementerian) * 100);
              return (
                <div key={idx} className="flex items-center gap-4 bg-slate-50 p-3 rounded-xl border border-slate-200 hover:border-slate-350 transition-all duration-200">
                  <div className="w-8 h-8 rounded-lg bg-indigo-50 border border-indigo-100 flex items-center justify-center font-black text-indigo-700 text-xs shrink-0 shadow-sm">
                    #{idx + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center mb-1">
                      <h4 className="text-xs font-bold text-slate-700 truncate pr-2">{item.name}</h4>
                      <span className="text-xs font-extrabold text-slate-800 whitespace-nowrap">{item.value} Minat</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div className="h-full bg-indigo-700 rounded-full transition-all duration-1000" style={{ width: `${percent}%` }} />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </div>
  );
}
