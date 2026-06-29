

export interface User {
  user_id: string;
  nama: string;
  email: string;
  role: 'Admin' | 'Mahasiswa';
  // Fitur Lanjutan:
  nim?: string;
  no_telp?: string;
  foto_profile?: string; // URL gambar atau preset avatar key
  org_scope?: 'BEM' | 'DPM' | 'HIMA IF' | 'HIMA SI' | 'UKM Olahraga' | 'All'; // Scope hak akses admin
}

export interface Event {
  event_id: string;
  nama_event: string;
  deskripsi: string;
  tanggal: string;
  lokasi: string;
  level_organisasi: 'Level 3' | 'Level 2' | 'Level 1' | 'General';
  penyelenggara: string;
  kementerian: string;
  tipe_event: 'Kegiatan' | 'Kepanitiaan';
  // Fitur Lanjutan:
  registration_deadline: string; // YYYY-MM-DD
  whatsapp_group_link: string;
  custom_questions: string[]; // List pertanyaan pendaftaran
  status: 'Aktif' | 'Selesai';
}

export interface Pendaftaran {
  pendaftaran_id: string;
  user_id: string;
  event_id: string;
  tanggal_daftar: string;
  user_nama?: string;
  user_email?: string;
  user_nim?: string;
  user_no_telp?: string;
  event_nama?: string;
  // Fitur Lanjutan:
  custom_answers: Record<string, string>; // { "pertanyaan_1": "jawaban_1" }
  interview_status: 'Belum Wawancara' | 'Lolos' | 'Tidak Lolos';
  interview_schedule?: string; // e.g. "Sabtu, 20 Juni 2026 - 10:00 WITA"
  assigned_division?: string; // Divisi yang didapatkan jika Lolos
  wawancara_scores?: {
    komitmen: number; // 1-100
    komunikasi: number; // 1-100
    kerjasama: number; // 1-100
  };
  is_published?: boolean; // Apakah hasil wawancara dipublikasi ke mahasiswa
}

// Data awal (Seed Data) untuk simulasi
const SEED_EVENTS: Event[] = [
  {
    event_id: 'event-1',
    nama_event: 'Primakara Creative Expo 2026',
    deskripsi: 'Pameran karya kreatif mahasiswa Primakara University, menampilkan proyek capstone terbaik, startup mahasiswa, dan seminar teknologi nasional. Kegiatan ini bertujuan memperluas jejaring profesional mahasiswa.',
    tanggal: '2026-07-15',
    lokasi: 'Aula Primakara University',
    level_organisasi: 'Level 3',
    penyelenggara: 'BEM Primakara',
    kementerian: 'Kementerian Seni & Kreativitas BEM',
    tipe_event: 'Kegiatan',
    registration_deadline: '2026-07-10',
    whatsapp_group_link: 'https://chat.whatsapp.com/ExpoCreative2026',
    custom_questions: ['Motivasi mengikuti kegiatan?', 'Pernah menjadi panitia pameran sebelumnya?'],
    status: 'Aktif'
  },
  {
    event_id: 'event-2',
    nama_event: 'Open Recruitment Panitia PKKMB 2026',
    deskripsi: 'Bergabunglah menjadi bagian dari panitia pelaksana Pengenalan Kehidupan Kampus bagi Mahasiswa Baru (PKKMB) Primakara University 2026. Jadilah mentor dan teladan bagi adik tingkat!',
    tanggal: '2026-06-30',
    lokasi: 'Sekretariat BEM',
    level_organisasi: 'Level 3',
    penyelenggara: 'BEM Primakara',
    kementerian: 'Kementerian PSDM BEM',
    tipe_event: 'Kepanitiaan',
    registration_deadline: '2026-06-20',
    whatsapp_group_link: 'https://chat.whatsapp.com/PKKMBPrimakara2026',
    custom_questions: ['Mengapa Anda layak menjadi panitia PKKMB?', 'Divisi apa yang paling Anda kuasai?'],
    status: 'Aktif'
  },
  {
    event_id: 'event-3',
    nama_event: 'Web Development Boot Camp HIMA IF',
    deskripsi: 'Belajar coding web menggunakan Next.js dan Tailwind CSS dari dasar hingga hosting. Khusus untuk mahasiswa Informatika Primakara. Menghadirkan pemateri praktisi industri.',
    tanggal: '2026-08-05',
    lokasi: 'Lab Komputer 3',
    level_organisasi: 'Level 2',
    penyelenggara: 'HIMA Informatika',
    kementerian: 'Bidang Keilmuan HIMA IF',
    tipe_event: 'Kegiatan',
    registration_deadline: '2026-07-28',
    whatsapp_group_link: 'https://chat.whatsapp.com/HIMAIFWebBootcamp',
    custom_questions: ['Sejauh mana pengetahuan Anda tentang JavaScript?', 'Apakah memiliki laptop pribadi?'],
    status: 'Aktif'
  },
  {
    event_id: 'event-4',
    nama_event: 'Turnamen Futsal Rektor Cup',
    deskripsi: 'Kompetisi futsal antar kelas dan program studi di Primakara University. Tunjukkan sportivitas tim Anda dan raih piala bergilir Rektor serta hadiah jutaan rupiah!',
    tanggal: '2026-07-20',
    lokasi: 'Gedung Olahraga Primakara',
    level_organisasi: 'Level 1',
    penyelenggara: 'UKM Olahraga',
    kementerian: 'Divisi Kompetisi UKM',
    tipe_event: 'Kegiatan',
    registration_deadline: '2026-07-05',
    whatsapp_group_link: 'https://chat.whatsapp.com/FutsalRektorCup',
    custom_questions: ['Nama Klub/Kelas Anda?', 'Siapa penanggung jawab klub futsal Anda?'],
    status: 'Aktif'
  },
  {
    event_id: 'event-5',
    nama_event: 'Seminar Akademik: Peluang AI di Industri Kreatif',
    deskripsi: 'Seminar akademik bulanan menghadirkan tokoh AI nasional dan praktisi kreatif. Wajib untuk mahasiswa semester 2 dan 4 sebagai pembekalan karir.',
    tanggal: '2026-07-02',
    lokasi: 'Grand Hall Primakara',
    level_organisasi: 'General',
    penyelenggara: 'Rektorat & Bidang Akademik',
    kementerian: 'Biro Humas Kampus',
    tipe_event: 'Kegiatan',
    registration_deadline: '2026-06-28',
    whatsapp_group_link: 'https://chat.whatsapp.com/SeminarAIPrimakara',
    custom_questions: ['Apakah Anda mahasiswa aktif Primakara?', 'Semester berapa saat ini?'],
    status: 'Aktif'
  },
  {
    event_id: 'event-6',
    nama_event: 'Kepanitiaan Seminar Bisnis HIMA SI',
    deskripsi: 'Dibutuhkan panitia divisi Acara, Humas, Konsumsi, dan Pubdok untuk Seminar Nasional Kewirausahaan HIMA Sistem Informasi. Dapatkan sertifikat poin SKKM.',
    tanggal: '2026-06-25',
    lokasi: 'Ruang Rapat HIMA',
    level_organisasi: 'Level 2',
    penyelenggara: 'HIMA Sistem Informasi',
    kementerian: 'Bidang Kewirausahaan HIMA SI',
    tipe_event: 'Kepanitiaan',
    registration_deadline: '2026-06-15',
    whatsapp_group_link: 'https://chat.whatsapp.com/HIMASISeminarBisnis',
    custom_questions: ['Divisi pilihan pertama?', 'Pengalaman organisasi relevan?'],
    status: 'Aktif'
  }
];

const SEED_USERS: User[] = [
  // Admin Utama BEM
  {
    user_id: 'user-admin-bem',
    nama: 'Admin BEM Primakara',
    email: 'bem@primakara.ac.id',
    role: 'Admin',
    org_scope: 'BEM',
    foto_profile: 'avatar-bem'
  },
  // Admin Organisasi DPM, HIMA, UKM
  {
    user_id: 'user-admin-dpm',
    nama: 'Admin DPM Primakara',
    email: 'dpm@primakara.ac.id',
    role: 'Admin',
    org_scope: 'DPM',
    foto_profile: 'avatar-dpm'
  },
  {
    user_id: 'user-admin-hima',
    nama: 'Admin HIMA Informatika',
    email: 'hima.if@primakara.ac.id',
    role: 'Admin',
    org_scope: 'HIMA IF',
    foto_profile: 'avatar-hima'
  },
  {
    user_id: 'user-admin-ukm',
    nama: 'Admin UKM Olahraga',
    email: 'ukm.olahraga@primakara.ac.id',
    role: 'Admin',
    org_scope: 'UKM Olahraga',
    foto_profile: 'avatar-ukm'
  },
  // Mahasiswa
  {
    user_id: 'user-mhs-1',
    nama: 'Iqbal Maulana',
    email: 'mahasiswa@primakara.ac.id',
    role: 'Mahasiswa',
    nim: '220010145',
    no_telp: '081234567890',
    foto_profile: 'avatar-1'
  },
  {
    user_id: 'user-mhs-2',
    nama: 'Ketut Astawa',
    email: 'astawa@primakara.ac.id',
    role: 'Mahasiswa',
    nim: '220010189',
    no_telp: '087766554433',
    foto_profile: 'avatar-2'
  },
  {
    user_id: 'user-mhs-3',
    nama: 'Made Widya',
    email: 'widya@primakara.ac.id',
    role: 'Mahasiswa',
    nim: '220010210',
    no_telp: '089988776655',
    foto_profile: 'avatar-3'
  }
];

const SEED_PENDAFTARAN: Pendaftaran[] = [
  {
    pendaftaran_id: 'reg-1',
    user_id: 'user-mhs-1',
    event_id: 'event-1',
    tanggal_daftar: '2026-06-05',
    custom_answers: {
      'Motivasi mengikuti kegiatan?': 'Ingin belajar organisasi pameran kampus.',
      'Pernah menjadi panitia pameran sebelumnya?': 'Belum pernah'
    },
    interview_status: 'Belum Wawancara',
    is_published: false
  },
  {
    pendaftaran_id: 'reg-2',
    user_id: 'user-mhs-1',
    event_id: 'event-2',
    tanggal_daftar: '2026-06-06',
    custom_answers: {
      'Mengapa Anda layak menjadi panitia PKKMB?': 'Saya berkomitmen membimbing adik tingkat dengan disiplin.',
      'Divisi apa yang paling Anda kuasai?': 'Divisi Kedisiplinan / Mentor'
    },
    interview_status: 'Lolos',
    interview_schedule: 'Sabtu, 20 Juni 2026 - 10:00 WITA',
    assigned_division: 'Divisi Acara (Humas)',
    wawancara_scores: { komitmen: 95, komunikasi: 90, kerjasama: 88 },
    is_published: true
  },
  {
    pendaftaran_id: 'reg-3',
    user_id: 'user-mhs-2',
    event_id: 'event-1',
    tanggal_daftar: '2026-06-04',
    custom_answers: {
      'Motivasi mengikuti kegiatan?': 'Ingin menambah relasi BEM.',
      'Pernah menjadi panitia pameran sebelumnya?': 'Ya, pameran sekolah'
    },
    interview_status: 'Belum Wawancara',
    is_published: false
  },
  {
    pendaftaran_id: 'reg-4',
    user_id: 'user-mhs-2',
    event_id: 'event-3',
    tanggal_daftar: '2026-06-07',
    custom_answers: {
      'Sejauh mana pengetahuan Anda tentang JavaScript?': 'Cukup paham fundamental DOM.',
      'Apakah memiliki laptop pribadi?': 'Ya, punya'
    },
    interview_status: 'Lolos',
    interview_schedule: 'Senin, 22 Juni 2026 - 13:00 WITA',
    assigned_division: 'Divisi Perlengkapan',
    wawancara_scores: { komitmen: 85, komunikasi: 80, kerjasama: 85 },
    is_published: true
  },
  {
    pendaftaran_id: 'reg-5',
    user_id: 'user-mhs-3',
    event_id: 'event-1',
    tanggal_daftar: '2026-06-03',
    custom_answers: {
      'Motivasi mengikuti kegiatan?': 'Ingin berkontribusi bagi kampus.',
      'Pernah menjadi panitia pameran sebelumnya?': 'Belum pernah'
    },
    interview_status: 'Belum Wawancara',
    is_published: false
  }
];

// Helper LocalStorage
const getLocalStorageData = <T>(key: string, fallback: T): T => {
  if (typeof window === 'undefined') return fallback;
  const data = localStorage.getItem(key);
  if (!data) {
    localStorage.setItem(key, JSON.stringify(fallback));
    return fallback;
  }
  try {
    return JSON.parse(data) as T;
  } catch {
    return fallback;
  }
};

const setLocalStorageData = <T>(key: string, data: T): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(key, JSON.stringify(data));
  }
};

// Inisialisasi Mock Data
export const initMockDatabase = () => {
  if (typeof window === 'undefined') return;
  getLocalStorageData('events', SEED_EVENTS);
  getLocalStorageData('users', SEED_USERS);
  getLocalStorageData('pendaftaran', SEED_PENDAFTARAN);
};

// API Wrapper Utama
export const db = {
  // === EVENT SERVICES ===
  async getEvents(orgScope?: string): Promise<Event[]> {
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    
    // Jika ada scope admin tertentu (bukan BEM atau All), filter event
    if (orgScope && orgScope !== 'BEM' && orgScope !== 'All') {
      return events.filter(e => {
        const creatorOrg = e.penyelenggara.toLowerCase();
        if (orgScope === 'DPM') return creatorOrg.includes('dpm');
        if (orgScope === 'HIMA IF') return creatorOrg.includes('hima') && creatorOrg.includes('informatika');
        if (orgScope === 'HIMA SI') return creatorOrg.includes('hima') && creatorOrg.includes('sistem');
        if (orgScope === 'UKM Olahraga') return creatorOrg.includes('ukm') && creatorOrg.includes('olahraga');
        return true;
      });
    }
    
    return events;
  },

  async getEventById(eventId: string): Promise<Event | null> {
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    return events.find(e => e.event_id === eventId) || null;
  },

  async addEvent(event: Omit<Event, 'event_id' | 'status'>): Promise<Event> {
    const newEvent: Event = {
      ...event,
      event_id: `event-${Date.now()}`,
      status: 'Aktif'
    };

    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    events.push(newEvent);
    setLocalStorageData('events', events);
    return newEvent;
  },

  async updateEvent(event: Event): Promise<Event> {
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    const updated = events.map(e => e.event_id === event.event_id ? event : e);
    setLocalStorageData('events', updated);
    return event;
  },

  async deleteEvent(eventId: string): Promise<boolean> {
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    const filtered = events.filter(e => e.event_id !== eventId);
    setLocalStorageData('events', filtered);
    
    // Hapus juga pendaftarannya
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const filteredPendaftaran = pendaftaran.filter(p => p.event_id !== eventId);
    setLocalStorageData('pendaftaran', filteredPendaftaran);
    
    return true;
  },

  async completeEvent(eventId: string): Promise<boolean> {
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    const updated = events.map(e => e.event_id === eventId ? { ...e, status: 'Selesai' as const } : e);
    setLocalStorageData('events', updated);
    return true;
  },

  // === USER SERVICES ===
  // Get current logged in user and auto-fill profile details in sandbox
  async getCurrentUser(): Promise<User | null> {
    if (typeof window === 'undefined') return null;
    const userStr = localStorage.getItem('currentUser');
    if (!userStr) return null;
    try {
      const user = JSON.parse(userStr) as User;
      if (user && user.role === 'Mahasiswa') {
        let changed = false;
        if (!user.nim) {
          user.nim = '220010145';
          changed = true;
        }
        if (!user.no_telp) {
          user.no_telp = '081234567890';
          changed = true;
        }
        if (changed) {
          localStorage.setItem('currentUser', JSON.stringify(user));
          const users = getLocalStorageData<User[]>('users', SEED_USERS);
          const updated = users.map(u => u.user_id === user.user_id ? user : u);
          setLocalStorageData('users', updated);
        }
      }
      return user;
    } catch {
      return null;
    }
  },

  async login(email: string, role: 'Admin' | 'Mahasiswa'): Promise<User> {
    const users = getLocalStorageData<User[]>('users', SEED_USERS);
    let user = users.find(u => u.email.toLowerCase() === email.toLowerCase());

    if (!user) {
      // Tentukan scope organisasi secara otomatis untuk email demo
      let org_scope: User['org_scope'] = undefined;
      if (role === 'Admin') {
        const mail = email.toLowerCase();
        if (mail.includes('bem')) org_scope = 'BEM';
        else if (mail.includes('dpm')) org_scope = 'DPM';
        else if (mail.includes('hima.if') || mail.includes('hima')) org_scope = 'HIMA IF';
        else if (mail.includes('ukm')) org_scope = 'UKM Olahraga';
        else org_scope = 'BEM'; // default
      }

      user = {
        user_id: `user-${Date.now()}`,
        nama: email.split('@')[0].split('.').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '),
        email,
        role,
        nim: role === 'Mahasiswa' ? `220010${Math.floor(100 + Math.random() * 900)}` : undefined,
        no_telp: role === 'Mahasiswa' ? '081234567890' : undefined,
        foto_profile: role === 'Mahasiswa' ? 'avatar-1' : 'avatar-bem',
        org_scope
      };
      users.push(user);
      setLocalStorageData('users', users);
    } else {
      // Sinkronkan role jika diperlukan
      if (user.role !== role) {
        user.role = role;
        setLocalStorageData('users', users);
      }
    }

    if (typeof window !== 'undefined') {
      localStorage.setItem('currentUser', JSON.stringify(user));
    }
    return user;
  },

  async updateUserProfile(userId: string, profileData: Partial<User>): Promise<User> {
    const users = getLocalStorageData<User[]>('users', SEED_USERS);
    const updatedUsers = users.map(u => {
      if (u.user_id === userId) {
        const updated = { ...u, ...profileData };
        if (typeof window !== 'undefined') {
          // Jika user yang di-update adalah yang sedang login, perbarui localstorage currentUser
          const current = localStorage.getItem('currentUser');
          if (current) {
            const parsed = JSON.parse(current) as User;
            if (parsed.user_id === userId) {
              localStorage.setItem('currentUser', JSON.stringify(updated));
            }
          }
        }
        return updated;
      }
      return u;
    });

    setLocalStorageData('users', updatedUsers);
    return updatedUsers.find(u => u.user_id === userId)!;
  },

  async logout(): Promise<void> {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser');
    }
  },

  // === PENDAFTARAN SERVICES ===
  async registerToEvent(userId: string, eventId: string, customAnswers: Record<string, string>): Promise<Pendaftaran> {
    const newReg: Pendaftaran = {
      pendaftaran_id: `reg-${Date.now()}`,
      user_id: userId,
      event_id: eventId,
      tanggal_daftar: new Date().toISOString().split('T')[0],
      custom_answers: customAnswers,
      interview_status: 'Belum Wawancara',
      is_published: false
    };

    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    pendaftaran.push(newReg);
    setLocalStorageData('pendaftaran', pendaftaran);
    return newReg;
  },

  async cancelRegistration(userId: string, eventId: string): Promise<boolean> {
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const filtered = pendaftaran.filter(p => !(p.user_id === userId && p.event_id === eventId));
    setLocalStorageData('pendaftaran', filtered);
    return true;
  },

  async getRegistrationsForUser(userId: string): Promise<Pendaftaran[]> {
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const events = await this.getEvents();
    
    const userRegs = pendaftaran.filter(p => p.user_id === userId);
    return userRegs.map(reg => {
      const event = events.find(e => e.event_id === reg.event_id);
      return {
        ...reg,
        event_nama: event ? event.nama_event : ''
      };
    });
  },

  async getRegistrationsForEvent(eventId: string): Promise<Pendaftaran[]> {
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const users = getLocalStorageData<User[]>('users', SEED_USERS);
    const events = getLocalStorageData<Event[]>('events', SEED_EVENTS);
    
    const eventRegs = pendaftaran.filter(p => p.event_id === eventId);
    
    return eventRegs.map(reg => {
      const user = users.find(u => u.user_id === reg.user_id);
      const event = events.find(e => e.event_id === reg.event_id);
      return {
        ...reg,
        user_nama: user ? user.nama : 'Mahasiswa',
        user_email: user ? user.email : '',
        user_nim: user ? user.nim : '',
        user_no_telp: user ? user.no_telp : '',
        event_nama: event ? event.nama_event : ''
      };
    });
  },

  async updateRegistration(reg: Pendaftaran): Promise<Pendaftaran> {
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const updated = pendaftaran.map(p => p.pendaftaran_id === reg.pendaftaran_id ? reg : p);
    setLocalStorageData('pendaftaran', updated);
    return reg;
  },

  // === ANALYTICS & STATS ===
  async getAnalyticsData() {
    const events = await this.getEvents();
    const pendaftaran = getLocalStorageData<Pendaftaran[]>('pendaftaran', SEED_PENDAFTARAN);
    const users = getLocalStorageData<User[]>('users', SEED_USERS);

    // 1. Hitung total pendaftar per event
    const eventMinatData = events.map(evt => {
      const count = pendaftaran.filter(p => p.event_id === evt.event_id).length;
      return {
        name: evt.nama_event,
        pendaftar: count,
        level: evt.level_organisasi,
        tipe: evt.tipe_event,
        penyelenggara: evt.penyelenggara
      };
    }).sort((a, b) => b.pendaftar - a.pendaftar);

    // 2. Distribusi minat per Level
    const levelDistribution = { 'Level 3': 0, 'Level 2': 0, 'Level 1': 0, 'General': 0 };
    pendaftaran.forEach(reg => {
      const evt = events.find(e => e.event_id === reg.event_id);
      if (evt) {
        levelDistribution[evt.level_organisasi] += 1;
      }
    });

    const levelData = Object.keys(levelDistribution).map(key => ({
      name: key === 'Level 3' ? 'Level 3 (BEM/DPM)' :
            key === 'Level 2' ? 'Level 2 (HIMA)' :
            key === 'Level 1' ? 'Level 1 (UKM)' : 'General (Rektorat)',
      value: levelDistribution[key as keyof typeof levelDistribution]
    }));

    // 3. Efektivitas Promosi Kementerian
    const kementerianStats: Record<string, number> = {};
    pendaftaran.forEach(reg => {
      const evt = events.find(e => e.event_id === reg.event_id);
      if (evt) {
        const organizer = evt.kementerian || evt.penyelenggara;
        kementerianStats[organizer] = (kementerianStats[organizer] || 0) + 1;
      }
    });

    const kementerianData = Object.keys(kementerianStats).map(key => ({
      name: key,
      value: kementerianStats[key]
    })).sort((a, b) => b.value - a.value);

    // 4. Distribusi Tipe Event
    const typeDistribution = { 'Kegiatan': 0, 'Kepanitiaan': 0 };
    pendaftaran.forEach(reg => {
      const evt = events.find(e => e.event_id === reg.event_id);
      if (evt) {
        typeDistribution[evt.tipe_event] += 1;
      }
    });

    const typeData = Object.keys(typeDistribution).map(key => ({
      name: key,
      value: typeDistribution[key as keyof typeof typeDistribution]
    }));

    return {
      eventMinatData,
      levelData,
      kementerianData,
      typeData,
      totalEvents: events.length,
      totalPendaftaran: pendaftaran.length,
      totalUsers: users.filter(u => u.role === 'Mahasiswa').length
    };
  }
};
