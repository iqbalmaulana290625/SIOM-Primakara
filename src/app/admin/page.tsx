'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import InterestCharts from '@/components/InterestCharts';
import { db } from '@/lib/db';
import type { Event, User, Pendaftaran } from '@/lib/db';
import { Trash2, Edit3, Plus, Users, BarChart3, Settings, Download, X, Check, Save, Shuffle, FileText, CheckCircle2 } from 'lucide-react';

export default function DashboardAdmin() {
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'analytics' | 'manage'>('analytics');
  
  // Modal & Edit States
  const [showEventForm, setShowEventForm] = useState(false);
  const [editingEvent, setEditingEvent] = useState<Event | null>(null);
  const [selectedEventIdForUsers, setSelectedEventIdForUsers] = useState<string | null>(null);
  const [participants, setParticipants] = useState<Pendaftaran[]>([]);
  const [toast, setToast] = useState<string | null>(null);

  // Rubrik Wawancara Modal States
  const [scoringParticipant, setScoringParticipant] = useState<Pendaftaran | null>(null);
  const [scores, setScores] = useState({
    komitmen: 80,
    komunikasi: 80,
    kerjasama: 80
  });
  const [interviewStatus, setInterviewStatus] = useState<Pendaftaran['interview_status']>('Belum Wawancara');
  const [assignedDivision, setAssignedDivision] = useState('');
  const [interviewSchedule, setInterviewSchedule] = useState('');

  // Form Fields
  const [formData, setFormData] = useState({
    nama_event: '',
    deskripsi: '',
    tanggal: '',
    lokasi: '',
    level_organisasi: 'Level 3' as Event['level_organisasi'],
    penyelenggara: 'BEM Primakara',
    kementerian: '',
    tipe_event: 'Kegiatan' as Event['tipe_event'],
    registration_deadline: '',
    whatsapp_group_link: '',
    custom_questions: ['Motivasi mengikuti kegiatan?', 'Pilihan divisi pilihan pertama?'] as string[]
  });

  // Dynamic custom questions creator
  const [newQuestionText, setNewQuestionText] = useState('');

  // Load Data
  const loadData = async (userScope?: string) => {
    const allEvents = await db.getEvents(userScope);
    setEvents(allEvents);
    const analytics = await db.getAnalyticsData();
    setAnalyticsData(analytics);
  };

  useEffect(() => {
    import('@/lib/db').then(async (m) => {
      m.initMockDatabase();
      const user = await m.db.getCurrentUser();
      
      if (!user) {
        router.push('/login');
        return;
      }

      if (user.role !== 'Admin') {
        router.push('/dashboard');
        return;
      }

      setCurrentUser(user);
      
      // Auto-fill organizer name based on admin scope
      if (user.org_scope && user.org_scope !== 'BEM' && user.org_scope !== 'All') {
        let defaultOrgName = 'BEM Primakara';
        if (user.org_scope === 'DPM') defaultOrgName = 'DPM Primakara';
        else if (user.org_scope === 'HIMA IF') defaultOrgName = 'HIMA Informatika';
        else if (user.org_scope === 'UKM Olahraga') defaultOrgName = 'UKM Olahraga';
        
        const scope = user.org_scope;
        setFormData(prev => ({
          ...prev,
          penyelenggara: defaultOrgName,
          level_organisasi: scope === 'DPM' ? 'Level 3' : scope.includes('HIMA') ? 'Level 2' : 'Level 1'
        }));
      }

      await loadData(user.org_scope);
      setLoading(false);
    });

    const handleLoginChange = async () => {
      const user = await db.getCurrentUser();
      if (!user || user.role !== 'Admin') {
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

  // Open List of Participants
  const fetchParticipants = React.useCallback(async (evtId: string) => {
    const regs = await db.getRegistrationsForEvent(evtId);
    setParticipants(regs);
  }, []);

  useEffect(() => {
    if (selectedEventIdForUsers) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchParticipants(selectedEventIdForUsers);
    } else {
      setParticipants([]);
    }
  }, [selectedEventIdForUsers, fetchParticipants]);

  // Handle Delete Event
  const handleDeleteEvent = async (eventId: string, eventName: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus event "${eventName}"? Tindakan ini permanen.`)) {
      const success = await db.deleteEvent(eventId);
      if (success) {
        showToast(`Berhasil menghapus event "${eventName}".`);
        await loadData(currentUser?.org_scope);
      }
    }
  };

  // Handle Toggle Selesai Event (Penerbitan Sertifikat)
  const handleCompleteEvent = async (eventId: string, eventName: string) => {
    if (confirm(`Apakah Anda yakin ingin menyelesaikan event "${eventName}"? Mahasiswa yang dinyatakan LOLOS wawancara akan mendapatkan sertifikat otomatis di dashboard mereka.`)) {
      const success = await db.completeEvent(eventId);
      if (success) {
        showToast(`Event "${eventName}" dinyatakan SELESAI. Sertifikat kepanitiaan telah terbit.`);
        await loadData(currentUser?.org_scope);
      }
    }
  };

  // Handle Form Submission (Add / Update)
  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.nama_event || !formData.deskripsi || !formData.tanggal || !formData.lokasi || !formData.registration_deadline || !formData.whatsapp_group_link) {
      alert('Mohon lengkapi semua field utama (termasuk Batas Waktu & Link WA).');
      return;
    }

    try {
      if (editingEvent) {
        // Edit mode
        const updatedEvent: Event = {
          ...editingEvent,
          ...formData
        };
        await db.updateEvent(updatedEvent);
        showToast(`Berhasil memperbarui event "${formData.nama_event}".`);
      } else {
        // Add new mode
        await db.addEvent(formData);
        showToast(`Berhasil menambahkan event "${formData.nama_event}".`);
      }
      
      // Reset Form
      setShowEventForm(false);
      setEditingEvent(null);
      setFormData({
        nama_event: '',
        deskripsi: '',
        tanggal: '',
        lokasi: '',
        level_organisasi: currentUser?.org_scope === 'DPM' ? 'Level 3' : currentUser?.org_scope?.includes('HIMA') ? 'Level 2' : currentUser?.org_scope?.includes('UKM') ? 'Level 1' : 'Level 3',
        penyelenggara: currentUser?.org_scope && currentUser.org_scope !== 'BEM' ? formData.penyelenggara : 'BEM Primakara',
        kementerian: '',
        tipe_event: 'Kegiatan',
        registration_deadline: '',
        whatsapp_group_link: '',
        custom_questions: ['Motivasi mengikuti kegiatan?', 'Pilihan divisi pilihan pertama?']
      });
      await loadData(currentUser?.org_scope);
    } catch {
      alert('Terjadi kesalahan saat menyimpan event.');
    }
  };

  // Trigger Edit Mode
  const handleEditClick = (event: Event) => {
    setEditingEvent(event);
    setFormData({
      nama_event: event.nama_event,
      deskripsi: event.deskripsi,
      tanggal: event.tanggal,
      lokasi: event.lokasi,
      level_organisasi: event.level_organisasi,
      penyelenggara: event.penyelenggara,
      kementerian: event.kementerian || '',
      tipe_event: event.tipe_event,
      registration_deadline: event.registration_deadline || '',
      whatsapp_group_link: event.whatsapp_group_link || '',
      custom_questions: event.custom_questions || []
    });
    setShowEventForm(true);
  };

  // Questions Manager helpers
  const handleAddQuestion = () => {
    if (newQuestionText.trim()) {
      setFormData(prev => ({
        ...prev,
        custom_questions: [...prev.custom_questions, newQuestionText.trim()]
      }));
      setNewQuestionText('');
    }
  };

  const handleRemoveQuestion = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      custom_questions: prev.custom_questions.filter((_, i) => i !== idx)
    }));
  };

  // Candidates List Manipulations
  const handleShuffleCandidates = () => {
    const shuffled = [...participants].sort(() => Math.random() - 0.5);
    setParticipants(shuffled);
    showToast('Urutan calon panitia berhasil diacak.');
  };

  const handleSortCandidatesByDate = () => {
    const sorted = [...participants].sort((a, b) => 
      new Date(a.tanggal_daftar).getTime() - new Date(b.tanggal_daftar).getTime()
    );
    setParticipants(sorted);
    showToast('Daftar pendaftar diurutkan berdasarkan tanggal daftar tertua.');
  };

  // Open Score Modal for Candidate
  const handleOpenScoreModal = (p: Pendaftaran) => {
    setScoringParticipant(p);
    setScores({
      komitmen: p.wawancara_scores?.komitmen || 80,
      komunikasi: p.wawancara_scores?.komunikasi || 80,
      kerjasama: p.wawancara_scores?.kerjasama || 80
    });
    setInterviewStatus(p.interview_status || 'Belum Wawancara');
    setAssignedDivision(p.assigned_division || '');
    setInterviewSchedule(p.interview_schedule || '');
  };

  // Save Rubric Evaluation
  const handleSaveRubric = async () => {
    if (!scoringParticipant) return;

    const updatedReg: Pendaftaran = {
      ...scoringParticipant,
      interview_status: interviewStatus,
      interview_schedule: interviewSchedule || undefined,
      assigned_division: interviewStatus === 'Lolos' ? assignedDivision || 'Belum Ditentukan' : undefined,
      wawancara_scores: scores
    };

    await db.updateRegistration(updatedReg);
    showToast(`Penilaian wawancara untuk "${scoringParticipant.user_nama}" berhasil disimpan.`);
    setScoringParticipant(null);
    if (selectedEventIdForUsers) {
      await fetchParticipants(selectedEventIdForUsers);
    }
  };

  // Publish Wawancara Results to Students
  const handlePublishResults = async () => {
    if (participants.length === 0) return;
    
    if (confirm('Apakah Anda yakin ingin mempublikasikan hasil wawancara ini? Mahasiswa akan dapat melihat status kelulusan dan divisi mereka di dashboard.')) {
      const updatedParticipants = await Promise.all(participants.map(async p => {
        const updated = { ...p, is_published: true };
        await db.updateRegistration(updated);
        return updated;
      }));
      setParticipants(updatedParticipants);
      showToast('Hasil wawancara berhasil dipublikasikan ke mahasiswa!');
    }
  };

  // Export CSV Helper
  const handleExportCSV = (eventName: string) => {
    if (participants.length === 0) {
      alert('Tidak ada peserta untuk diekspor.');
      return;
    }
    
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Pendaftaran ID,NIM,Nama Mahasiswa,Email,No. WhatsApp,Status Wawancara,Divisi Ditetapkan,Skor Rata-rata\n';
    
    participants.forEach(p => {
      const avgScore = p.wawancara_scores 
        ? ((p.wawancara_scores.komitmen + p.wawancara_scores.komunikasi + p.wawancara_scores.kerjasama) / 3).toFixed(1)
        : '-';
      csvContent += `"${p.pendaftaran_id}","${p.user_nim}","${p.user_nama}","${p.user_email}","${p.user_no_telp}","${p.interview_status}","${p.assigned_division || '-'}","${avgScore}"\n`;
    });
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CalonPanitia_${eventName.replace(/\s+/g, '_')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Data calon panitia berhasil diekspor ke file CSV.');
  };

  // Level Badge helper
  const getLevelBadgeStyles = (level: string) => {
    switch (level) {
      case 'Level 3': return 'bg-purple-50 text-purple-700 border-purple-500/25';
      case 'Level 2': return 'bg-emerald-50 text-emerald-700 border-emerald-500/25';
      case 'Level 1': return 'bg-rose-50 text-rose-700 border-rose-500/25';
      default: return 'bg-amber-50 text-amber-700 border-amber-500/25';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex flex-col justify-center items-center">
        <div className="w-8 h-8 rounded-full border-4 border-t-brand-secondary border-slate-200 animate-spin" />
        <span className="text-xs text-slate-500 mt-3 font-semibold">Memuat dashboard admin...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative">
      {/* Background Decor */}
      <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-brand-secondary/5 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-[400px] h-[400px] bg-brand-primary/5 rounded-full filter blur-[120px] pointer-events-none" />

      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-12 w-full relative z-10 flex-1">
        
        {/* Admin Header */}
        <div className="glass-panel p-6 rounded-2xl mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-2xl font-black text-slate-800">Hub Analisis & Manajemen</h2>
              <span className="px-2 py-0.5 rounded bg-purple-50 border border-purple-500/30 text-[10px] font-black text-purple-700 uppercase tracking-wide">
                {currentUser?.org_scope} Admin
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              {currentUser?.org_scope === 'BEM'
                ? 'Kelola publikasi seluruh kegiatan organisasi kampus dan pantau analitik minat.'
                : `Kelola publikasi kegiatan organisasi khusus untuk ${formData.penyelenggara}.`}
            </p>
          </div>

          {/* Navigation and Add buttons */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-slate-50 p-1 rounded-xl border border-slate-100 flex gap-1">
              <button
                onClick={() => setActiveTab('analytics')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'analytics' ? 'bg-purple-500/20 text-purple-300 border border-purple-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Analisis Minat
              </button>
              <button
                onClick={() => setActiveTab('manage')}
                className={`px-4 py-2 rounded-lg text-xs font-bold transition-colors flex items-center gap-1.5 ${
                  activeTab === 'manage' ? 'bg-purple-500/20 text-purple-300 border border-purple-200' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                <Settings className="w-3.5 h-3.5" />
                Kelola Event
              </button>
            </div>

            <button
              onClick={() => {
                setEditingEvent(null);
                setFormData(prev => ({
                  ...prev,
                  nama_event: '',
                  deskripsi: '',
                  tanggal: '',
                  lokasi: '',
                  kementerian: '',
                  tipe_event: 'Kepanitiaan', // Default kepanitiaan
                  registration_deadline: '',
                  whatsapp_group_link: '',
                  custom_questions: ['Motivasi mengikuti kegiatan?', 'Pilihan divisi pilihan pertama?']
                }));
                setShowEventForm(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-slate-800 font-extrabold text-xs flex items-center gap-1.5 transition-all shadow-sm hover:shadow-purple-500/25"
            >
              <Plus className="w-4 h-4" />
              Event Baru
            </button>
          </div>
        </div>

        {/* Tab Contents */}
        {activeTab === 'analytics' ? (
          analyticsData && <InterestCharts data={analyticsData} />
        ) : (
          /* Manage Events List */
          <div className="glass-panel rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
              <h3 className="text-sm font-extrabold text-slate-800">Daftar Publikasi Event Aktif</h3>
              <span className="text-[10px] bg-slate-50 border border-slate-200 px-2 py-0.5 rounded text-slate-500 font-bold">
                {events.length} Event Terdaftar
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    <th className="px-6 py-4">Nama Event</th>
                    <th className="px-6 py-4">Tingkat</th>
                    <th className="px-6 py-4">Penyelenggara / Kementerian</th>
                    <th className="px-6 py-4">Tenggat Waktu</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs text-slate-600">
                  {events.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-6 py-12 text-center text-slate-500">
                        Belum ada event yang dipublikasikan untuk cakupan organisasi Anda.
                      </td>
                    </tr>
                  ) : (
                    events.map(event => {
                      const isClosed = event.status === 'Selesai' || new Date() > new Date(event.registration_deadline);
                      return (
                        <tr key={event.event_id} className="hover:bg-slate-50 transition-colors">
                          <td className="px-6 py-4 font-bold text-slate-800 max-w-[200px] truncate" title={event.nama_event}>
                            <div>{event.nama_event}</div>
                            <span className={`text-[9px] font-black uppercase inline-block mt-0.5 ${
                              event.tipe_event === 'Kepanitiaan' ? 'text-pink-700' : 'text-cyan-700'
                            }`}>
                              {event.tipe_event}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded border text-[9px] font-extrabold ${getLevelBadgeStyles(event.level_organisasi)}`}>
                              {event.level_organisasi}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold text-slate-700">{event.penyelenggara}</div>
                            <div className="text-[10px] text-slate-500 mt-0.5">{event.kementerian || '-'}</div>
                          </td>
                          <td className="px-6 py-4">
                            <div className="font-semibold">{event.registration_deadline}</div>
                            <span className={`text-[9px] font-bold ${isClosed ? 'text-rose-700' : 'text-emerald-700'}`}>
                              {isClosed ? 'Pendaftaran Tutup' : 'Pendaftaran Buka'}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-0.5 rounded-full text-[9px] font-black border ${
                              event.status === 'Selesai'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-500/30'
                                : 'bg-indigo-50 text-indigo-700 border-indigo-500/30'
                            }`}>
                              {event.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex items-center justify-center gap-1.5">
                              {/* View Participants */}
                              <button
                                onClick={() => setSelectedEventIdForUsers(event.event_id)}
                                className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-slate-600 hover:text-slate-800 hover:bg-slate-100 hover:border-white/15 transition-colors"
                                title="Kelola Calon Panitia / Wawancara"
                              >
                                <Users className="w-4 h-4" />
                              </button>
                              
                              {/* Complete Event (Tandai Selesai) */}
                              {event.status === 'Aktif' && (
                                <button
                                  onClick={() => handleCompleteEvent(event.event_id, event.nama_event)}
                                  className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-emerald-700 hover:text-emerald-300 hover:bg-emerald-50 hover:border-emerald-200 transition-colors"
                                  title="Selesaikan & Terbitkan Sertifikat"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}

                              {/* Edit */}
                              <button
                                onClick={() => handleEditClick(event)}
                                className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-indigo-700 hover:text-indigo-300 hover:bg-indigo-50 hover:border-indigo-200 transition-colors"
                                title="Edit Event"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteEvent(event.event_id, event.nama_event)}
                                className="p-2 rounded-lg bg-slate-50 border border-slate-100 text-rose-700 hover:text-rose-300 hover:bg-rose-50 hover:border-rose-200 transition-colors"
                                title="Hapus Event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </main>

      {/* EVENT FORM MODAL (Add / Edit) */}
      {showEventForm && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-lg glass-panel rounded-2xl border border-white/15 max-h-[90vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-extrabold text-slate-800 text-base">
                {editingEvent ? 'Ubah Informasi Event' : 'Publikasikan Event Baru'}
              </h3>
              <button
                onClick={() => {
                  setShowEventForm(false);
                  setEditingEvent(null);
                }}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmitForm} className="overflow-y-auto p-6 space-y-4 flex-1">
              
              {/* Event Name */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nama Event</label>
                <input
                  type="text"
                  placeholder="Misal: Seminar Nasional AI BEM"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors"
                  value={formData.nama_event}
                  onChange={e => setFormData({ ...formData, nama_event: e.target.value })}
                  required
                />
              </div>

              {/* Event Description */}
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Deskripsi Lengkap</label>
                <textarea
                  placeholder="Jelaskan detail kegiatan, tujuan, dan divisi kepanitiaan..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors h-20 resize-none"
                  value={formData.deskripsi}
                  onChange={e => setFormData({ ...formData, deskripsi: e.target.value })}
                  required
                />
              </div>

              {/* Row: Tanggal & Lokasi */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tanggal Pelaksanaan</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 outline-none transition-colors"
                    value={formData.tanggal}
                    onChange={e => setFormData({ ...formData, tanggal: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Lokasi Kegiatan</label>
                  <input
                    type="text"
                    placeholder="Misal: Aula / Lab Komputer"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors"
                    value={formData.lokasi}
                    onChange={e => setFormData({ ...formData, lokasi: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Row: Deadline & WhatsApp Group Link */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Batas Waktu Pendaftaran</label>
                  <input
                    type="date"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 outline-none transition-colors"
                    value={formData.registration_deadline}
                    onChange={e => setFormData({ ...formData, registration_deadline: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Link Grup WhatsApp</label>
                  <input
                    type="url"
                    placeholder="https://chat.whatsapp.com/..."
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors"
                    value={formData.whatsapp_group_link}
                    onChange={e => setFormData({ ...formData, whatsapp_group_link: e.target.value })}
                    required
                  />
                </div>
              </div>

              {/* Row: Level & Tipe */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Level Organisasi</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-600 outline-none transition-colors"
                    value={formData.level_organisasi}
                    onChange={e => setFormData({ ...formData, level_organisasi: e.target.value as Event['level_organisasi'] })}
                    disabled={currentUser?.org_scope !== 'BEM' && currentUser?.org_scope !== 'All'}
                  >
                    <option value="Level 3">Level 3 (BEM/DPM)</option>
                    <option value="Level 2">Level 2 (HIMA)</option>
                    <option value="Level 1">Level 1 (UKM)</option>
                    <option value="General">General (Rektorat)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Tipe Event</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-600 outline-none transition-colors"
                    value={formData.tipe_event}
                    onChange={e => setFormData({ ...formData, tipe_event: e.target.value as Event['tipe_event'] })}
                  >
                    <option value="Kegiatan">Kegiatan</option>
                    <option value="Kepanitiaan">Kepanitiaan</option>
                  </select>
                </div>
              </div>

              {/* Row: Penyelenggara & Kementerian */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nama Organisasi</label>
                  <input
                    type="text"
                    placeholder="Misal: BEM Primakara / HIMA IF"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors disabled:opacity-60"
                    value={formData.penyelenggara}
                    onChange={e => setFormData({ ...formData, penyelenggara: e.target.value })}
                    required
                    disabled={currentUser?.org_scope !== 'BEM' && currentUser?.org_scope !== 'All'}
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Kementerian / Bidang Pelaksana</label>
                  <input
                    type="text"
                    placeholder="Misal: Kementerian PSDM BEM"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-purple-500 focus:bg-white rounded-xl py-2.5 px-4 text-xs text-slate-800 placeholder-slate-500 outline-none transition-colors"
                    value={formData.kementerian}
                    onChange={e => setFormData({ ...formData, kementerian: e.target.value })}
                  />
                </div>
              </div>

              {/* Dynamic Questions Builder */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Formulir Pendaftaran Dinamis (Pertanyaan Kustom)</label>
                
                {/* List of current questions */}
                <div className="space-y-2 max-h-24 overflow-y-auto">
                  {formData.custom_questions.map((q, idx) => (
                    <div key={idx} className="flex items-center justify-between gap-3 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <span className="text-[11px] text-slate-600 truncate">{q}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveQuestion(idx)}
                        className="text-[10px] font-bold text-rose-700 hover:text-rose-300 transition-colors"
                      >
                        Hapus
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new question input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Tulis pertanyaan kustom baru..."
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 placeholder-slate-500 outline-none"
                    value={newQuestionText}
                    onChange={e => setNewQuestionText(e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={handleAddQuestion}
                    className="px-3 py-2 rounded-xl bg-purple-600/30 border border-purple-500/30 hover:bg-purple-600 text-slate-800 text-xs font-bold transition-all"
                  >
                    Tambah
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowEventForm(false);
                    setEditingEvent(null);
                  }}
                  className="px-4 py-2.5 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-slate-800 font-extrabold text-xs flex items-center gap-1.5 shadow-sm"
                >
                  <Save className="w-4 h-4" />
                  Simpan Event
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* PARTICIPANTS & CANDIDATES LIST MODAL */}
      {selectedEventIdForUsers && (
        <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-3xl glass-panel rounded-2xl border border-white/15 max-h-[85vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-50">
              <div>
                <h3 className="font-extrabold text-slate-800 text-base">Kelola Calon Panitia & Penilaian</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  {participants.length > 0 ? participants[0].event_nama : 'Event'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleShuffleCandidates}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
                  title="Acak urutan giliran wawancara"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Acak Urutan
                </button>
                <button
                  onClick={handleSortCandidatesByDate}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:text-slate-800 text-[11px] font-bold flex items-center gap-1 transition-colors"
                  title="Urutkan berdasarkan waktu daftar"
                >
                  Urutkan Daftar
                </button>
                <button
                  onClick={() => setSelectedEventIdForUsers(null)}
                  className="p-1 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-50 transition-colors border border-transparent hover:border-slate-200"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Candidate list container */}
            <div className="p-6 overflow-y-auto flex-1 space-y-4">
              {participants.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs">
                  Belum ada mahasiswa yang mendaftar pada event/kepanitiaan ini.
                </div>
              ) : (
                <div className="space-y-4">
                  {participants.map(p => {
                    const hasScores = p.wawancara_scores;
                    const avgScore = hasScores
                      ? Math.round((hasScores.komitmen + hasScores.komunikasi + hasScores.kerjasama) / 3)
                      : null;
                    
                    return (
                      <div key={p.pendaftaran_id} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col space-y-3 hover:border-slate-200 transition-colors">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                          {/* Student identity */}
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="text-xs font-bold text-slate-800">{p.user_nama}</span>
                              <span className="text-[10px] text-slate-500">NIM: {p.user_nim}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 mt-0.5">{p.user_email} • WA: {p.user_no_telp}</p>
                          </div>
                          
                          {/* Scoring / status badge */}
                          <div className="flex items-center gap-2">
                            {avgScore && (
                              <span className="px-2 py-0.5 rounded bg-brand-primary/10 border border-brand-primary/20 text-[10px] font-bold text-indigo-700">
                                Rata-rata: {avgScore}
                              </span>
                            )}
                            <span className={`px-2.5 py-0.5 rounded text-[10px] font-black border uppercase tracking-wider ${
                              p.interview_status === 'Lolos' ? 'bg-emerald-50 text-emerald-700 border-emerald-500/30' :
                              p.interview_status === 'Tidak Lolos' ? 'bg-rose-50 text-rose-700 border-rose-500/30' :
                              'bg-slate-50 text-slate-500 border-slate-200'
                            }`}>
                              {p.interview_status}
                            </span>
                            {p.assigned_division && (
                              <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[10px] font-bold text-amber-700">
                                {p.assigned_division}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Answers mapping */}
                        <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-2 text-[11px] text-slate-500">
                          <p className="font-bold text-slate-600">Jawaban Pertanyaan Pendaftaran:</p>
                          {Object.keys(p.custom_answers).map((q, qidx) => (
                            <div key={qidx} className="space-y-0.5 pl-2 border-l border-slate-200">
                              <p className="text-slate-500 font-semibold italic">Q: {q}</p>
                              <p className="text-slate-600">A: {p.custom_answers[q]}</p>
                            </div>
                          ))}
                        </div>

                        {/* Interview scheduling and scoring action */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100 text-[11px]">
                          <span className="text-slate-500">
                            {p.interview_schedule 
                              ? `Jadwal Wawancara: ${p.interview_schedule}`
                              : 'Jadwal Wawancara: Belum Ditetapkan'}
                          </span>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleOpenScoreModal(p)}
                              className="px-3.5 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-slate-800 border border-purple-200 text-[11px] font-bold transition-colors flex items-center gap-1"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              Penilaian Wawancara
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                Total: {participants.length} Calon Panitia
              </span>
              <div className="flex gap-2">
                <button
                  onClick={handlePublishResults}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-slate-800 font-extrabold text-xs flex items-center gap-1 transition-colors"
                  disabled={participants.length === 0}
                >
                  <Check className="w-3.5 h-3.5" />
                  Publikasikan Hasil
                </button>
                {participants.length > 0 && (
                  <button
                    onClick={() => handleExportCSV(participants[0].event_nama || 'Event')}
                    className="px-4 py-2 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-800 border border-slate-200 hover:border-slate-400 font-extrabold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Ekspor CSV
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* RUBRIK PENILAIAN WAWANCARA MODAL (Nested) */}
      {scoringParticipant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="w-full max-w-md glass-panel rounded-2xl border border-white/15 p-6 space-y-5 animate-in fade-in zoom-in-95 duration-200">
            
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-slate-800 text-base">Penilaian Wawancara</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">{scoringParticipant.user_nama}</p>
              </div>
              <button
                onClick={() => setScoringParticipant(null)}
                className="p-1 rounded-lg text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Rubric Criteria Inputs */}
            <div className="space-y-4">
              
              {/* Score 1 */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700">1. Komitmen & Tanggung Jawab</span>
                  <span className="font-black text-purple-700">{scores.komitmen} / 100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  value={scores.komitmen}
                  onChange={e => setScores({ ...scores, komitmen: parseInt(e.target.value) })}
                />
              </div>

              {/* Score 2 */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700">2. Kemampuan Komunikasi</span>
                  <span className="font-black text-purple-700">{scores.komunikasi} / 100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  value={scores.komunikasi}
                  onChange={e => setScores({ ...scores, komunikasi: parseInt(e.target.value) })}
                />
              </div>

              {/* Score 3 */}
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-bold text-slate-700">3. Kerja Sama Tim & Problem Solving</span>
                  <span className="font-black text-purple-700">{scores.kerjasama} / 100</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-purple-500"
                  value={scores.kerjasama}
                  onChange={e => setScores({ ...scores, kerjasama: parseInt(e.target.value) })}
                />
              </div>

              {/* Scheduling field */}
              <div className="space-y-1 pt-2 border-t border-slate-100">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Jadwal Wawancara</label>
                <input
                  type="text"
                  placeholder="Misal: Sabtu, 20 Juni 2026 - 10:00 WITA"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800"
                  value={interviewSchedule}
                  onChange={e => setInterviewSchedule(e.target.value)}
                />
              </div>

              {/* Status Selector */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Status Kelulusan</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-600"
                    value={interviewStatus}
                    onChange={e => setInterviewStatus(e.target.value as Pendaftaran['interview_status'])}
                  >
                    <option value="Belum Wawancara">Belum Wawancara</option>
                    <option value="Lolos">Lolos Wawancara</option>
                    <option value="Tidak Lolos">Tidak Lolos</option>
                  </select>
                </div>
                
                {/* Division Assignment (active only if Lolos) */}
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Penempatan Divisi</label>
                  <input
                    type="text"
                    placeholder="Misal: Divisi Acara"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2 px-3 text-xs text-slate-800 disabled:opacity-50"
                    value={assignedDivision}
                    onChange={e => setAssignedDivision(e.target.value)}
                    disabled={interviewStatus !== 'Lolos'}
                  />
                </div>
              </div>

            </div>

            {/* Action buttons */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setScoringParticipant(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-500 hover:text-slate-800"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveRubric}
                className="px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-slate-800 font-extrabold text-xs flex items-center gap-1.5"
              >
                <Save className="w-4 h-4" />
                Simpan Nilai
              </button>
            </div>

          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-xl glass-panel border border-purple-500/30 shadow-2xl">
          <div className="p-1 rounded-full bg-purple-50 text-purple-700">
            <Check className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold text-slate-700">{toast}</p>
        </div>
      )}

    </div>
  );
}
