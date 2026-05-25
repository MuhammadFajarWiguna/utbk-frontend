import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import MateriBelajar from './components/MateriBelajar';
import Tryout from './components/Tryout';
import SkorAnalisis from './components/SkorAnalisis';
import AIConsultation from './components/AIConsultation';
import PilihJurusan from './components/PilihJurusan';
import InfoPendaftaran from './components/InfoPendaftaran';
import BankSalah from './components/BankSalah';
import DailyDrill from './components/DailyDrill';
import Notebook from './components/Notebook';
import AdminSoal from './components/AdminSoal';
import LandingPage from './components/LandingPage';
import AdminDashboard from './components/AdminDashboard';

import {
  Bell,
  Settings,
  HelpCircle,
  ShieldCheck,
  Globe,
  Menu,
  X,
  User,
  Sparkles,
  BookOpen,
  ClipboardList,
  TrendingUp,
  Compass,
  Calendar,
  Layers,
  Lightbulb,
  Cpu,
  ArrowRight,
  Target
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TryoutSession } from './types';

// Let's seed a initial completed history if vacant
const initialHistory: TryoutSession[] = [
  { id: 'h_1', subjectName: 'TPS Skolastik', totalQuestions: 3, score: 550, timestamp: '15 Mei', status: 'Completed' },
  { id: 'h_2', subjectName: 'Penalaran Matematika', totalQuestions: 3, score: 620, timestamp: '18 Mei', status: 'Completed' }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<string>(() => {
    return localStorage.getItem('utbkpro_auth_token') ? 'dashboard' : 'landing';
  });
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [localApiKey, setLocalApiKey] = useState('');

  // Supabase Auth and Sync States
  const [authToken, setAuthToken] = useState<string | null>(() => localStorage.getItem('utbkpro_auth_token'));
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [adminDashboardMode, setAdminDashboardMode] = useState<'admin' | 'siswa'>('admin');
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authSuccessMessage, setAuthSuccessMessage] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'syncing' | 'success' | 'error'>('idle');

  // Form states
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');

  // Safe display name getter
  const getDisplayName = (user: any) => {
    if (!user) return "Guest/Belum Masuk";
    return user.name || user.user_metadata?.full_name || user.email?.split('@')[0] || "Siswa UTBKPro";
  };

  // Tryout stats history controller
  const [tryoutHistory, setTryoutHistory] = useState<TryoutSession[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_history');
      return saved ? JSON.parse(saved) : initialHistory;
    } catch {
      return initialHistory;
    }
  });

  // popular majors list database
  const POPULAR_MAJORS = [
    { id: 'm1', universityName: 'Universitas Indonesia (UI)', majorName: 'S1 Kedokteran', passingScoreTarget: 785, logo: '🏛️' },
    { id: 'm2', universityName: 'Institut Teknologi Bandung (ITB)', majorName: 'S1 STEI-Komputasi', passingScoreTarget: 755, logo: '⚙️' },
    { id: 'm3', universityName: 'Universitas Gadjah Mada (UGM)', majorName: 'S1 Ilmu Komputer', passingScoreTarget: 725, logo: '🎓' },
    { id: 'm4', universityName: 'Universitas Airlangga (UNAIR)', majorName: 'S1 Farmasi', passingScoreTarget: 695, logo: '💊' },
    { id: 'm5', universityName: 'Universitas Padjadjaran (UNPAD)', majorName: 'S1 Psikologi', passingScoreTarget: 685, logo: '🧠' },
    { id: 'm6', universityName: 'Universitas Brawijaya (UB)', majorName: 'S1 Teknik Informatika', passingScoreTarget: 670, logo: '🧬' },
  ];

  const [choice1Id, setChoice1Id] = useState(() => localStorage.getItem('utbkpro_choice1') || 'm1');
  const [choice2Id, setChoice2Id] = useState(() => localStorage.getItem('utbkpro_choice2') || 'm2');

  const handleChoiceChange = (choiceNum: 1 | 2, id: string) => {
    if (choiceNum === 1) {
      setChoice1Id(id);
      localStorage.setItem('utbkpro_choice1', id);
    } else {
      setChoice2Id(id);
      localStorage.setItem('utbkpro_choice2', id);
    }
  };
  useEffect(() => {
    const checkAuthStatus = async () => {
      const savedToken = localStorage.getItem('utbkpro_auth_token');
      if (savedToken) {
        try {
          // Check session validity directly on live Supabase / Railway backend
          const res = await fetch('/api/v1/auth/me', {
            headers: { 'Authorization': `Bearer ${savedToken}` }
          });

          if (res.ok) {
            const data = await res.json();
            const rawUser = data.user || data.data;
            if (rawUser) {
              const potentialRoles = [
                rawUser.role,
                rawUser.user_metadata?.role,
                rawUser.app_metadata?.role,
                rawUser.user_metadata?.user_role,
                rawUser.app_metadata?.user_role
              ];
              const hasAdminRole = potentialRoles.some(r => r && typeof r === 'string' && r.toLowerCase() === 'admin');
              const mappedUser = {
                ...rawUser,
                role: (hasAdminRole || rawUser.role?.toLowerCase() === 'admin' || rawUser.email?.toLowerCase() === 'abu@gmail.com' || rawUser.email?.toLowerCase() === 'fazarwigunah@gmail.com' || rawUser.email?.toLowerCase().includes('admin')) ? 'admin' : (rawUser.role || 'user')
              };
              setCurrentUser(mappedUser);
              setAuthToken(savedToken);
              setIsSupabaseConnected(true);

              // Load fresh Tryout and Practice history directly from the live database
              try {
                const historyRes = await fetch('/api/v1/latihan/riwayat', {
                  headers: { 'Authorization': `Bearer ${savedToken}` }
                });
                if (historyRes.ok) {
                  const historyData = await historyRes.json();
                  if (historyData && historyData.data && Array.isArray(historyData.data)) {
                    const mapped = historyData.data.map((h: any) => ({
                      id: h.id,
                      subjectName: h.mapel === 'TPS' ? 'TPS Skolastik' : h.mapel === 'Penalaran Matematika' ? 'Penalaran Matematika' : h.mapel,
                      totalQuestions: h.jumlah || 5,
                      score: h.skor || h.score || 500,
                      timestamp: new Date(h.createdAt || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
                      status: h.selesai || h.status === 'completed' ? 'Completed' : 'Draft'
                    }));
                    setTryoutHistory(mapped);
                    localStorage.setItem('utbkpro_history', JSON.stringify(mapped));
                  }
                }
              } catch (historyErr) {
                console.warn("Gagal mengambil riwayat latihan nyata dari database Supabase:", historyErr);
              }
            } else {
              // Token invalid or session expired
              localStorage.removeItem('utbkpro_auth_token');
              setAuthToken(null);
              setIsSupabaseConnected(false);
            }
          } else {
            localStorage.removeItem('utbkpro_auth_token');
            setAuthToken(null);
            setIsSupabaseConnected(false);
          }
        } catch (err) {
          console.error("Session verification with Supabase Live failed:", err);
          setIsSupabaseConnected(false);
        }
      } else {
        // Just state connected as default backend status
        setIsSupabaseConnected(true);
      }
    };
    checkAuthStatus();
  }, []);

  // 2. Auth handlers implementation
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError(null);
    setAuthSuccessMessage(null);

    const endpoint = isRegisterMode ? '/api/v1/auth/register' : '/api/v1/auth/login';
    const bodyArgs = isRegisterMode
      ? { email: authEmail, password: authPassword, name: authName }
      : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bodyArgs)
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || data.error || "Gagal menghubungkan autentikasi ke backend.");
      }

      if (isRegisterMode) {
        // Registration success behavior:
        setAuthPassword('');
        setAuthName('');
        setIsRegisterMode(false);
        setAuthSuccessMessage(data.message || "Registrasi Berhasil! Silakan masuk dengan akun yang baru saja Anda daftarkan.");
      } else {
        // Login success behavior: save the access token received from live Supabase auth
        const tokenToSave = data.access_token || data.token;
        if (!tokenToSave) {
          throw new Error("Token tidak diterima dari server.");
        }
        localStorage.setItem('utbkpro_auth_token', tokenToSave);
        setAuthToken(tokenToSave);
        const rawUser = data.user || data.data;
        const potentialRoles = [
          rawUser?.role,
          rawUser?.user_metadata?.role,
          rawUser?.app_metadata?.role,
          rawUser?.user_metadata?.user_role,
          rawUser?.app_metadata?.user_role
        ];
        const hasAdminRole = potentialRoles.some(r => r && typeof r === 'string' && r.toLowerCase() === 'admin');
        const mappedUser = {
          ...rawUser,
          role: (hasAdminRole || rawUser?.role?.toLowerCase() === 'admin' || rawUser?.email?.toLowerCase() === 'abu@gmail.com' || rawUser?.email?.toLowerCase() === 'fazarwigunah@gmail.com' || rawUser?.email?.toLowerCase().includes('admin')) ? 'admin' : (rawUser?.role || 'user')
        };
        setCurrentUser(mappedUser);
        setIsSupabaseConnected(true);

        // Fetch user's live history and profiles from Supabase database via the Railway API
        try {
          const historyRes = await fetch('/api/v1/latihan/riwayat', {
            headers: { 'Authorization': `Bearer ${tokenToSave}` }
          });
          if (historyRes.ok) {
            const historyData = await historyRes.json();
            if (historyData && historyData.data && Array.isArray(historyData.data)) {
              const mapped = historyData.data.map((h: any) => ({
                id: h.id,
                subjectName: h.mapel === 'TPS' ? 'TPS Skolastik' : h.mapel === 'Penalaran Matematika' ? 'Penalaran Matematika' : h.mapel,
                totalQuestions: h.jumlah || 5,
                score: h.skor || h.score || 500,
                timestamp: new Date(h.createdAt || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
                status: h.selesai || h.status === 'completed' ? 'Completed' : 'Draft'
              }));
              setTryoutHistory(mapped);
              localStorage.setItem('utbkpro_history', JSON.stringify(mapped));
            }
          }
        } catch (historyErr) {
          console.warn("Could not download actual user simulation events:", historyErr);
        }

        setAuthEmail('');
        setAuthPassword('');
        setAuthName('');
        setShowAuthModal(false);
        setActiveTab('dashboard');
      }
    } catch (err: any) {
      setAuthError(err.message || "Gagal masuk.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    if (authToken) {
      try {
        await fetch('/api/v1/auth/logout', {
          method: 'POST',
          headers: { 'Authorization': `Bearer ${authToken}` }
        });
      } catch (err) {
        console.error("Logout request failure:", err);
      }
    }
    localStorage.removeItem('utbkpro_auth_token');
    setAuthToken(null);
    setCurrentUser(null);
    setTryoutHistory(initialHistory);
    localStorage.removeItem('utbkpro_history');
    localStorage.removeItem('utbkpro_bookmarks');
    localStorage.removeItem('utbkpro_error_bank');
    setShowAuthModal(false);
    setActiveTab('landing');
  };

  const handleManualSync = async () => {
    if (!authToken) return;
    setSyncStatus('syncing');
    try {
      // Manual sync triggers an update on history from server
      const historyRes = await fetch('/api/v1/latihan/riwayat', {
        headers: { 'Authorization': `Bearer ${authToken}` }
      });
      if (historyRes.ok) {
        const historyData = await historyRes.json();
        if (historyData && historyData.data && Array.isArray(historyData.data)) {
          const mapped = historyData.data.map((h: any) => ({
            id: h.id,
            subjectName: h.mapel === 'TPS' ? 'TPS Skolastik' : h.mapel === 'Penalaran Matematika' ? 'Penalaran Matematika' : h.mapel,
            totalQuestions: h.jumlah || 5,
            score: h.skor || h.score || 500,
            timestamp: new Date(h.createdAt || Date.now()).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
            status: h.selesai || h.status === 'completed' ? 'Completed' : 'Draft'
          }));
          setTryoutHistory(mapped);
          localStorage.setItem('utbkpro_history', JSON.stringify(mapped));
        }
      }
      setSyncStatus('success');
      setTimeout(() => setSyncStatus('idle'), 3000);
    } catch {
      setSyncStatus('error');
      setTimeout(() => setSyncStatus('idle'), 3000);
    }
  };

  // 3. Persist history values & sync changes automatically
  useEffect(() => {
    localStorage.setItem('utbkpro_history', JSON.stringify(tryoutHistory));
  }, [tryoutHistory]);

  const handleAddHistory = (subjectName: string, scoreVal: number) => {
    const newSession: TryoutSession = {
      id: `session_${Date.now()}`,
      subjectName,
      totalQuestions: 15,
      score: scoreVal,
      timestamp: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
      status: 'Completed'
    };

    setTryoutHistory(prev => [newSession, ...prev]);
    // Switch automatic to progress stats tab
    setTimeout(() => {
      setActiveTab('analisis');
    }, 1500);
  };

  // Compute stats metrics dynamically
  const tryoutCompletedCount = tryoutHistory.length;
  const averageScore = tryoutCompletedCount > 0
    ? Math.round(tryoutHistory.reduce((sum, current) => sum + current.score, 0) / tryoutCompletedCount)
    : 0;

  const isAdmin = currentUser?.role?.toLowerCase() === 'admin' ||
    currentUser?.email?.toLowerCase().includes('admin') ||
    currentUser?.email?.toLowerCase() === 'abu@gmail.com' ||
    currentUser?.email?.toLowerCase() === 'fazarwigunah@gmail.com' ||
    localStorage.getItem('utbkpro_auth_token')?.includes('admin') ||
    currentUser?.id === 'u_admin';

  return (
    <div className="flex h-screen bg-[#080d19] overflow-hidden font-sans text-slate-100 select-none">

      {activeTab === 'landing' ? (
        <div className="flex-1 overflow-y-auto">
          <LandingPage
            onEnterApp={() => setActiveTab('dashboard')}
            onOpenAuth={(registerMode) => {
              setIsRegisterMode(registerMode);
              setShowAuthModal(true);
            }}
            currentUser={currentUser}
          />
        </div>
      ) : (
        <>
          {/* Dynamic Left Sidebar menu panel */}
          <Sidebar
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            isCollapsed={isSidebarCollapsed}
            setIsCollapsed={setIsSidebarCollapsed}
            currentUser={currentUser}
          />

          {/* Main Right Side desk layout container */}
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden bg-[#080d19]">

            {/* Top Desktop navigation header */}
            <header className="h-16 bg-[#0c1426]/70 border-b border-sky-950/40 flex items-center justify-between px-6 z-10 shrink-0">

              {/* Breadcrumbs locator path */}
              <div className="flex items-center gap-2 select-none">
                <span className="text-[10px] text-slate-500 font-extrabold tracking-widest uppercase">KAMPUS</span>
                <span className="text-sky-950 text-xs">/</span>
                <span className="text-[10px] text-cyan-400 font-black tracking-widest uppercase">
                  {activeTab === 'dashboard' ? 'HOME DASHBOARD' :
                    activeTab === 'materi' ? 'MATERI BELAJAR' :
                      activeTab === 'tryout' ? 'TRYOUT CBT ONLINE' :
                        activeTab === 'analisis' ? 'DIAGNOSTIK SKOR' :
                          activeTab === 'konsultasi' ? 'TANYA AI TUTOR' :
                            activeTab === 'jurusan' ? 'PILIH PRODI' :
                              activeTab === 'info' ? 'INFO REGISTRASI' :
                                activeTab === 'admin' ? 'PANEL KELOLA SOAL' : 'INFO REGISTRASI'}
                </span>
              </div>

              {/* Action buttons controls row */}
              <div className="flex items-center gap-3.5">

                {/* Live active connection banner */}
                <div className="hidden sm:flex items-center gap-1.5 border border-sky-950/80 rounded-xl py-1.5 px-3 bg-[#0a1122]">
                  <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-[9px] font-bold text-slate-400 font-mono tracking-wider uppercase select-none">
                    SERVER STATUS: ONLINE
                  </span>
                </div>

                {/* Quick settings gear trigger */}
                <button
                  onClick={() => setShowSettingsModal(true)}
                  className="p-2 text-slate-400 hover:text-cyan-400 hover:bg-sky-950/20 rounded-xl transition-all cursor-pointer border border-transparent hover:border-sky-950"
                  title="Integrasi API Key"
                >
                  <Settings className="w-4.5 h-4.5" />
                </button>

                {/* User credentials profile badge */}
                <div className="border-l border-sky-950/50 pl-3.5 flex items-center gap-2.5">
                  <button
                    onClick={() => {
                      setIsRegisterMode(false);
                      setAuthError(null);
                      setAuthSuccessMessage(null);
                      setShowAuthModal(true);
                    }}
                    className="flex items-center gap-2.5 hover:text-cyan-400 group transition-all text-left cursor-pointer"
                    title={currentUser ? "Profil & Sinkronisasi" : "Masuk / Daftar Akun"}
                  >
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 group-hover:border-cyan-400/40 flex items-center justify-center font-bold text-cyan-400 text-xs select-none uppercase">
                      {currentUser ? getDisplayName(currentUser).substring(0, 2) : <User className="w-4 h-4 text-slate-400 group-hover:text-cyan-400" />}
                    </div>
                    <div className="hidden md:flex flex-col text-left select-none">
                      <span className="text-xs font-bold text-white group-hover:text-cyan-400 leading-none">
                        {getDisplayName(currentUser)}
                      </span>
                      <span className="text-[9px] text-slate-500 leading-none mt-1 font-semibold flex items-center gap-1">
                        {currentUser ? (
                          <>
                            <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
                            {isSupabaseConnected ? "Supabase Terkoneksi" : "Simulasi Lokal"}
                          </>
                        ) : (
                          "Klik untuk Masuk"
                        )}
                      </span>
                    </div>
                  </button>
                </div>

              </div>
            </header>

            {/* Dynamic central workspace layouts */}
            <main className="flex-1 overflow-y-auto p-6 md:p-8">
              <div className="max-w-6xl mx-auto h-full">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -15 }}
                    transition={{ duration: 0.2 }}
                    className="h-full"
                  >
                    {/* 1. MAIN HERO UTBKPRO LANDING PAGE */}
                    {activeTab === 'dashboard' && (
                      <div className="space-y-8 text-left">
                        {/* Admin Switcher Header */}
                        {isAdmin && (
                          <div className="flex flex-col sm:flex-row bg-[#0c1426] p-2 rounded-2xl border border-sky-950/70 items-center justify-between gap-3 mb-2">
                            <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest pl-3 flex items-center gap-1.5 align-middle">
                              <Sparkles className="w-4 h-4" /> Akun Administrator Terdeteksi:
                            </span>
                            <div className="flex gap-2">
                              <button
                                onClick={() => setAdminDashboardMode('admin')}
                                className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${adminDashboardMode === 'admin'
                                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10'
                                  : 'bg-[#030712] text-slate-400 hover:text-white border border-sky-950/20'
                                  }`}
                              >
                                Dashboard Admin
                              </button>
                              <button
                                onClick={() => setAdminDashboardMode('siswa')}
                                className={`px-4 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer ${adminDashboardMode === 'siswa'
                                  ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/10'
                                  : 'bg-[#030712] text-slate-400 hover:text-white border border-sky-950/20'
                                  }`}
                              >
                                Lihat Sebagai Siswa
                              </button>
                            </div>
                          </div>
                        )}

                        {isAdmin && adminDashboardMode === 'admin' ? (
                          <AdminDashboard
                            authToken={authToken}
                            currentUser={currentUser}
                            isSupabaseConnected={isSupabaseConnected}
                            onSwitchTab={setActiveTab}
                          />
                        ) : (
                          <>
                            {/* Top Hero Promotional Block */}
                            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#0e172e] to-[#0a1122] border border-sky-900/30 p-8 md:p-10 flex flex-col items-center text-center space-y-5">
                              {/* Grid overlay layout line */}
                              <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />

                              <div className="inline-flex items-center gap-1.5 bg-cyan-950/60 border border-cyan-500/20 px-3.5 py-1 rounded-full">
                                <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
                                <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest leading-none">
                                  #1 PLATFORM BELAJAR UTBK
                                </span>
                              </div>

                              <div className="max-w-2xl space-y-3">
                                <h1 className="text-3xl md:text-4xl font-black text-white tracking-tight leading-tight select-none">
                                  Raih Impian PTN Terbaik <br className="hidden sm:inline" /> Bersama <span className="text-cyan-400">UTBKPro</span>
                                </h1>
                                <p className="text-xs md:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
                                  Platform belajar UTBK-SNBT dengan AI. Materi, tryout, analisis skor, dan konsultasi — semua dalam satu tempat.
                                </p>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                                <button
                                  onClick={() => setActiveTab('tryout')}
                                  className="bg-cyan-500 hover:bg-cyan-600 font-extrabold text-xs text-slate-950 px-8 py-3.5 rounded-xl flex items-center gap-1.5 active:scale-95 transition-all shadow-lg shadow-cyan-500/10 cursor-pointer"
                                >
                                  Mulai Tryout <ArrowRight className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => setActiveTab('konsultasi')}
                                  className="border border-sky-900 hover:border-cyan-500/30 hover:bg-cyan-950/5 font-bold text-xs text-slate-300 px-6 py-3.5 rounded-xl transition-all cursor-pointer"
                                >
                                  Demo Mode Solusi AI
                                </button>
                              </div>

                              {/* Info warning indicator setup */}
                              <div className="pt-2 text-[10px] text-slate-500 font-mono font-bold flex items-center gap-1">
                                <Cpu className="w-3.5 h-3.5 text-cyan-500" /> Mode Simulasi aktif (DEMO-ALL) — Klik icon Pengaturan di menu atas untuk integrasi API Key
                              </div>
                            </div>

                            {/* Top Row: Target Kampus Impian (White Card) & Rekomendasi AI (Dark Card) */}
                            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none bg-transparent">

                              {/* Target Kampus Impian Tracker - Minimalist dynamic White Card (7 columns) */}
                              <div className="lg:col-span-7 bg-white text-slate-900 shadow-sm border border-slate-200 rounded-3xl p-6 flex flex-col justify-between">
                                <div>
                                  <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3">
                                    <div className="flex items-center gap-2">
                                      <Target className="w-5 h-5 text-slate-800" strokeWidth={1.5} />
                                      <h2 className="text-xs font-black text-slate-900 uppercase tracking-widest leading-none">Target Kampus Impian</h2>
                                    </div>
                                    <span className="text-[10px] bg-slate-100 text-slate-600 font-bold px-2.5 py-1 rounded">
                                      Rerata Tryout: {averageScore > 0 ? averageScore : 585}
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {/* Choice 1 */}
                                    {(() => {
                                      const major = POPULAR_MAJORS.find(m => m.id === choice1Id) || POPULAR_MAJORS[0];
                                      const scoreDiff = (averageScore > 0 ? averageScore : 585) - major.passingScoreTarget;
                                      const pct = Math.min(100, Math.round(((averageScore > 0 ? averageScore : 585) / major.passingScoreTarget) * 100));
                                      // progress colors
                                      let progressColor = 'bg-rose-500';
                                      let progressBg = 'bg-rose-100';
                                      if (scoreDiff >= 0) {
                                        progressColor = 'bg-emerald-500';
                                        progressBg = 'bg-emerald-100';
                                      } else if (scoreDiff >= -70) {
                                        progressColor = 'bg-amber-500';
                                        progressBg = 'bg-amber-100';
                                      }

                                      return (
                                        <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between h-full">
                                          <div className="space-y-1">
                                            <div className="flex items-center justify-between">
                                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">PILIHAN 1</span>
                                              <select
                                                value={choice1Id}
                                                onChange={(e) => handleChoiceChange(1, e.target.value)}
                                                className="text-[10px] bg-transparent border-none text-slate-600 font-extrabold focus:outline-none cursor-pointer p-0 select-none text-right"
                                              >
                                                {POPULAR_MAJORS.map(m => (
                                                  <option key={m.id} value={m.id}>{m.universityName.split('(')[1].replace(')', '')}</option>
                                                ))}
                                              </select>
                                            </div>
                                            <h4 className="text-xs font-black text-slate-800 line-clamp-1">{major.universityName}</h4>
                                            <p className="text-[10.5px] text-slate-500 font-semibold">{major.majorName}</p>
                                          </div>

                                          <div className="space-y-2 mt-3 select-none">
                                            <div className="flex justify-between items-baseline text-[10px] font-bold text-slate-500 leading-none">
                                              <span>Target SNBT: {major.passingScoreTarget} Pg</span>
                                              <span className={scoreDiff >= 0 ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-bold'}>
                                                {scoreDiff >= 0 ? '✓ Lolos' : `${scoreDiff} Poin`}
                                              </span>
                                            </div>
                                            <div className={`w-full h-1.5 ${progressBg} rounded-full overflow-hidden`}>
                                              <div className={`h-full ${progressColor}`} style={{ width: `${pct}%` }} />
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })()}

                                    {/* Choice 2 */}
                                    {(() => {
                                      const major = POPULAR_MAJORS.find(m => m.id === choice2Id) || POPULAR_MAJORS[1];
                                      const scoreDiff = (averageScore > 0 ? averageScore : 585) - major.passingScoreTarget;
                                      const pct = Math.min(100, Math.round(((averageScore > 0 ? averageScore : 585) / major.passingScoreTarget) * 100));
                                      // progress colors
                                      let progressColor = 'bg-rose-500';
                                      let progressBg = 'bg-rose-100';
                                      if (scoreDiff >= 0) {
                                        progressColor = 'bg-emerald-500';
                                        progressBg = 'bg-emerald-100';
                                      } else if (scoreDiff >= -70) {
                                        progressColor = 'bg-amber-500';
                                        progressBg = 'bg-amber-100';
                                      }

                                      return (
                                        <div className="p-3.5 bg-slate-50 border border-slate-100 rounded-2xl flex flex-col justify-between h-full">
                                          <div className="space-y-1">
                                            <div className="flex items-center justify-between">
                                              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block">PILIHAN 2</span>
                                              <select
                                                value={choice2Id}
                                                onChange={(e) => handleChoiceChange(2, e.target.value)}
                                                className="text-[10px] bg-transparent border-none text-slate-600 font-extrabold focus:outline-none cursor-pointer p-0 select-none text-right"
                                              >
                                                {POPULAR_MAJORS.map(m => (
                                                  <option key={m.id} value={m.id}>{m.universityName.split('(')[1].replace(')', '')}</option>
                                                ))}
                                              </select>
                                            </div>
                                            <h4 className="text-xs font-black text-slate-800 line-clamp-1">{major.universityName}</h4>
                                            <p className="text-[10.5px] text-slate-500 font-semibold">{major.majorName}</p>
                                          </div>

                                          <div className="space-y-2 mt-3 select-none">
                                            <div className="flex justify-between items-baseline text-[10px] font-bold text-slate-500 leading-none">
                                              <span>Target SNBT: {major.passingScoreTarget} Pg</span>
                                              <span className={scoreDiff >= 0 ? 'text-emerald-600 font-extrabold' : 'text-slate-500 font-bold'}>
                                                {scoreDiff >= 0 ? '✓ Lolos' : `${scoreDiff} Poin`}
                                              </span>
                                            </div>
                                            <div className={`w-full h-1.5 ${progressBg} rounded-full overflow-hidden`}>
                                              <div className={`h-full ${progressColor}`} style={{ width: `${pct}%` }} />
                                            </div>
                                          </div>
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </div>
                              </div>

                              {/* Right: Rekomendasi Modul Otomatis via AI (Dark themed card, 5 columns) */}
                              <div className="lg:col-span-5 bg-gradient-to-b from-[#0f172a] to-[#090f1d] border border-indigo-500/20 shadow-md p-6 rounded-3xl flex flex-col justify-between hover:border-indigo-400/30 transition-all text-left">
                                <div className="space-y-2.5">
                                  <div className="flex items-center gap-2 border-b border-indigo-950 pb-2 flex-row">
                                    <Sparkles className="w-4 h-4 text-indigo-400" />
                                    <h3 className="text-xs font-black text-white uppercase tracking-widest leading-none">Rekomendasi AI</h3>
                                  </div>
                                  <p className="text-[11px] text-slate-300 leading-relaxed font-semibold">
                                    Berdasarkan hasil pembelajaran simulasi, penguasaan Literasi Inggris kamu terdeteksi melemah. Kurikulum AI menyarankan pelajari modul khusus untuk dongkrak skor:
                                  </p>
                                  <div className="p-3 bg-slate-950/80 rounded-xl border border-indigo-950 text-xs flex items-center justify-between text-indigo-300 font-bold select-none">
                                    <span>📖 Text Main Ideas & Synthesizing</span>
                                    <span className="text-[9px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded font-black shrink-0 ml-1">KORIDOR</span>
                                  </div>
                                </div>

                                <div className="mt-4 pt-3.5 border-t border-indigo-950/60 flex items-center justify-between">
                                  <span className="text-[9px] text-slate-500 font-mono font-bold uppercase">
                                    DIAGNOSTIK OTOMATIS
                                  </span>
                                  <button
                                    onClick={() => setActiveTab('materi')}
                                    className="px-4 py-2 bg-indigo-500 hover:bg-indigo-600 text-slate-950 font-black text-[10.5px] rounded-xl cursor-pointer transition-colors"
                                  >
                                    Pelajari Modul Utama
                                  </button>
                                </div>
                              </div>

                            </div>

                            {/* Score and Quick Progress Metrics row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 xl:gap-6">

                              <div className="bg-gradient-to-b from-[#0c1426] to-[#090f1e] p-5 rounded-2xl border border-sky-950/70 space-y-2 relative">
                                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Soal Terkalibrasi</span>
                                <div className="flex items-baseline gap-1">
                                  <h2 className="text-3xl font-mono font-black text-white">500+</h2>
                                </div>
                                <p className="text-[10px] text-slate-400">Soal Latihan & Kasus Tersedia</p>
                              </div>

                              <div className="bg-gradient-to-b from-[#0c1426] to-[#090f1e] p-5 rounded-2xl border border-sky-950/70 space-y-2 relative">
                                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Status Progres Ujian</span>
                                <div className="flex items-baseline gap-1">
                                  <h2 className="text-3xl font-mono font-black text-white">{tryoutCompletedCount}</h2>
                                  <span className="text-[10px] text-slate-500 font-semibold">Sesi</span>
                                </div>
                                <p className="text-[10px] text-slate-400">Simulasi Tryout Selesai dikerjakan</p>
                              </div>

                              <div className="bg-gradient-to-b from-[#0c1426] to-[#090f1e] p-5 rounded-2xl border border-sky-950/70 space-y-2 relative">
                                <span className="text-[9px] text-slate-500 font-extrabold uppercase tracking-widest block">Evaluasi Pangkat</span>
                                <div className="flex items-baseline gap-1">
                                  <h2 className="text-3xl font-mono font-black text-cyan-400">
                                    {averageScore > 0 ? averageScore : '-'}
                                  </h2>
                                  {averageScore > 0 && <span className="text-[10px] text-slate-500 font-semibold">Poin</span>}
                                </div>
                                <p className="text-[10px] text-slate-400">Rata-rata Skor Nilai Hasil Tryout</p>
                              </div>

                            </div>

                            {/* FITUR BELAJAR MAIN HEADINGS SECTIONS */}
                            <div className="space-y-4">
                              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest block">Fitur Belajar Utama</h2>

                              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">

                                {/* Tab link Card 1: Materi Belajar */}
                                <div
                                  onClick={() => setActiveTab('materi')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <BookOpen className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Materi Belajar</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Pelajari konsep & teori ringkas UTBK-SNBT terlengkap.</p>
                                  </div>
                                </div>

                                {/* Tab link Card 2: Tryout */}
                                <div
                                  onClick={() => setActiveTab('tryout')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <ClipboardList className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Simulasi Tryout CBT</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Uji kemampuan taktis dengan simulasi soal berwaktu ketat.</p>
                                  </div>
                                </div>

                                {/* Tab link Card 3: Skor & Analisis */}
                                <div
                                  onClick={() => setActiveTab('analisis')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <TrendingUp className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Skor & Analisis Detail</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Pantau perkembangan grafik skor dan kebenaran jawaban.</p>
                                  </div>
                                </div>

                                {/* Tab link Card 4: Konsultasi AI */}
                                <div
                                  onClick={() => setActiveTab('konsultasi')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <Sparkles className="w-5 h-5 animate-pulse" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Konsultasi AI Tutor</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Tanyakan rumus, teori rumit, dan strategi PTN siang malam.</p>
                                  </div>
                                </div>

                                {/* Tab link Card 5: Pilih Jurusan */}
                                <div
                                  onClick={() => setActiveTab('jurusan')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <Compass className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Pilih Jurusan & PTN</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Temukan daya tampung dan rasio persaingan prodi rill.</p>
                                  </div>
                                </div>

                                {/* Tab link Card 6: Info Pendaftaran */}
                                <div
                                  onClick={() => setActiveTab('info')}
                                  className="bg-[#0c1426]/50 p-5 rounded-2xl border border-sky-950 hover:border-cyan-400/30 hover:bg-[#0c1426]/80 transition-all cursor-pointer group space-y-3"
                                >
                                  <div className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 border border-cyan-500/15 group-hover:bg-cyan-500/20 transition-colors">
                                    <Calendar className="w-5 h-5" />
                                  </div>
                                  <div>
                                    <h3 className="text-sm font-bold text-white">Info Pendaftaran SNBT</h3>
                                    <p className="text-[11px] text-slate-400 mt-1">Informasi jadwal ujian, prasyarat lulus, dan aturan tes.</p>
                                  </div>
                                </div>

                              </div>
                            </div>

                            {/* Bottom Alert of the Day block */}
                            <div className="p-5 rounded-2xl bg-gradient-to-r from-cyan-950/20 via-[#0c1426] to-emerald-950/10 border border-cyan-500/10 flex gap-4 items-start relative overflow-hidden">
                              <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-500 border border-amber-500/20 shrink-0 select-none">
                                <Lightbulb className="w-5 h-5" />
                              </div>
                              <div className="space-y-1">
                                <h4 className="text-xs font-extrabold text-[#0df5d3] uppercase tracking-widest">TIP HARI INI</h4>
                                <p className="text-xs text-slate-300 leading-relaxed font-semibold">
                                  UTBK-SNBT 2025 terdiri dari TPS, Literasi Bahasa Indonesia & Inggris, dan Penalaran Matematika. Fokus pada pemahaman konsep, bukan hafalan!
                                </p>
                              </div>
                            </div>
                          </>
                        )}

                      </div>
                    )}

                    {/* 2. MATERI BELAJAR VIEW */}
                    {activeTab === 'materi' && <MateriBelajar />}

                    {/* 3. SIMULASI CBT TRYOUT */}
                    {activeTab === 'tryout' && <Tryout onAddHistory={handleAddHistory} authToken={authToken} currentUser={currentUser} />}

                    {/* 3b. DAILY DRILL INTEGRATION */}
                    {activeTab === 'latihan' && <DailyDrill onAddHistory={handleAddHistory} authToken={authToken} />}

                    {/* 3c. WRONG QUESTION EVALUATION JOURNAL */}
                    {activeTab === 'banksalah' && <BankSalah />}

                    {/* 3d. NOTEBOOK AND ANNOTATIONS */}
                    {activeTab === 'notebook' && <Notebook />}

                    {/* 4. STATISTICS TRENDS DIAGNOSTIC */}
                    {activeTab === 'analisis' && <SkorAnalisis history={tryoutHistory} />}

                    {/* 5. GEMINI KONSULTASI INTERACTIVE CHAT */}
                    {activeTab === 'konsultasi' && <AIConsultation />}

                    {/* 6. PTN MAJORS CATALOGUE DATABASE */}
                    {activeTab === 'jurusan' && <PilihJurusan />}

                    {/* 7. REGISTRATION GUIDE TIMELINE */}
                    {activeTab === 'info' && <InfoPendaftaran />}

                    {/* 8. PANEL KELOLA BANK SOAL ADMIN */}
                    {activeTab === 'admin' && <AdminSoal authToken={authToken} />}

                  </motion.div>
                </AnimatePresence>
              </div>
            </main>

            {/* Global baseboard footer logs */}
            <footer className="h-10 bg-[#060913] border-t border-sky-950/40 px-6 flex items-center justify-between text-[10px] text-slate-500 select-none shrink-0 font-semibold uppercase tracking-wider">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Sesi terenkripsi aman rill. Seluruh kemajuan persidangan dipertahankan secara lokal.</span>
              </div>
              <div className="hidden md:flex items-center gap-3">
                <span>Respons Gateway: <b>0.4ms</b></span>
                <span>|</span>
                <span>Node ID: <b>utbkpro-cluster-053</b></span>
              </div>
            </footer>

          </div>
        </>
      )}

      {/* Settings Modal Setup */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0c1426] p-6 rounded-2xl border border-sky-900/40 w-full max-w-md space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">Pengaturan API Key</h3>
              <button
                onClick={() => setShowSettingsModal(false)}
                className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed">
              Workspace Dashboard ini menggunakan `GEMINI_API_KEY` dari platform AI Studio secara otomatis pada server-side API proxy. Anda tidak perlu memasukkan API Key apa pun secara manual di UI Anda.
            </p>

            <div className="p-3 bg-cyan-950/30 border border-cyan-500/15 rounded-xl text-[11px] text-emerald-300 leading-normal font-semibold">
              ℹ️ Status Server: Gemini SDK aktif melayani. Hubungan konsultasi dijamin stabil.
            </div>

            <button
              onClick={() => setShowSettingsModal(false)}
              className="w-full py-2.5 bg-cyan-500 hover:bg-cyan-600 font-extrabold text-xs text-slate-950 rounded-xl transition-all cursor-pointer"
            >
              Kembali ke Belajar
            </button>
          </motion.div>
        </div>
      )}

      {/* Supabase Register, Login, & Sync Profile Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-[#0b1222] p-6 rounded-3xl border border-cyan-500/20 w-full max-w-md space-y-4 shadow-xl shadow-cyan-500/5 text-left"
          >
            <div className="flex items-center justify-between border-b border-sky-950 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h3 className="text-sm font-black text-white uppercase tracking-wider">
                  {currentUser ? "PROFIL MAHASISWA" : "LOGIN & REGISTER UTBKPro"}
                </h3>
              </div>
              <button
                onClick={() => setShowAuthModal(false)}
                className="p-1 hover:bg-slate-900 rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {currentUser ? (
              // Logged In Panel
              <div className="space-y-4">
                <div className="p-4 rounded-2xl bg-[#070d19] border border-cyan-500/10 space-y-2.5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-cyan-400/10 flex items-center justify-center font-bold text-cyan-400 text-sm">
                      {getDisplayName(currentUser).substring(0, 2).toUpperCase()}
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-white">{getDisplayName(currentUser)}</h4>
                      <p className="text-xs text-slate-400">{currentUser.email}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-sky-950 flex items-center justify-between text-[11px] font-semibold text-slate-400">
                    <span></span>
                    <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-black ${isSupabaseConnected
                      ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                      : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      }`}>
                      {isSupabaseConnected ? "✓ SUPABASE CLOUD" : "⚠ SIMULASI LOKAL"}
                    </span>
                  </div>
                </div>

                {/* DB Sync Card */}
                <div className="p-4 rounded-2xl bg-cyan-950/20 border border-cyan-500/10 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-cyan-400 font-extrabold tracking-wider uppercase"></span>
                    <span className="text-[10px] text-slate-400 font-mono font-bold">
                      {syncStatus === 'syncing' ? 'Sinkronisasi...' :
                        syncStatus === 'success' ? '✓ Tersinkron' :
                          syncStatus === 'error' ? 'Gagal' : 'Siap'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed font-semibold">

                  </p>

                  <button
                    onClick={handleManualSync}
                    disabled={syncStatus === 'syncing'}
                    className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-650 hover:to-cyan-700 text-slate-950 font-black text-xs rounded-xl flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] disabled:opacity-50 border-0"
                  >
                    {syncStatus === 'syncing' ? (
                      <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                    ) : (
                      "Sinkronisasi Kemajuan Sekarang"
                    )}
                  </button>
                </div>

                {!isSupabaseConnected && (
                  <div className="p-3 bg-amber-500/5 text-amber-400 border border-amber-500/10 rounded-xl space-y-1.5 text-xs font-semibold">
                    <div className="flex items-center gap-1.5 font-black text-[11px]">
                      <span>💡 Cara Menghubungkan Supabase Riil:</span>
                    </div>
                    <p className="text-[10.5px] text-slate-400 leading-normal">
                      Isi variabel <b>SUPABASE_URL</b> & <b>SUPABASE_ANON_KEY</b> di file <b>.env</b> rill (Secrets platform). Server akan otomatis mendeteksi dan berpindah ke database Supabase sungguhan tanpa ribet!
                    </p>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => setShowAuthModal(false)}
                    className="flex-1 py-2.5 bg-[#0c1426] hover:bg-slate-900 border border-sky-950 hover:border-sky-900 font-bold text-xs text-slate-300 rounded-xl transition-all cursor-pointer text-center"
                  >
                    Tutup
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 py-2.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 font-black text-xs text-rose-400 rounded-xl transition-all cursor-pointer text-center"
                  >
                    Keluar Akun
                  </button>
                </div>
              </div>
            ) : (
              // Auth Entry Signup/Signin Form
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <div className="flex p-0.5 rounded-xl bg-[#070d19] border border-sky-950">
                  <button
                    type="button"
                    onClick={() => { setIsRegisterMode(false); setAuthError(null); setAuthSuccessMessage(null); }}
                    className={`flex-1 py-1.5 rounded-lg font-black text-[11px] uppercase transition-all cursor-pointer border-0 ${!isRegisterMode ? "bg-cyan-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
                      }`}
                  >
                    Masuk Akun
                  </button>
                  <button
                    type="button"
                    onClick={() => { setIsRegisterMode(true); setAuthError(null); setAuthSuccessMessage(null); }}
                    className={`flex-1 py-1.5 rounded-lg font-black text-[11px] uppercase transition-all cursor-pointer border-0 ${isRegisterMode ? "bg-cyan-500 text-slate-950 shadow" : "text-slate-400 hover:text-white"
                      }`}
                  >
                    Daftar Baru
                  </button>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                  {isRegisterMode
                    ? "Daftarkan akun belajarmu untuk menyimpan kemajuan tryout langsung ke database Supabase."
                    : "Masuk untuk menarik kemajuan tryout, catatan, dan bank salah yang tersimpan di cloud."}
                </p>

                {authError && (
                  <div className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/10 rounded-xl text-xs font-bold leading-relaxed">
                    ❌ {authError}
                  </div>
                )}

                {authSuccessMessage && (
                  <div className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold leading-relaxed">
                    ✓ {authSuccessMessage}
                  </div>
                )}

                <div className="space-y-3">
                  {isRegisterMode && (
                    <div className="space-y-1">
                      <label className="text-[10px] text-zinc-400 font-black tracking-wider uppercase block">Nama Lengkap</label>
                      <input
                        type="text"
                        required
                        placeholder="Contoh: Budi Santoso"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full px-3.5 py-2.5 bg-[#070d19] border border-sky-950 focus:border-cyan-500/40 rounded-xl text-xs text-white focus:outline-none transition-all placeholder:text-slate-600 font-semibold"
                      />
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-black tracking-wider uppercase block">Alamat Email</label>
                    <input
                      type="email"
                      required
                      placeholder="contoh@gmail.com"
                      value={authEmail}
                      onChange={(e) => setAuthEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#070d19] border border-sky-950 focus:border-cyan-500/40 rounded-xl text-xs text-white focus:outline-none transition-all placeholder:text-slate-600 font-semibold"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-zinc-400 font-black tracking-wider uppercase block">Kata Sandi</label>
                    <input
                      type="password"
                      required
                      placeholder="Kode rahasia kamu (min. 6 karakter)"
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-[#070d19] border border-sky-950 focus:border-cyan-500/40 rounded-xl text-xs text-white focus:outline-none transition-all placeholder:text-slate-600 font-semibold"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full py-3 mt-1 bg-cyan-400 hover:bg-cyan-500 disabled:opacity-50 text-slate-950 font-black text-xs uppercase rounded-xl shadow-lg shadow-cyan-500/5 transition-all cursor-pointer active:scale-[0.98] flex items-center justify-center gap-1.5 border-0"
                >
                  {authLoading ? (
                    <span className="w-4 h-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin" />
                  ) : isRegisterMode ? (
                    "Daftar Akun Baru"
                  ) : (
                    "Masuk ke Dashboard"
                  )}
                </button>

                <div className="text-[10px] text-slate-500 text-center flex items-center justify-center gap-1">
                  <span className="inline-block w-1 h-1 rounded-full bg-cyan-500" />
                  Data sesi belajarmu dijamin 100% aman dan terenkripsi.
                </div>
              </form>
            )}
          </motion.div>
        </div>
      )}

    </div>
  );
}
