'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Link from 'next/link';
import { db } from '@/lib/db';
import type { Event, User, Pendaftaran } from '@/lib/db';
import { Calendar, MapPin, Trash2, Clock, UserCheck, BellRing, Download, ChevronLeft, ChevronRight, CheckCircle, Info, BookOpen, Award, User as UserIcon } from 'lucide-react';

export default function DashboardMahasiswa() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [registeredEvents, setRegisteredEvents] = useState<Event[]>([]);
  const [registrations, setRegistrations] = useState<Pendaftaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const loadData = async (user: User) => {
    const regs = await db.getRegistrationsForUser(user.user_id);
    setRegistrations(regs);
    const events = await db.getEvents();
    const enrolled = events.filter(e => regs.some(ur => ur.event_id === e.event_id));
    setRegisteredEvents(enrolled);
  };

  useEffect(() => {
    import('@/lib/db').then(async (m) => {
      m.initMockDatabase();
      const user = await m.db.getCurrentUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      if (user.role === 'Admin') {
        router.push('/admin');
        return;
      }

      setCurrentUser(user);
      await loadData(user);
      setLoading(false);
    });

    const handleLoginChange = async () => {
      const user = await db.getCurrentUser();
      if (!user) {
        router.push('/login');
      }
    };
    window.addEventListener('user-login-change', handleLoginChange);
    return () => window.removeEventListener('user-login-change', handleLoginChange);
  }, [router]);

  const showToast = (message: string) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  };

  const handleCancelRegistration = async (eventId: string, eventName: string) => {
    if (!currentUser) return;
    
    if (confirm(`Apakah Anda yakin ingin membatalkan pendaftaran untuk "${eventName}"?`)) {
      const success = await db.cancelRegistration(currentUser.user_id, eventId);
      if (success) {
        await loadData(currentUser);
        showToast(`Berhasil membatalkan pendaftaran untuk "${eventName}".`);
        window.dispatchEvent(new Event('user-login-change'));
      }
    }
  };

  // HTML5 Canvas Certificate Generator - Premium Classic
  const handleDownloadCertificate = (event: Event, reg: Pendaftaran) => {
    if (!currentUser) return;

    const canvas = document.createElement('canvas');
    canvas.width = 1600;
    canvas.height = 1130; // Rasio A4 Landscape
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 1. Background (Emas Cosmic/Sekala Taksu Theme)
    const bgGradient = ctx.createLinearGradient(0, 0, 1600, 1130);
    bgGradient.addColorStop(0, '#0a0c16');
    bgGradient.addColorStop(0.5, '#0f1224');
    bgGradient.addColorStop(1, '#06070d');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, 1600, 1130);

    // 2. Borders & Ornaments (Garis Emas)
    ctx.strokeStyle = '#c5a85c'; // Emas
    ctx.lineWidth = 15;
    ctx.strokeRect(40, 40, 1520, 1050);

    ctx.strokeStyle = '#e5c060';
    ctx.lineWidth = 3;
    ctx.strokeRect(60, 60, 1480, 1010);

    // Ornament Sudut
    const drawCorner = (x: number, y: number) => {
      ctx.fillStyle = '#c5a85c';
      ctx.fillRect(x - 25, y - 25, 50, 50);
    };
    drawCorner(60, 60);
    drawCorner(1540, 60);
    drawCorner(60, 1070);
    drawCorner(1540, 1070);

    // 3. Title Text
    ctx.textAlign = 'center';
    
    // Sub-header BEM
    ctx.font = 'bold 22px Arial';
    ctx.fillStyle = '#a1a8c0';
    ctx.fillText('BADAN EKSEKUTIF MAHASISWA • PRIMAKARA UNIVERSITY', 800, 180);
    ctx.fillText('KABINET "SEKALA TAKSU"', 800, 215);

    // Main Header
    ctx.font = 'black 60px Georgia, Times New Roman, serif';
    ctx.fillStyle = '#e5c060';
    ctx.fillText('SERTIFIKAT PENGHARGAAN', 800, 320);

    ctx.font = 'italic 18px Arial';
    ctx.fillStyle = '#8188a0';
    ctx.fillText('Nomor: PRMK/BEM-ST/CERT/' + reg.pendaftaran_id.toUpperCase(), 800, 365);

    // Diberikan Kepada
    ctx.font = 'normal 24px Arial';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText('Diberikan Kepada Mahasiswa:', 800, 450);

    // Nama Mahasiswa
    ctx.font = 'bold 50px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(currentUser.nama.toUpperCase(), 800, 530);

    // NIM
    ctx.font = 'bold 22px Arial';
    ctx.fillStyle = '#c5a85c';
    ctx.fillText('NIM: ' + (currentUser.nim || '220010145'), 800, 575);

    // Keterangan Partisipasi
    ctx.font = 'normal 22px Arial';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText('Atas kontribusi aktif dan dedikasinya sebagai anggota kepanitiaan dengan penempatan divisi:', 800, 660);

    // Divisi
    ctx.font = 'bold 36px Georgia, serif';
    ctx.fillStyle = '#e5c060';
    ctx.fillText(reg.assigned_division || 'Anggota Pelaksana', 800, 720);

    ctx.font = 'normal 22px Arial';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText('Dalam menyukseskan event/kepanitiaan:', 800, 775);

    // Judul Event
    ctx.font = 'extrabold 32px Arial';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('"' + event.nama_event + '"', 800, 830);

    // Footer
    ctx.font = 'italic 18px Arial';
    ctx.fillStyle = '#8188a0';
    ctx.fillText('Denpasar, Bali • Diselenggarakan oleh: ' + event.penyelenggara, 800, 885);

    // Tanda Tangan
    // Kiri: Ketua Panitia
    ctx.font = 'normal 18px Arial';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText('Ketua Pelaksana Event', 400, 950);
    ctx.strokeStyle = '#8188a0';
    ctx.beginPath();
    ctx.moveTo(300, 990);
    ctx.lineTo(500, 990);
    ctx.stroke();
    ctx.font = 'bold 18px Arial';
    ctx.fillText('Panitia Pelaksana', 400, 1010);

    // Kanan: Presiden BEM
    ctx.font = 'normal 18px Arial';
    ctx.fillStyle = '#d1d8e0';
    ctx.fillText('Presiden BEM Primakara', 1200, 950);
    // Tanda tangan simulasi coretan emas
    ctx.strokeStyle = '#e5c060';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(1130, 975);
    ctx.quadraticCurveTo(1160, 950, 1200, 975);
    ctx.quadraticCurveTo(1240, 1000, 1270, 960);
    ctx.stroke();
    
    ctx.strokeStyle = '#8188a0';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(1100, 990);
    ctx.lineTo(1300, 990);
    ctx.stroke();
    ctx.font = 'bold 18px Arial';
    ctx.fillStyle = '#e5c060';
    ctx.fillText('I Made Sekala Taksu', 1200, 1010);

    // Konversi ke File Image & Download
    const image = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.href = image;
    link.download = `Sertifikat_${currentUser.nama.replace(/\s+/g, '_')}_${event.nama_event.replace(/\s+/g, '_')}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    showToast(`Sertifikat "${event.nama_event}" berhasil diunduh.`);
  };

  // Level Badge Styles - Terang
  const getLevelBadgeStyles = (level: string) => {
    switch (level) {
      case 'Level 3': return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'Level 2': return 'bg-emerald-50 text-emerald-600 border-emerald-200';
      case 'Level 1': return 'bg-rose-50 text-rose-600 border-rose-200';
      default: return 'bg-amber-50 text-amber-600 border-amber-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f4f6f9] text-slate-800 flex flex-col justify-center items-center">
        <div className="w-8 h-8 rounded-full border-4 border-t-brand-primary border-slate-200 animate-spin" />
        <span className="text-xs text-slate-500 mt-3 font-semibold">Memuat agenda Anda...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800 flex flex-col relative">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-8 w-full relative z-10 flex-1">
        
        {/* Breadcrumb */}
        <div className="text-xs text-slate-500 mb-6 flex items-center gap-1 font-semibold">
          <span>Mahasiswa</span>
          <span>»</span>
          <span className="text-slate-800">Dashboard</span>
        </div>

        {/* Dashboard Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* LEFT COLUMN: Main Activities */}
          <div className="lg:col-span-2 space-y-6">
            
            {/* Header Title */}
            <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-700 rounded-lg">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-slate-800">Agenda & Kegiatan Saya</h3>
                  <p className="text-[10px] text-slate-500 mt-0.5">
                    Anda memiliki <strong className="text-indigo-700">{registeredEvents.length} aktivitas</strong> kepanitiaan/kegiatan aktif
                  </p>
                </div>
              </div>
              
              <Link
                href="/"
                className="px-4 py-2 bg-brand-primary hover:bg-brand-primary/95 text-white text-xs font-bold rounded-lg transition-all text-center self-start sm:self-auto"
              >
                Cari Kegiatan Lain
              </Link>
            </div>

            {/* Registered Events Lists */}
            {registeredEvents.length === 0 ? (
              <div className="glass-panel bg-white border border-slate-200 rounded-xl p-12 text-center border-dashed border-2">
                <Calendar className="w-10 h-10 text-slate-400 mx-auto mb-3" />
                <h4 className="font-extrabold text-slate-800 text-base">Belum Ada Event Terdaftar</h4>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Anda belum terdaftar ke kegiatan apa pun di SIOM. Silakan cari open recruitment panitia di beranda.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {registeredEvents.map(event => {
                  const reg = registrations.find(r => r.event_id === event.event_id);
                  if (!reg) return null;
                  
                  const showResult = reg.is_published;
                  const closed = event.status === 'Selesai';
                  
                  return (
                    <div
                      key={event.event_id}
                      className="glass-panel p-5 bg-white border border-slate-200 rounded-xl hover:border-slate-300 transition-all duration-200 flex flex-col space-y-4 shadow-sm"
                    >
                      {/* Card Header & Title */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className={`text-[9px] font-black px-2 py-0.5 rounded border ${getLevelBadgeStyles(event.level_organisasi)}`}>
                              {event.level_organisasi}
                            </span>
                            <span className="text-[9px] font-black px-2 py-0.5 rounded border border-slate-200 bg-slate-50 text-slate-500">
                              {event.tipe_event}
                            </span>
                            {closed && (
                              <span className="text-[9px] font-black px-2 py-0.5 rounded border border-emerald-200 bg-emerald-50 text-emerald-600 uppercase">
                                Selesai
                              </span>
                            )}
                          </div>
                          <h4 className="text-base font-extrabold text-[#0b1d37] group-hover:text-brand-primary">
                            {event.nama_event}
                          </h4>
                        </div>

                        {/* Action Area */}
                        <div className="flex gap-2 shrink-0 self-end sm:self-auto">
                          {closed && reg.interview_status === 'Lolos' ? (
                            <button
                              onClick={() => handleDownloadCertificate(event, reg)}
                              className="px-3.5 py-2 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm"
                            >
                              <Download className="w-3.5 h-3.5" />
                              Unduh Sertifikat
                            </button>
                          ) : (
                            !closed && (
                              <button
                                onClick={() => handleCancelRegistration(event.event_id, event.nama_event)}
                                className="px-3.5 py-2 rounded-lg text-rose-600 hover:text-white bg-rose-50 hover:bg-rose-600 border border-rose-200 hover:border-rose-600 text-xs font-bold transition-all flex items-center gap-1"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                Batal
                              </button>
                            )
                          )}
                        </div>
                      </div>

                      {/* Event Details Grid (Matches screenshot style) */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2.5 pt-3.5 border-t border-slate-100 text-xs text-slate-650 font-medium">
                        {/* Column 1 (Left) */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <Clock className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Pelaksanaan: <strong className="text-slate-800">{event.tanggal} (15:31 - 18:00 WITA)</strong></span>
                          </div>
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Penyelenggara: <strong className="text-slate-800">{event.penyelenggara}</strong></span>
                          </div>
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <MapPin className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Lokasi: <strong className="text-slate-800">{event.lokasi}</strong></span>
                          </div>
                        </div>

                        {/* Column 2 (Right) */}
                        <div className="space-y-2.5">
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <Award className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Divisi Tugas: <strong className="text-slate-800">{reg.assigned_division || 'Anggota Pelaksana'}</strong></span>
                          </div>
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Agenda: <strong className="text-slate-800">Evaluasi & Wawancara</strong></span>
                          </div>
                          <div className="flex items-center gap-2.5 text-slate-600">
                            <CheckCircle className="w-4 h-4 text-slate-400 shrink-0" />
                            <span>Status Seleksi: <strong className="text-[#1e3a8a]">{reg.interview_status}</strong></span>
                          </div>
                        </div>
                      </div>

                      {/* Recruitment Status Alert Row */}
                      <div className="p-3 bg-slate-50 border border-slate-150 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                        {showResult ? (
                          <div className="flex items-center gap-2">
                            <span className="text-slate-500">Status Wawancara:</span>
                            <span className={`font-extrabold px-2.5 py-0.5 rounded border text-[10px] ${
                              reg.interview_status === 'Lolos' 
                                ? 'bg-emerald-50 text-emerald-600 border-emerald-200'
                                : 'bg-rose-50 text-rose-600 border-rose-200'
                            }`}>
                              {reg.interview_status === 'Lolos' 
                                ? `LOLOS - Divisi ${reg.assigned_division}` 
                                : 'Belum Lolos Seleksi'}
                            </span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5 text-slate-500">
                            <Info className="w-4 h-4 text-indigo-500 shrink-0" />
                            <span>Pendaftaran Anda sudah dikirim. Menunggu jadwal wawancara dari penyelenggara.</span>
                          </div>
                        )}
                        
                        {reg.interview_schedule && (
                          <span className="bg-indigo-50 border border-indigo-100 px-3 py-1 rounded-lg text-indigo-700 font-semibold text-[11px]">
                            Jadwal: <strong>{reg.interview_schedule}</strong>
                          </span>
                        )}
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT COLUMN: Profile, Pengumuman, Kalender (Matches screenshot layout) */}
          <div className="space-y-6">
            
            {/* 1. Profile Greetings Card (Like the top-right profile box) */}
            <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl shadow-sm flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#0b1d37] text-white flex items-center justify-center font-extrabold text-base shrink-0">
                {currentUser?.nama.charAt(0) || 'M'}
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-extrabold text-slate-800">
                  Hai, {currentUser?.nama || 'Mahasiswa'}
                </h4>
                <p className="text-[10px] text-slate-500 mt-1 leading-normal">
                  Saat ini Anda berada di <strong className="text-slate-700">Semester 6</strong> dengan IPK <strong className="text-indigo-600">3.60</strong>. Anda terdaftar sebagai Mahasiswa Aktif.
                </p>
              </div>
            </div>

            {/* 2. Pengumuman Event Card */}
            <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Pengumuman Event</span>
              
              {registeredEvents.length === 0 ? (
                <div className="text-center py-6 space-y-2">
                  <Info className="w-8 h-8 text-slate-350 mx-auto" />
                  <h4 className="text-xs font-extrabold text-slate-800">Tidak Ada Pengumuman</h4>
                  <p className="text-[10px] text-slate-500 leading-normal px-2">
                    Belum ada pengumuman terbaru karena Anda belum mengikuti event apa pun.
                  </p>
                </div>
              ) : (
                <div className="space-y-3 pt-1">
                  {registeredEvents.map(event => {
                    const reg = registrations.find(r => r.event_id === event.event_id);
                    if (!reg) return null;
                    
                    let title = "";
                    let desc = "";
                    let accentBg = "bg-indigo-50 border-indigo-150 text-indigo-700";
                    
                    if (event.status === 'Selesai' && reg.interview_status === 'Lolos') {
                      title = "Sertifikat Tersedia";
                      desc = `Sertifikat kepanitiaan untuk "${event.nama_event}" telah diterbitkan. Silakan unduh melalui tombol aksi di samping.`;
                      accentBg = "bg-amber-50 border-amber-150 text-amber-700";
                    } else if (reg.is_published && reg.interview_status === 'Lolos') {
                      title = "Selamat! Anda Lolos";
                      desc = `Anda dinyatakan LOLOS seleksi kepanitiaan "${event.nama_event}" pada divisi "${reg.assigned_division}". Segera gabung grup WhatsApp koordinasi.`;
                      accentBg = "bg-emerald-50 border-emerald-150 text-emerald-700";
                    } else if (reg.is_published && reg.interview_status === 'Tidak Lolos') {
                      title = "Hasil Seleksi";
                      desc = `Terima kasih atas partisipasi Anda pada seleksi "${event.nama_event}". Mohon maaf, Anda belum dapat bergabung di kepanitiaan periode ini.`;
                      accentBg = "bg-rose-50 border-rose-150 text-rose-700";
                    } else {
                      title = "Pendaftaran Diterima";
                      desc = `Pendaftaran Anda pada "${event.nama_event}" telah diterima. Harap bersiap untuk sesi wawancara${reg.interview_schedule ? ` pada ${reg.interview_schedule}` : ''}.`;
                      accentBg = "bg-blue-50 border-blue-150 text-blue-700";
                    }
                    
                    return (
                      <div key={`ann-${event.event_id}`} className={`p-3 rounded-lg border ${accentBg} text-[11px] leading-relaxed`}>
                        <h5 className="font-extrabold mb-1 flex items-center gap-1.5 uppercase text-[9px] tracking-wider">
                          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                          {title}
                        </h5>
                        <p className="font-normal opacity-90">{desc}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* 3. Kalender Akademik Card (Like bottom-right calendar) */}
            <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Kalender Akademik</span>
              
              <div className="border border-slate-150 rounded-xl p-3 bg-slate-50">
                {/* Calendar Month Header */}
                <div className="flex items-center justify-between mb-3.5 px-1">
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-500 transition-colors">
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-bold text-slate-700">Juni 2026</span>
                  <button className="p-1 rounded hover:bg-slate-200 text-slate-500 transition-colors">
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Calendar Days Table */}
                <div className="grid grid-cols-7 gap-y-2.5 text-center text-[10px] font-bold text-slate-500">
                  {/* Weekdays */}
                  {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map(d => (
                    <span key={d} className="text-slate-400 font-extrabold">{d}</span>
                  ))}

                  {/* Calendar Grid Dates */}
                  {/* Empty cells before June 1, 2026 (June 1 is Monday, so 0 empty cells) */}
                  {Array.from({ length: 30 }).map((_, i) => {
                    const dateNum = i + 1;
                    const isToday = dateNum === 13; // Highlight Saturday, 13 June 2026
                    const hasDot = [1, 8, 10, 12, 13, 15, 22].includes(dateNum);
                    
                    return (
                      <div key={dateNum} className="flex flex-col items-center justify-center relative">
                        <span className={`w-6 h-6 flex items-center justify-center ${
                          isToday 
                            ? 'bg-[#0b1d37] text-white rounded-full font-black' 
                            : 'text-slate-700 hover:bg-slate-200 rounded-full cursor-pointer'
                        }`}>
                          {dateNum}
                        </span>
                        {hasDot && !isToday && (
                          <span className="w-1 h-1 rounded-full bg-amber-500 absolute bottom-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* 4. Notifikasi Reminder */}
            <div className="glass-panel p-5 bg-white border border-slate-200 rounded-xl shadow-sm space-y-4">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Reminder Wawancara</span>
              {registeredEvents.length === 0 ? (
                <p className="text-[10px] text-slate-400 text-center py-2">Belum ada reminder jadwal aktif.</p>
              ) : (
                <div className="space-y-3">
                  {registeredEvents.map(event => {
                    const reg = registrations.find(r => r.event_id === event.event_id);
                    if (!reg || !reg.interview_schedule) return null;
                    
                    return (
                      <div key={`rem-${event.event_id}`} className="p-3 bg-slate-50 border border-slate-150 rounded-xl flex items-start gap-2.5">
                        <div className="p-1.5 bg-emerald-50 border border-emerald-100 text-emerald-600 rounded-lg">
                          <BellRing className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] font-extrabold text-slate-800 truncate">{event.nama_event}</p>
                          <p className="text-[9px] text-indigo-600 font-semibold mt-1">
                            Wawancara: {reg.interview_schedule}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

          </div>

        </div>

      </main>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-white border border-slate-200 shadow-2xl animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className="p-1 rounded-full bg-emerald-50 text-emerald-600">
            <UserCheck className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold text-slate-700">{toast}</p>
        </div>
      )}
    </div>
  );
}
