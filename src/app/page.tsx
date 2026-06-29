'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import EventCard from '@/components/EventCard';
import { db } from '@/lib/db';
import type { Event, User } from '@/lib/db';
import { Search, Filter, Layers, Check, X, Calendar, MapPin, Award, ShieldAlert, Sparkles, MessageSquare, AlertCircle } from 'lucide-react';

export default function LandingPage() {
  const router = useRouter();
  const [events, setEvents] = useState<Event[]>([]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [registeredIds, setRegisteredIds] = useState<string[]>([]);
  
  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('All');
  const [selectedType, setSelectedType] = useState<string>('All');
  
  // Custom Registration Form Modal
  const [showRegForm, setShowRegForm] = useState(false);
  const [selectedEventForReg, setSelectedEventForReg] = useState<Event | null>(null);
  const [customAnswers, setCustomAnswers] = useState<Record<string, string>>({});
  
  // Registration Success Modal (WhatsApp Group Redirect)
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successEvent, setSuccessEvent] = useState<Event | null>(null);

  // Detail Modal & Toast States
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);
  const [toast, setToast] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Load Data
  const loadData = async () => {
    const allEvents = await db.getEvents();
    setEvents(allEvents);
    
    const user = await db.getCurrentUser();
    setCurrentUser(user);
    
    if (user) {
      const regs = await db.getRegistrationsForUser(user.user_id);
      setRegisteredIds(regs.map(r => r.event_id));
    }
  };

  useEffect(() => {
    import('@/lib/db').then(async (m) => {
      m.initMockDatabase();
      await loadData();
    });

    const handleLoginChange = async () => {
      await loadData();
    };
    window.addEventListener('user-login-change', handleLoginChange);
    return () => window.removeEventListener('user-login-change', handleLoginChange);
  }, []);

  // Filter Logic calculated on render (Performance Optimization)
  const filteredEvents = events.filter(e => {
    // Search query filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      if (!e.nama_event.toLowerCase().includes(query) &&
          !e.deskripsi.toLowerCase().includes(query) &&
          !e.penyelenggara.toLowerCase().includes(query)) {
        return false;
      }
    }

    // Level filter
    if (selectedLevel !== 'All' && e.level_organisasi !== selectedLevel) {
      return false;
    }

    // Type filter
    if (selectedType !== 'All' && e.tipe_event !== selectedType) {
      return false;
    }

    return true;
  });

  // Show Toast Helper
  const showToast = (text: string, type: 'success' | 'error' = 'success') => {
    setToast({ text, type });
    setTimeout(() => setToast(null), 3500);
  };

  // Handle Registration Click (Gate check)
  const handleRegisterClick = (event: Event) => {
    if (!currentUser) {
      showToast('Silakan masuk (login) terlebih dahulu untuk mendaftar event.', 'error');
      router.push('/login');
      return;
    }

    // Cek kelengkapan profil mahasiswa (NIM & No Telp wajib)
    if (!currentUser.nim || !currentUser.no_telp) {
      showToast('Silakan lengkapi NIM dan No. WhatsApp di Edit Profil terlebih dahulu.', 'error');
      return;
    }

    const isAlreadyRegistered = registeredIds.includes(event.event_id);
    
    if (isAlreadyRegistered) {
      // Jika sudah terdaftar, langsung batalkan
      handleCancelRegistration(event);
    } else {
      // Jika belum, buka form pertanyaan kustom
      setSelectedEventForReg(event);
      // Reset answers
      const initialAnswers: Record<string, string> = {};
      (event.custom_questions || []).forEach(q => {
        initialAnswers[q] = '';
      });
      setCustomAnswers(initialAnswers);
      setShowRegForm(true);
    }
  };

  // Cancel Pendaftaran
  const handleCancelRegistration = async (event: Event) => {
    if (!currentUser) return;
    if (confirm(`Apakah Anda yakin ingin membatalkan pendaftaran pada "${event.nama_event}"?`)) {
      const success = await db.cancelRegistration(currentUser.user_id, event.event_id);
      if (success) {
        setRegisteredIds(prev => prev.filter(id => id !== event.event_id));
        showToast(`Pendaftaran pada "${event.nama_event}" telah dibatalkan.`);
      }
    }
  };

  // Submit Registration Form
  const handleRegFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedEventForReg) return;

    try {
      await db.registerToEvent(currentUser.user_id, selectedEventForReg.event_id, customAnswers);
      setRegisteredIds(prev => [...prev, selectedEventForReg.event_id]);
      
      // Close form and open WhatsApp Success Modal
      setShowRegForm(false);
      setSuccessEvent(selectedEventForReg);
      setShowSuccessModal(true);
      
      // Reset
      setSelectedEventForReg(null);
      setCustomAnswers({});
      
      showToast(`Pendaftaran berhasil dikirim!`);
    } catch {
      alert('Gagal mengirim pendaftaran.');
    }
  };

  // Deadline & Status Check helper
  const isRegistrationClosed = (event: Event) => {
    if (event.status === 'Selesai') return true;
    const deadline = new Date(event.registration_deadline);
    const today = new Date();
    deadline.setHours(23, 59, 59, 999);
    return today > deadline;
  };

  // Level Styling helper
  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Level 3': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'Level 2': return 'text-emerald-600 bg-emerald-50 border-emerald-200';
      case 'Level 1': return 'text-rose-600 bg-rose-50 border-rose-200';
      default: return 'text-amber-600 bg-amber-50 border-amber-200';
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800 flex flex-col relative">
      
      {/* Navbar Component */}
      <Navbar />

      {/* Hero Header Section */}
      <header className="max-w-7xl mx-auto px-6 pt-12 pb-8 w-full text-center relative z-10">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-100 border border-slate-200 text-xs font-bold text-slate-700 mb-5 shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          Kabinet Sekala Taksu BEM Primakara
        </div>
        <h2 className="text-3xl md:text-5xl font-black tracking-tight leading-tight text-slate-800 mb-4">
          Sistem Informasi <br className="hidden sm:inline" />
          <span className="text-[#0b1d37]">
            Organisasi Mahasiswa (SIOM)
          </span>
        </h2>
        <p className="max-w-2xl mx-auto text-slate-500 text-xs md:text-sm font-normal leading-relaxed mb-6">
          Akses jadwal terintegrasi, pendaftaran digital praktis, dan sistem pengingat otomatis untuk mendukung lingkungan organisasi yang inklusif, transparan, dan progresif di Primakara University.
        </p>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-6 pb-20 w-full relative z-10 flex-1">
        
        {/* Search & Filter Bar */}
        <div className="glass-panel p-5 rounded-2xl mb-8 space-y-4 shadow-sm border border-slate-200 bg-white">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search Input */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder="Cari event, kepanitiaan, atau nama penyelenggara..."
                className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-2.5 pl-11 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all duration-200"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
              />
            </div>
            {/* Filter Group: Level Organisasi */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-slate-500 mr-2 flex items-center gap-1">
                <Layers className="w-3.5 h-3.5" />
                Level:
              </span>
              {['All', 'Level 3', 'Level 2', 'Level 1', 'General'].map(level => (
                <button
                  key={level}
                  onClick={() => setSelectedLevel(level)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-all duration-200 ${
                    selectedLevel === level
                      ? level === 'Level 3' ? 'active-tab-level3' :
                        level === 'Level 2' ? 'active-tab-level2' :
                        level === 'Level 1' ? 'active-tab-level1' :
                        level === 'General' ? 'active-tab-general' : 'bg-brand-primary text-white border-brand-primary'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  {level === 'All' ? 'Semua' : level}
                </button>
              ))}
            </div>
          </div>

          {/* Sub Filter: Event Type */}
          <div className="flex items-center gap-1.5 pt-3.5 border-t border-slate-100 text-xs">
            <span className="font-bold text-slate-500 mr-2 flex items-center gap-1">
              <Filter className="w-3.5 h-3.5" />
              Tipe Event:
            </span>
            {['All', 'Kegiatan', 'Kepanitiaan'].map(type => (
              <button
                key={type}
                onClick={() => setSelectedType(type)}
                className={`px-3.5 py-1 rounded-full border transition-all duration-200 ${
                  selectedType === type
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                    : 'bg-slate-50 border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-100'
                }`}
              >
                {type === 'All' ? 'Semua Tipe' : type}
              </button>
            ))}
          </div>
        </div>

        {/* Info Box */}
        {currentUser && (!currentUser.nim || !currentUser.no_telp) && currentUser.role === 'Mahasiswa' && (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 mb-8 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 shrink-0" />
            <div className="text-xs text-amber-800 leading-normal">
              <strong>Pemberitahuan:</strong> Profil Anda belum lengkap (NIM/WhatsApp kosong). Silakan klik tombol **profil** di pojok kanan atas lalu klik **Edit Profil** untuk melengkapinya agar Anda bisa mendaftar kegiatan kepanitiaan.
            </div>
          </div>
        )}

        {/* Events Grid */}
        {filteredEvents.length === 0 ? (
          <div className="glass-panel bg-white border border-slate-200 rounded-2xl py-16 text-center flex flex-col items-center justify-center border-dashed border-2">
            <ShieldAlert className="w-10 h-10 text-slate-400 mb-3" />
            <h3 className="font-extrabold text-slate-800 text-base">Tidak Ada Event Ditemukan</h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Coba bersihkan pencarian atau ubah filter kategori organisasi untuk melihat daftar event lainnya.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredEvents.map(event => {
              const closed = isRegistrationClosed(event);
              return (
                <div key={event.event_id} className="relative h-full">
                  {closed && (
                    <div className="absolute top-4 left-4 z-20 bg-rose-600 text-white font-extrabold text-[9px] px-2 py-0.5 rounded-md uppercase tracking-wider shadow">
                      Pendaftaran Ditutup
                    </div>
                  )}
                  
                  <EventCard
                    event={event}
                    isRegistered={registeredIds.includes(event.event_id)}
                    isLoggedIn={!!currentUser}
                    userRole={currentUser?.role}
                    onRegisterToggle={closed ? undefined : () => handleRegisterClick(event)}
                    onViewDetails={() => setSelectedEvent(event)}
                  />
                </div>
              );
            })}
          </div>
        )}

      </main>

      {/* FOOTER */}
      <footer className="w-full border-t border-slate-200 py-6 mt-auto bg-white">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-center md:text-left">
            <p className="text-xs font-semibold text-slate-600">© 2026 SIOM Primakara. All rights reserved.</p>
            <p className="text-[10px] text-slate-400 mt-0.5">Mendukung visi Kabinet &quot;Sekala Taksu&quot; BEM Primakara University.</p>
          </div>
          <div className="flex gap-4 text-xs font-bold text-slate-500">
            <a href="#" className="hover:text-slate-800 transition-colors">Panduan Sistem</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-800 transition-colors">Syarat & Ketentuan</a>
          </div>
        </div>
      </footer>

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-white border border-slate-200 shadow-2xl max-w-sm animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div className={`p-1 rounded-full shrink-0 ${toast.type === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
            <Check className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold text-slate-700 leading-tight">{toast.text}</p>
        </div>
      )}

      {/* DYNAMIC REGISTRATION FORM MODAL */}
      {showRegForm && selectedEventForReg && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <div>
                <h3 className="font-extrabold text-slate-800 text-base">Formulir Pendaftaran</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">{selectedEventForReg.nama_event}</p>
              </div>
              <button
                onClick={() => {
                  setShowRegForm(false);
                  setSelectedEventForReg(null);
                }}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleRegFormSubmit} className="p-6 space-y-4 overflow-y-auto">
              
              {/* Info Pre-filled Student Details */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-slate-600 space-y-1">
                <p><strong>Nama:</strong> {currentUser?.nama}</p>
                <p><strong>NIM:</strong> {currentUser?.nim}</p>
                <p><strong>WhatsApp:</strong> {currentUser?.no_telp}</p>
                <span className="text-[9px] text-indigo-600 font-semibold block mt-1.5">
                  *Detail profil di atas diambil otomatis untuk kelengkapan berkas kepanitiaan.
                </span>
              </div>

              {/* Deadline Warn */}
              <div className="text-[10px] text-slate-500 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-500" />
                <span>Batas Waktu Pendaftaran: <strong>{selectedEventForReg.registration_deadline}</strong></span>
              </div>

              {/* Dynamic custom questions */}
              {(selectedEventForReg.custom_questions || []).map((question, index) => (
                <div key={index} className="space-y-1">
                  <label className="text-xs font-bold text-slate-700 block">{question}</label>
                  <textarea
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-400 outline-none h-20 resize-none transition-all"
                    placeholder="Tuliskan jawaban Anda di sini..."
                    value={customAnswers[question] || ''}
                    onChange={e => setCustomAnswers({ ...customAnswers, [question]: e.target.value })}
                    required
                  />
                </div>
              ))}

              {/* Submit Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowRegForm(false);
                    setSelectedEventForReg(null);
                  }}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-600"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold text-xs flex items-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  Kirim Pendaftaran
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* REGISTRATION SUCCESS & WHATSAPP REDIRECT MODAL */}
      {showSuccessModal && successEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-sm bg-white border border-slate-200 rounded-2xl shadow-2xl p-6 text-center animate-in fade-in zoom-in-95 duration-200">
            <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto text-emerald-600 mb-4">
              <Check className="w-7 h-7" />
            </div>
            
            <h3 className="text-lg font-black text-slate-800">Pendaftaran Berhasil!</h3>
            <p className="text-xs text-slate-500 mt-2 leading-relaxed">
              Anda telah terdaftar sebagai calon panitia untuk event **{successEvent.nama_event}**.
            </p>

            <div className="my-5 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <p className="text-[10px] text-slate-500">
                Silakan bergabung ke grup WhatsApp koordinasi calon panitia untuk info jadwal wawancara & tahapan berikutnya:
              </p>
              <a
                href={successEvent.whatsapp_group_link}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center justify-center gap-1.5 transition-colors shadow-sm"
              >
                <MessageSquare className="w-4 h-4" />
                Gabung Grup WhatsApp
              </a>
            </div>

            <button
              onClick={() => {
                setShowSuccessModal(false);
                setSuccessEvent(null);
              }}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold w-full transition-colors"
            >
              Kembali ke Beranda
            </button>
          </div>
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]">
          <div className="w-full max-w-2xl bg-white border border-slate-200 rounded-2xl shadow-2xl max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <div>
                <span className={`text-[9px] font-black px-2 py-0.5 rounded-full border uppercase tracking-wider ${getLevelColor(selectedEvent.level_organisasi)}`}>
                  {selectedEvent.level_organisasi}
                </span>
                <span className="text-[9px] font-black ml-2 px-2 py-0.5 rounded-full border border-slate-200 bg-white text-slate-600 uppercase tracking-wider">
                  {selectedEvent.tipe_event}
                </span>
              </div>
              <button
                onClick={() => setSelectedEvent(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors border border-transparent"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5 flex-1">
              <div>
                <h3 className="text-2xl font-black text-slate-800 leading-tight">{selectedEvent.nama_event}</h3>
                <p className="text-xs text-brand-primary font-bold mt-2 flex items-center gap-1.5">
                  <Award className="w-4 h-4" />
                  {selectedEvent.penyelenggara} • <span className="text-slate-500 font-semibold">{selectedEvent.kementerian}</span>
                </p>
              </div>

              {isRegistrationClosed(selectedEvent) && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-[11px] text-rose-600 flex items-center gap-2 font-semibold">
                  <ShieldAlert className="w-4 h-4 shrink-0" />
                  Pendaftaran event ini telah ditutup karena batas waktu terlewati atau event telah selesai dilaksanakan.
                </div>
              )}

              <div className="space-y-3 pt-3 border-t border-slate-100">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Deskripsi Kegiatan:</h4>
                <p className="text-sm text-slate-600 leading-relaxed font-light whitespace-pre-line">
                  {selectedEvent.deskripsi}
                </p>
              </div>

              {/* Details grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-5 border-t border-slate-100">
                <div className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <Calendar className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div>
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase">Tanggal Pelaksanaan</h5>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5">
                      {new Date(selectedEvent.tanggal).toLocaleDateString('id-ID', {
                        weekday: 'long',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <MapPin className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <h5 className="text-[10px] font-bold text-slate-400 uppercase">Lokasi Kegiatan</h5>
                    <p className="text-xs font-semibold text-slate-700 mt-0.5 truncate">{selectedEvent.lokasi}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-100 bg-slate-50 rounded-b-2xl flex items-center justify-end gap-3">
              <button
                onClick={() => setSelectedEvent(null)}
                className="px-5 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors"
              >
                Tutup
              </button>

              {currentUser && currentUser.role === 'Mahasiswa' ? (
                <button
                  onClick={() => {
                    handleRegisterClick(selectedEvent);
                    setSelectedEvent(null);
                  }}
                  className={`px-6 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all duration-200 ${
                    isRegistrationClosed(selectedEvent)
                      ? 'bg-slate-200 text-slate-400 border border-slate-300 cursor-not-allowed'
                      : registeredIds.includes(selectedEvent.event_id)
                        ? 'bg-rose-50 text-rose-600 border border-rose-200 hover:bg-rose-100'
                        : 'bg-brand-primary hover:bg-brand-primary/95 text-white shadow-sm'
                  }`}
                  disabled={isRegistrationClosed(selectedEvent) && !registeredIds.includes(selectedEvent.event_id)}
                >
                  {isRegistrationClosed(selectedEvent) && !registeredIds.includes(selectedEvent.event_id) ? (
                    'Pendaftaran Ditutup'
                  ) : registeredIds.includes(selectedEvent.event_id) ? (
                    <>
                      <X className="w-3.5 h-3.5" />
                      Batalkan Pendaftaran
                    </>
                  ) : (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      Daftar Sekarang
                    </>
                  )}
                </button>
              ) : !currentUser ? (
                <button
                  onClick={() => {
                    setSelectedEvent(null);
                    router.push('/login');
                  }}
                  className="px-6 py-2.5 rounded-xl text-xs font-extrabold bg-brand-primary text-white"
                >
                  Masuk Untuk Mendaftar
                </button>
              ) : null}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
