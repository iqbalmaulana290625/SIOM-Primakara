'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { db } from '@/lib/db';
import { Mail, Shield, User as UserIcon, AlertCircle, KeyRound, Sparkles } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<'Mahasiswa' | 'Admin'>('Mahasiswa');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [ssoLoading, setSsoLoading] = useState(false);

  useEffect(() => {
    // Jika sudah login, redirect
    db.getCurrentUser().then(user => {
      if (user) {
        if (user.role === 'Admin') {
          router.push('/admin');
        } else {
          router.push('/dashboard');
        }
      }
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!email) {
      setError('Email wajib diisi.');
      return;
    }

    if (!email.includes('@')) {
      setError('Format email tidak valid.');
      return;
    }

    setLoading(true);
    try {
      const user = await db.login(email.toLowerCase(), role);
      window.dispatchEvent(new Event('user-login-change'));
      
      if (user.role === 'Admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Terjadi kesalahan saat masuk. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  // Uji Coba Cepat (Auto-Fill & Login)
  const handleQuickLogin = async (demoEmail: string, demoRole: 'Mahasiswa' | 'Admin') => {
    setError('');
    setLoading(true);
    try {
      const user = await db.login(demoEmail, demoRole);
      window.dispatchEvent(new Event('user-login-change'));
      
      if (user.role === 'Admin') {
        router.push('/admin');
      } else {
        router.push('/dashboard');
      }
    } catch {
      setError('Gagal masuk menggunakan akun demo.');
    } finally {
      setLoading(false);
    }
  };

  // Simulasi Login SSO
  const handleSSOLogin = () => {
    setSsoLoading(true);
    setError('');
    setTimeout(async () => {
      try {
        // Otomatis log in sebagai mahasiswa demo via SSO
        await db.login('mahasiswa@primakara.ac.id', 'Mahasiswa');
        window.dispatchEvent(new Event('user-login-change'));
        setSsoLoading(false);
        router.push('/dashboard');
      } catch {
        setSsoLoading(false);
        setError('Koneksi SSO gagal. Coba lagi.');
      }
    }, 1800); // Tampilkan loader selama 1.8 detik
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9] text-slate-800 flex flex-col relative">
      <Navbar />

      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 max-w-7xl mx-auto px-6 py-12 z-10 w-full">
        
        {/* Left column: SSO Info & Demo Guide */}
        <div className="w-full lg:w-1/2 space-y-6 text-center lg:text-left">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-slate-700 shadow-sm">
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 animate-pulse" />
            Teknologi Terintegrasi
          </div>
          <h2 className="text-3xl md:text-5xl font-black text-slate-800 leading-tight">
            Satu Akun SSO untuk <br />
            <span className="text-[#0b1d37]">
              Seluruh Layanan Kampus
            </span>
          </h2>
          <p className="text-xs md:text-sm text-slate-500 font-normal leading-relaxed max-w-md mx-auto lg:mx-0">
            Gunakan kredensial email Primakara University Anda untuk masuk secara aman. Platform ini juga mendukung Single Sign-On (SSO) terpusat untuk mahasiswa aktif.
          </p>

          {/* Quick Login Accounts Sandbox */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4 max-w-md mx-auto lg:mx-0 text-left">
            <h3 className="text-xs font-bold text-slate-700 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-indigo-600" />
              Portal Simulasi & Uji Coba Cepat (Sandbox)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                onClick={() => handleQuickLogin('mahasiswa@primakara.ac.id', 'Mahasiswa')}
                className="p-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-250 text-left font-bold transition-all"
              >
                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">Role Mahasiswa</span>
                mahasiswa@primakara.ac.id
              </button>
              <button
                onClick={() => handleQuickLogin('bem@primakara.ac.id', 'Admin')}
                className="p-2.5 rounded-xl bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-250 text-left font-bold transition-all"
              >
                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">Role Admin BEM</span>
                bem@primakara.ac.id
              </button>
              <button
                onClick={() => handleQuickLogin('dpm@primakara.ac.id', 'Admin')}
                className="p-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-250 text-left font-bold transition-all"
              >
                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">Role Admin DPM</span>
                dpm@primakara.ac.id
              </button>
              <button
                onClick={() => handleQuickLogin('hima.if@primakara.ac.id', 'Admin')}
                className="p-2.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-255 text-left font-bold transition-all"
              >
                <span className="block text-[8px] uppercase tracking-wider text-slate-400 font-semibold mb-0.5">Role Admin HIMA IF</span>
                hima.if@primakara.ac.id
              </button>
            </div>
          </div>
        </div>

        {/* Right column: Login Form card */}
        <div className="w-full max-w-md bg-white rounded-2xl p-8 border border-slate-200 shadow-xl relative overflow-hidden">
          
          <div className="absolute top-0 inset-x-0 h-1.5 bg-[#0b1d37]" />

          {/* Heading */}
          <div className="text-center mb-6">
            <h2 className="text-xl font-black text-slate-800 tracking-wide">Login Mandiri</h2>
            <p className="text-xs text-slate-500 mt-1">
              Masukkan email atau gunakan SSO kampus di bawah
            </p>
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <p className="font-semibold">{error}</p>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Role Selector Tabs */}
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                Pilih Tipe Akun / Role
              </label>
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-1 rounded-xl border border-slate-200">
                <button
                  type="button"
                  onClick={() => setRole('Mahasiswa')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                    role === 'Mahasiswa'
                      ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <UserIcon className="w-4 h-4" />
                  Mahasiswa
                </button>
                <button
                  type="button"
                  onClick={() => setRole('Admin')}
                  className={`py-2 rounded-lg text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 ${
                    role === 'Admin'
                      ? 'bg-purple-50 text-purple-700 border border-purple-200 font-extrabold'
                      : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
                  }`}
                >
                  <Shield className="w-4 h-4" />
                  Admin
                </button>
              </div>
            </div>

            {/* Email Field */}
            <div className="space-y-2">
              <label className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">
                Alamat Email
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-slate-400" />
                <input
                  type="email"
                  placeholder="nama@primakara.ac.id"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-brand-primary/60 focus:bg-white rounded-xl py-3 pl-11 pr-4 text-xs text-slate-800 placeholder-slate-400 outline-none transition-all duration-200"
                  value={email}
                  onChange={e => {
                    setEmail(e.target.value);
                    setError('');
                  }}
                  required
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || ssoLoading}
              className="w-full py-3 bg-[#0b1d37] hover:bg-[#132c54] text-white text-xs font-extrabold rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                'Masuk Sekarang'
              )}
            </button>
          </form>

          {/* Separator */}
          <div className="relative my-6 text-center">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-150"></div>
            </div>
            <span className="relative bg-white px-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Atau Gunakan SSO
            </span>
          </div>

          {/* SSO Button */}
          <button
            type="button"
            onClick={handleSSOLogin}
            disabled={loading || ssoLoading}
            className="w-full py-3.5 border border-slate-200 hover:border-slate-350 hover:bg-slate-50 text-slate-700 font-extrabold text-xs rounded-xl shadow-sm transition-all flex items-center justify-center gap-2"
          >
            {ssoLoading ? (
              <>
                <div className="w-4 h-4 border-2 border-slate-400 border-t-transparent rounded-full animate-spin" />
                <span>Simulasi SSO Kampus...</span>
              </>
            ) : (
              <>
                <UserIcon className="w-4 h-4 text-brand-primary" />
                Masuk via SSO Universitas Primakara
              </>
            )}
          </button>

        </div>
      </main>
    </div>
  );
}
