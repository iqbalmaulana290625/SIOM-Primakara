'use client';

import React from 'react';
import { Calendar, MapPin, Award, CheckCircle, ArrowRight } from 'lucide-react';
import type { Event } from '@/lib/db';

interface EventCardProps {
  event: Event;
  isRegistered?: boolean;
  onRegisterToggle?: () => void;
  onViewDetails?: () => void;
  isLoggedIn: boolean;
  userRole?: string;
}

export default function EventCard({
  event,
  isRegistered = false,
  onRegisterToggle,
  onViewDetails,
  isLoggedIn,
  userRole
}: EventCardProps) {
  
  // Menentukan warna tag berdasarkan Level Organisasi - Terang
  const getLevelBadgeStyles = (level: string) => {
    switch (level) {
      case 'Level 3':
        return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'Level 2':
        return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'Level 1':
        return 'bg-rose-50 text-rose-600 border-rose-200';
      default:
        return 'bg-amber-50 text-amber-600 border-amber-200';
    }
  };

  // Menentukan warna tag berdasarkan Tipe Event - Terang
  const getTypeBadgeStyles = (type: string) => {
    return type === 'Kepanitiaan'
      ? 'bg-pink-50 text-pink-600 border-pink-200'
      : 'bg-cyan-50 text-cyan-600 border-cyan-200';
  };

  const formattedDate = new Date(event.tanggal).toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="glass-panel glass-panel-hover flex flex-col justify-between rounded-xl p-5 h-full transition-all duration-300 relative overflow-hidden group bg-white border border-slate-200 shadow-sm">
      
      <div>
        {/* Badges Header */}
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getLevelBadgeStyles(event.level_organisasi)}`}>
            {event.level_organisasi}
          </span>
          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${getTypeBadgeStyles(event.tipe_event)}`}>
            {event.tipe_event}
          </span>
        </div>

        {/* Title */}
        <h3 className="font-extrabold text-base text-[#0b1d37] group-hover:text-brand-primary transition-colors duration-200 line-clamp-1 mb-1.5">
          {event.nama_event}
        </h3>

        {/* Organizer */}
        <p className="text-xs text-slate-500 font-semibold mb-3 flex items-center gap-1.5">
          <Award className="w-3.5 h-3.5 text-slate-400" />
          {event.penyelenggara}
        </p>

        {/* Description */}
        <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed font-normal">
          {event.deskripsi}
        </p>

        {/* Date and Location */}
        <div className="space-y-2 mb-4 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{formattedDate}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
            <span className="truncate">{event.lokasi}</span>
          </div>
        </div>
      </div>

      {/* Action Area */}
      <div className="flex items-center gap-2.5 mt-auto">
        <button
          onClick={onViewDetails}
          className="flex-1 px-3 py-2 rounded-lg text-xs font-bold bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 hover:border-slate-300 transition-all duration-200 flex items-center justify-center gap-1 group/btn"
        >
          Detail
          <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover/btn:translate-x-0.5 transition-transform" />
        </button>

        {(!isLoggedIn || userRole === 'Mahasiswa') && onRegisterToggle && (
          <button
            onClick={onRegisterToggle}
            className={`px-4.5 py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1 transition-all duration-200 ${
              isRegistered
                ? 'bg-emerald-50 text-emerald-600 border border-emerald-200 hover:bg-rose-50 hover:text-rose-600 hover:border-rose-200 shadow-sm'
                : 'bg-brand-primary hover:bg-brand-primary/95 text-white shadow-sm hover:shadow-md'
            }`}
          >
            {isRegistered ? (
              <>
                <CheckCircle className="w-3.5 h-3.5" />
                <span className="group-hover:inline hidden">Batal</span>
                <span className="group-hover:hidden inline">Terdaftar</span>
              </>
            ) : (
              'Daftar'
            )}
          </button>
        )}
      </div>

    </div>
  );
}
