'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, User as UserIcon, LogOut, LayoutDashboard, Settings, Edit2, X, Check, Phone, CreditCard, UserCheck, Bell } from 'lucide-react';
import { db } from '@/lib/db';
import type { User } from '@/lib/db';

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  
  // Profile Form State
  const [nama, setNama] = useState('');
  const [nim, setNim] = useState('');
  const [noTelp, setNoTelp] = useState('');
  const [fotoProfile, setFotoProfile] = useState('avatar-1');
  const [toast, setToast] = useState('');

  // Preset Avatars
  const AVATARS = [
    { key: 'avatar-1', label: 'Biru' },
    { key: 'avatar-2', label: 'Hijau' },
    { key: 'avatar-3', label: 'Merah' },
    { key: 'avatar-bem', label: 'Emas BEM' },
    { key: 'avatar-dpm', label: 'Ungu DPM' },
    { key: 'avatar-hima', label: 'HIMA Info' },
  ];

  const getAvatarBg = (key: string) => {
    if (key === 'avatar-bem') return 'bg-amber-500 text-slate-900 border-amber-300';
    if (key === 'avatar-dpm') return 'bg-purple-500 text-white border-purple-300';
    if (key === 'avatar-hima') return 'bg-sky-500 text-white border-sky-300';
    if (key === 'avatar-2') return 'bg-emerald-500 text-white border-emerald-300';
    if (key === 'avatar-3') return 'bg-rose-500 text-white border-rose-300';
    return 'bg-brand-primary text-white border-indigo-300';
  };

  const loadUser = async () => {
    const user = await db.getCurrentUser();
    setCurrentUser(user);
    if (user) {
      setNama(user.nama);
      setNim(user.nim || '');
      setNoTelp(user.no_telp || '');
      setFotoProfile(user.foto_profile || 'avatar-1');
    }
  };

  useEffect(() => {
    import('@/lib/db').then((m) => {
      m.initMockDatabase();
      loadUser();
    });

    const handleStorageChange = () => {
      loadUser();
    };
    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('user-login-change', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('user-login-change', handleStorageChange);
    };
  }, [pathname]);

  const handleLogout = async () => {
    await db.logout();
    setCurrentUser(null);
    setShowDropdown(false);
    window.dispatchEvent(new Event('user-login-change'));
    router.push('/');
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    try {
      await db.updateUserProfile(currentUser.user_id, {
        nama,
        nim,
        no_telp: noTelp,
        foto_profile: fotoProfile
      });
      
      setToast('Profil berhasil disimpan!');
      setTimeout(() => setToast(''), 3000);
      setShowProfileModal(false);
      setShowDropdown(false);
      window.dispatchEvent(new Event('user-login-change'));
    } catch {
      alert('Gagal menyimpan profil.');
    }
  };

  return (
    <>
      <nav className="w-full flex flex-col z-40 sticky top-0 shadow-sm">
        {/* Top Header - Navy Blue */}
        <div className="w-full bg-[#0b1d37] text-white px-6 py-3 flex items-center justify-between border-b border-[#132c54]">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
            {/* Brand Logo */}
            <Link href="/" className="flex items-center gap-3 group">
              <div className="p-2 rounded-lg bg-white/10 border border-white/15">
                <Calendar className="w-5 h-5 text-indigo-300" />
              </div>
              <div>
                <h1 className="font-extrabold text-sm tracking-wide text-white leading-tight">
                  SIOM Primakara
                </h1>
                <p className="text-[9px] font-bold text-slate-300 tracking-wider uppercase">
                  Universitas Primakara
                </p>
              </div>
            </Link>

            {/* Right Side Controls */}
            <div className="flex items-center gap-4">
              {currentUser && (
                <button className="p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-colors relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 absolute top-1.5 right-1.5 border border-[#0b1d37]" />
                  <Bell className="w-4.5 h-4.5" />
                </button>
              )}

              {currentUser ? (
                <div className="flex items-center gap-2 pl-3 border-l border-white/10 relative">
                  <div className="hidden sm:flex flex-col text-right mr-1">
                    <span className="text-xs font-semibold text-white">{currentUser.nama}</span>
                    <span className="text-[9px] font-bold uppercase tracking-wider text-emerald-400">
                      {currentUser.role === 'Admin' ? `${currentUser.org_scope} Admin` : 'Mahasiswa'}
                    </span>
                  </div>
                  
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className={`w-8.5 h-8.5 rounded-full border flex items-center justify-center font-bold text-xs shadow-md transition-transform hover:scale-105 active:scale-95 ${getAvatarBg(currentUser.foto_profile || 'avatar-1')}`}
                  >
                    {currentUser.nama.charAt(0)}
                  </button>

                  {/* Dropdown Menu */}
                  {showDropdown && (
                    <div className="absolute right-0 top-11 w-48 bg-white border border-slate-200 text-slate-700 rounded-xl shadow-xl p-2 z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                      <button
                        onClick={() => {
                          setShowProfileModal(true);
                          setShowDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold hover:bg-slate-50 text-slate-700 flex items-center gap-2 transition-colors"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-brand-primary" />
                        Edit Profil
                      </button>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-3 py-2.5 rounded-lg text-xs font-bold text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors border-t border-slate-100 mt-1"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        Keluar
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <Link
                  href="/login"
                  className="px-4 py-1.5 rounded-lg text-xs font-bold bg-white text-[#0b1d37] hover:bg-slate-100 transition-all shadow-sm"
                >
                  Masuk / Daftar
                </Link>
              )}
            </div>
          </div>
        </div>

        {/* Bottom Bar - White Secondary Navbar */}
        <div className="w-full bg-white border-b border-slate-200 px-6 py-0 flex items-center h-[50px]">
          <div className="max-w-7xl mx-auto w-full flex items-center justify-start gap-1">
            <Link
              href="/"
              className={`px-4 h-[50px] flex items-center gap-2 text-xs font-bold transition-all border-b-2 ${
                pathname === '/'
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Calendar className="w-4 h-4" />
              Cari Event
            </Link>

            {currentUser && currentUser.role === 'Mahasiswa' && (
              <Link
                href="/dashboard"
                className={`px-4 h-[50px] flex items-center gap-2 text-xs font-bold transition-all border-b-2 ${
                  pathname === '/dashboard'
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                Dashboard Saya
              </Link>
            )}

            {currentUser && currentUser.role === 'Admin' && (
              <Link
                href="/admin"
                className={`px-4 h-[50px] flex items-center gap-2 text-xs font-bold transition-all border-b-2 ${
                  pathname === '/admin'
                    ? 'border-brand-primary text-brand-primary'
                    : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Settings className="w-4 h-4" />
                Dashboard Admin
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* EDIT PROFILE MODAL */}
      {showProfileModal && currentUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 max-h-[90vh] flex flex-col shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            
            <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50 rounded-t-2xl">
              <h3 className="font-extrabold text-slate-800 text-base">Perbarui Data Diri</h3>
              <button
                onClick={() => setShowProfileModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="p-6 space-y-5 overflow-y-auto">
              {/* Select Preset Avatars */}
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Warna Aksen Profil</label>
                <div className="grid grid-cols-3 gap-2">
                  {AVATARS.map(av => (
                    <button
                      key={av.key}
                      type="button"
                      onClick={() => setFotoProfile(av.key)}
                      className={`p-2.5 rounded-xl text-[10px] font-bold text-center border transition-all ${
                        fotoProfile === av.key
                          ? 'bg-slate-100 border-slate-300 text-slate-800 font-extrabold'
                          : 'bg-white border-slate-100 text-slate-500 hover:text-slate-800 hover:bg-slate-50'
                      }`}
                    >
                      <div className={`w-5 h-5 rounded-full mx-auto mb-1.5 flex items-center justify-center ${getAvatarBg(av.key)}`}>
                        {nama.charAt(0)}
                      </div>
                      {av.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Name field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Nama Lengkap</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 outline-none transition-all"
                    value={nama}
                    onChange={e => setNama(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* NIM field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">NIM (Nomor Induk Mahasiswa)</label>
                <div className="relative">
                  <CreditCard className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Contoh: 220010145"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 outline-none transition-all"
                    value={nim}
                    onChange={e => setNim(e.target.value)}
                    required={currentUser.role === 'Mahasiswa'}
                  />
                </div>
              </div>

              {/* No WhatsApp field */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">No. WhatsApp / Telepon</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Contoh: 081234567890"
                    className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-2.5 pl-10 pr-4 text-xs text-slate-800 outline-none transition-all"
                    value={noTelp}
                    onChange={e => setNoTelp(e.target.value)}
                    required={currentUser.role === 'Mahasiswa'}
                  />
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-brand-primary hover:bg-brand-primary/95 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all"
                >
                  <Check className="w-4 h-4" />
                  Simpan Profil
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* Profile Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-5 py-3.5 rounded-xl bg-white border border-brand-primary/30 shadow-2xl animate-in fade-in duration-200">
          <div className="p-1 rounded-full bg-emerald-500/10 text-emerald-600">
            <UserCheck className="w-4 h-4" />
          </div>
          <p className="text-xs font-semibold text-slate-700">{toast}</p>
        </div>
      )}
    </>
  );
}
