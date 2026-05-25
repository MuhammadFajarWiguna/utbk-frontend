import React, { useState } from 'react';
import { 
  ArrowRight, 
  Cpu, 
  Target, 
  BookOpen, 
  ClipboardList, 
  TrendingUp, 
  MessageSquare, 
  CheckCircle2, 
  Award, 
  Flame, 
  HelpCircle, 
  User, 
  Sparkles, 
  Layers, 
  ShieldCheck, 
  ChevronDown, 
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UtbkProLogoIcon, UtbkProLogoFull } from './Logo';

interface LandingPageProps {
  onEnterApp: () => void;
  onOpenAuth: (registerMode: boolean) => void;
  currentUser: any;
}

export default function LandingPage({ onEnterApp, onOpenAuth, currentUser }: LandingPageProps) {
  const [activeFAQIndex, setActiveFAQIndex] = useState<number | null>(null);
  const [activePreviewTab, setActivePreviewTab] = useState<'tryout' | 'analisis' | 'ai'>('tryout');

  const faqs = [
    {
      q: 'Apakah platform UTBKPro sepenuhnya gratis?',
      a: 'UTBKPro menyediakan paket gratis (Free Tier) selamanya yang mencakup akses ke latihan soal, simulasi Tryout terbatas harian, dan analisis dasar kelompok jurusan. Untuk akses semua bank soal terlengkap, analisis peluang kelulusan prodi terakreditasi, dan konsultasi AI tanpa batas, Anda dapat meningkatkan ke paket Platinum Premium.'
    },
    {
      q: 'Bagaimana cara perhitungan skor Tryout di UTBKPro?',
      a: 'Skor Anda dihitung menggunakan metode IRT (Item Response Theory) yang menyetarakan bobot nilai masing-masing soal berdasarkan tingkat kesulitan pengerjaan oleh semua peserta secara kolektif di server kami. Metode ini persis sama dengan algoritma penghitungan resmi SNPMB BP3.'
    },
    {
      q: 'Apakah pembahasan tersedia untuk semua mata pelajaran?',
      a: 'Tentu saja! Setiap soal yang Anda kerjakan dilengkapi dengan pembahasan menyuluruh langkah demi langkah, lengkap dengan konsep dasar, trik penyelesaian cepat ("The King"), serta grafik ilustrasi jika diperlukan.'
    },
    {
      q: 'Dapatkah saya mengakses website ini melalui HP / Smartphone?',
      a: 'Sangat bisa. Platform UTBKPro didesain dengan prinsip Mobile-First dan responsif penuh di berbagai ukuran layar smartphone, tablet, maupun desktop PC tanpa perlu mendownload aplikasi tambahan.'
    },
    {
      q: 'Apakah asisten belajar AI Tutor dapat diandalkan?',
      a: 'AI Tutor kami dilatih secara khusus dengan bank soal UTBK, kisi-kisi SNBT terbaru, serta database prodi nasional. AI dapat merumuskan materi remedial instan, menjawab pertanyaan rumus matematika yang rumit, dan memberikan strategi rasionalisasi prodi secara personal.'
    }
  ];

  return (
    <div id="landing-page-root" className="min-h-screen bg-[#080d19] text-slate-100 overflow-x-hidden selection:bg-cyan-500/20 selection:text-cyan-300">
      
      {/* 1. STICKY TOP MINI NAV */}
      <nav id="landing-nav" className="sticky top-0 z-50 w-full bg-[#080d19]/80 backdrop-blur-md border-b border-sky-950/40 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center">
            <UtbkProLogoFull size={38} layout="horizontal" theme="dark" />
          </div>
          
          <div className="flex items-center gap-4">
            {currentUser ? (
              <button 
                id="btn-nav-dashboard"
                onClick={onEnterApp}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-black px-5 py-2.5 rounded-xl transition-all hover:scale-105 active:scale-95 cursor-pointer flex items-center gap-1.5"
              >
                Ke Dashboard <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <>
                <button 
                  id="btn-nav-login"
                  onClick={() => onOpenAuth(false)}
                  className="text-slate-400 hover:text-white text-xs font-extrabold transition-all cursor-pointer px-3 py-2"
                >
                  Masuk
                </button>
                <button 
                  id="btn-nav-register"
                  onClick={() => onOpenAuth(true)}
                  className="bg-sky-950/60 hover:bg-sky-900 border border-cyan-500/30 hover:border-cyan-400 text-white text-xs font-extrabold px-4.5 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Daftar Akun
                </button>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* 2. HERO SECTION */}
      <section id="hero-section" className="relative pt-12 pb-24 md:pt-20 md:pb-32 px-6">
        {/* Background glow graphics */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-2/3 right-10 w-[300px] h-[300px] bg-blue-600/5 rounded-full blur-[100px] pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Info */}
          <div className="lg:col-span-6 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 bg-cyan-950/60 border border-cyan-500/20 px-3.5 py-1.5 rounded-full">
              <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
              <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest leading-none font-mono">
                🚀 UPDATE SNBT 2026 TERLENGKAP
              </span>
            </div>
            
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-black text-white tracking-tight leading-none">
              Persiapkan UTBK-mu <br /> Bersama <span className="text-gradient bg-gradient-to-r from-cyan-400 to-sky-400 bg-clip-text text-transparent">UTBKPro</span>
            </h1>
            
            <p className="text-sm md:text-base text-slate-400 leading-relaxed max-w-xl">
              Belajar soal TPS & TKA dengan sistem tryout modern yang terintegrasi database Supabase. Hadapi ujian nyata dengan asisten rasionalisasi prodi, skoring BP3 IRT presisi, dan tutor AI handal.
            </p>

            <div className="flex flex-wrap gap-4 pt-4">
              <button
                id="btn-hero-cta"
                onClick={currentUser ? onEnterApp : () => onOpenAuth(true)}
                className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm px-8 py-4 rounded-2xl flex items-center gap-2.5 active:scale-95 transition-all shadow-lg shadow-cyan-500/20 cursor-pointer"
              >
                {currentUser ? 'Masuk ke Dashboard' : 'Mulai Belajar Sekarang'} <ArrowRight className="w-4 h-4 text-slate-950" />
              </button>
              <button
                id="btn-hero-explore"
                onClick={() => {
                  const element = document.getElementById('features-section');
                  element?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="border border-sky-900/60 hover:bg-sky-950/20 text-slate-300 hover:text-white font-extrabold text-xs px-6 py-4 rounded-2xl transition-all cursor-pointer"
              >
                Pelajari Fitur
              </button>
            </div>

            {/* Micro badges status */}
            <div className="pt-6 border-t border-sky-950/40 flex items-center gap-6">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] text-slate-400 font-bold font-mono">SUPABASE INTEGRATION</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span className="text-[11px] text-slate-400 font-bold font-mono">100% REAL-TIME IRT SCORING</span>
              </div>
            </div>
          </div>

          {/* Hero Right Interactive Dashboard Mockup */}
          <div className="lg:col-span-6">
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="relative p-3 bg-[#0a1122]/90 border border-sky-900/40 rounded-3xl shadow-2xl shadow-cyan-500/5 select-none"
            >
              {/* Mock browser header */}
              <div className="flex items-center justify-between px-4 pb-3 border-b border-sky-950/30">
                <div className="flex items-center gap-1.5">
                  <span className="w-3 h-3 rounded-full bg-rose-500/80" />
                  <span className="w-3 h-3 rounded-full bg-amber-500/80" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
                </div>
                <div className="bg-[#080d19]/80 border border-sky-950/40 rounded-lg px-6 py-1 text-[10px] text-slate-500 font-semibold font-mono tracking-wider w-1/2 text-center">
                  dashboard.utbkpro.id
                </div>
                <span className="w-4" />
              </div>

              {/* Mock Dashboard Layout Preview */}
              <div className="p-4 md:p-6 grid grid-cols-12 gap-4 bg-[#080d19]/40 min-h-[300px]">
                {/* Mock side panel */}
                <div className="hidden sm:block sm:col-span-4 space-y-2 bg-[#0c1426]/50 p-2.5 rounded-xl border border-sky-950/30">
                  <UtbkProLogoIcon size={32} />
                  <div className="h-5 bg-sky-950/30 rounded w-4/5" />
                  <div className="space-y-1.5 pt-4">
                    <div className="h-4.5 bg-cyan-950/40 border-l-2 border-cyan-400 rounded-r px-2" />
                    <div className="h-4.5 bg-transparent rounded px-2" />
                    <div className="h-4.5 bg-transparent rounded px-2" />
                    <div className="h-4.5 bg-transparent rounded px-2" />
                  </div>
                </div>

                {/* Mock main content */}
                <div className="col-span-12 sm:col-span-8 space-y-4">
                  {/* Headline item */}
                  <div className="bg-gradient-to-b from-[#101b35] to-[#0c1426] p-4 rounded-2xl border border-sky-900/30 flex items-center justify-between">
                    <div className="space-y-1.5 text-left">
                      <span className="text-[8px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded font-bold uppercase tracking-wider font-mono">CBT ACTIVE</span>
                      <h4 className="text-xs font-black text-white leading-tight">Tryout Nasional Seri #1</h4>
                      <p className="text-[10px] text-slate-400">TPS, Literasi, & Penalaran Matematika</p>
                    </div>
                    <div className="px-3.5 py-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-400/20 text-center">
                      <span className="text-[9px] block font-mono">SCORES</span>
                      <span className="text-sm font-black font-mono">685 Pg</span>
                    </div>
                  </div>

                  {/* Charts & Campus */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-white text-slate-950 rounded-2xl border border-slate-200 text-left space-y-1">
                      <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">TARGET PTN</span>
                      <h5 className="text-[11px] font-black leading-tight">S1 KEDOKTERAN</h5>
                      <span className="text-[9px] text-slate-500 block">Universitas Indonesia (UI)</span>
                      <div className="w-full bg-slate-100 h-1.5 rounded-full mt-2.5 overflow-hidden">
                        <div className="bg-emerald-500 h-full w-4/5" />
                      </div>
                    </div>
                    <div className="p-3 bg-[#0c1426] rounded-2xl border border-sky-900/20 text-left space-y-1">
                      <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">TUTOR AI RESPONS</span>
                      <div className="flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                        <span className="text-[10px] text-slate-300 font-extrabold leading-tight">Rekomendasi Belajar</span>
                      </div>
                      <p className="text-[9px] text-slate-400 line-clamp-2">"Fokus tingkatkan Penalaran PM di kognitif kuantitatif..."</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating success indicator */}
              <div className="absolute -bottom-5 -left-4 bg-emerald-500/90 text-slate-950 px-4 py-2 rounded-2xl flex items-center gap-2 shadow-lg shadow-emerald-500/10">
                <Award className="w-4.5 h-4.5" />
                <span className="text-[10px] font-black uppercase tracking-wider font-mono">Pass IRT BP3 740+</span>
              </div>
            </motion.div>
          </div>

        </div>
      </section>

      {/* 3. PROBLEM & SOLUTION SECTION */}
      <section id="problem-solution-section" className="py-20 px-6 bg-[#0c1426]/30 border-y border-sky-950/20 relative">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">MASALAH & SOLUSI</span>
            <h2 className="text-3xl font-black text-white tracking-tight">Bingung Belajar UTBK Mulai dari Mana?</h2>
            <p className="text-slate-400 text-xs md:text-sm">
              Kebanyakan siswa frustrasi karena belajar tanpa arah, skoring tidak realistis, dan kesulitan mencerna pembahasan soal yang kaku. Kami hadir untuk mendobrak sistem tersebut.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            
            {/* Left Box: The Struggles (Problem) */}
            <div className="p-6 md:p-8 bg-gradient-to-b from-rose-950/10 to-rose-950/30 border border-rose-500/15 rounded-3xl space-y-6 text-left">
              <div className="w-10 h-10 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <HelpCircle className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-rose-300">Studi Kasus Kesulitan Siswa UTBK</h3>
              <ul className="space-y-3.5 text-xs text-slate-400">
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-500 font-extrabold mt-0.5">•</span>
                  <span><strong>Asal Tebak Score:</strong> Penilaian Tryout konvensional hanya menghitung persentase benar salah, bukan bobot subtest IRT yang diakui resmi panitia SNPMB.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-500 font-extrabold mt-0.5">•</span>
                  <span><strong>Materi Tidak Terarah:</strong> Berjam-jam belajar tanpa tahu bagian mana yang paling tertinggal atau sering jeblok.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-rose-500 font-extrabold mt-0.5">•</span>
                  <span><strong>Keterbatasan Mentor:</strong> Bertanya pembahasan ke guru bimbingan seringkali harus mengantre lama dan kurang personal.</span>
                </li>
              </ul>
            </div>

            {/* Right Box: The Cure (Solution of website) */}
            <div className="p-6 md:p-8 bg-gradient-to-b from-cyan-950/15 to-cyan-950/35 border border-cyan-500/25 rounded-3xl space-y-6 text-left shadow-xl shadow-cyan-500/5">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                <Cpu className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-black text-cyan-300">Solusi Modern dari UTBKPro</h3>
              <ul className="space-y-3.5 text-xs text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="text-cyan-400 font-extrabold mt-0.5">✓</span>
                  <span><strong>Algoritma IRT Real-Time:</strong> Sistem backend terintegrasi otomatis menghitung pembobotan tingkat kesulitan soal demi hasil tryout paling akurat.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-cyan-400 font-extrabold mt-0.5">✓</span>
                  <span><strong>Rekomendasi Kampus & Prodi:</strong> Ketahui peluang Anda masuk UI, ITB, atau UGM secara dinamis melalui grafik progress harian.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="text-cyan-400 font-extrabold mt-0.5">✓</span>
                  <span><strong>Tanyakan AI Tutor 24/7:</strong> Konsultasikan langsung kendala pemahaman soal Anda lewat chat chatbot AI kognitif bertenaga tinggi yang siap sedia kapan pun.</span>
                </li>
              </ul>
            </div>

          </div>

        </div>
      </section>

      {/* 4. KEY FEATURES GRID */}
      <section id="features-section" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">FITUR UNGGULAN KAMI</span>
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Rancang strategi dengan platform terlengkap</h2>
            <p className="text-slate-400 text-xs md:text-sm">
              Berbagai tools canggih yang dirancang ramah untuk siswa, memastikan proses melatih kecerdasan kognitif menjadi lebih cepat dan efisien.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            
            {/* Feature card 1 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <ClipboardList className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">Tryout Online (CBT)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Antarmuka Computer Based Test (CBT) yang dibuat mirip 100% dengan aslinya. Memiliki sistem pengukur waktu akurat dan peringatan dinamis.
              </p>
            </div>

            {/* Feature card 2 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <Award className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">Ranking Nasional (Leaderboard)</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Ukur kemampuan Anda secara kompetitif dbanding peserta se-Indonesia. Lihat peringkat riil nasional untuk terus termotivasi.
              </p>
            </div>

            {/* Feature card 3 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <BookOpen className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">Pembahasan Soal Instan</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tidak ada lagi pembahasan teoretis yang memusingkan. Disajikan cara cepat, penjelasan konsep paling fundamental, dan pembahasan interaktif.
              </p>
            </div>

            {/* Feature card 4 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <TrendingUp className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">Dashboard Progress</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Visualisasikan perbaikan grafik nilai Anda setiap pekan. Ketahui mata pelajaran mana yang perlu porsi belajar ekstra dari analisis robot.
              </p>
            </div>

            {/* Feature card 5 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <Flame className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">Daily Drill Harian</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Tantangan harian (Daily Drill) yang melatih konsistensi Anda. Kerjakan 3 soal cepat setiap pagi untuk mempertahankan streak Anda.
              </p>
            </div>

            {/* Feature card 6 */}
            <div className="p-6 bg-[#0c1426]/40 border border-sky-950/60 rounded-3xl space-y-4 hover:border-cyan-500/30 transition-all group hover:bg-[#0c1426]/70">
              <div className="w-11 h-11 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-all">
                <Sparkles className="w-5.5 h-5.5" />
              </div>
              <h3 className="text-base font-black text-white">AI Tutor UTBK kognitif</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Asisten kecerdasan buatan bertenaga Gemini yang siap melayani tanya jawab rumus matematika sulit, materi sejarah, hingga simulasi psikometrik siswa.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. STEP BY STEP WORKFLOW */}
      <section id="workflow-section" className="py-20 px-6 bg-gradient-to-b from-transparent to-[#0c1426]/20 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">CARA KERJA</span>
            <h2 className="text-3xl font-black text-white tracking-tight">4 Langkah Menuju Sukses UTBK</h2>
            <p className="text-slate-400 text-xs">
              Sistematisasi persiapan belajar yang simpel, dinamis, dan terstruktur.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            
            {/* Step 1 */}
            <div className="relative text-left space-y-3.5 group">
              <div className="text-4xl font-extrabold text-cyan-500/10 font-mono group-hover:text-cyan-500/20 transition-all">01</div>
              <h4 className="text-base font-black text-white">Daftar Akun Gratis</h4>
              <p className="text-xs text-slate-400">
                Buat akun baru menggunakan email aktif Anda di menu registrasi dalam waktu kurang dari 10 detik.
              </p>
              <div className="hidden lg:block absolute top-6 right-0 w-2/3 h-px bg-gradient-to-r from-sky-950 to-transparent pointer-events-none" />
            </div>

            {/* Step 2 */}
            <div className="relative text-left space-y-3.5 group">
              <div className="text-4xl font-extrabold text-cyan-500/10 font-mono group-hover:text-cyan-500/20 transition-all">02</div>
              <h4 className="text-base font-black text-white">Pilih Target Kampus</h4>
              <p className="text-xs text-slate-400">
                Pilih hingga 2 jurusan & PTN impian Anda untuk terus memantau progress target passing-grade real-time.
              </p>
              <div className="hidden lg:block absolute top-6 right-0 w-2/3 h-px bg-gradient-to-r from-sky-950 to-transparent pointer-events-none" />
            </div>

            {/* Step 3 */}
            <div className="relative text-left space-y-3.5 group">
              <div className="text-4xl font-extrabold text-cyan-500/10 font-mono group-hover:text-cyan-500/20 transition-all">03</div>
              <h4 className="text-base font-black text-white">Kerjakan Simulasi CBT</h4>
              <p className="text-xs text-slate-400">
                Latih kecepatan & ketekunan Anda dalam menjawab bank soal terlengkap dengan porsi pengerjaan mirip ujian asli.
              </p>
              <div className="hidden lg:block absolute top-6 right-0 w-2/3 h-px bg-gradient-to-r from-sky-950 to-transparent pointer-events-none" />
            </div>

            {/* Step 4 */}
            <div className="relative text-left space-y-3.5 group">
              <div className="text-4xl font-extrabold text-cyan-500/10 font-mono group-hover:text-cyan-500/20 transition-all">04</div>
              <h4 className="text-base font-black text-white">Analisis Hasil & Lolos</h4>
              <p className="text-xs text-slate-400">
                Temukan letak kelemahan bab pengerjaan, lihat grafik IRT, rebut predikat lolos rasionalisasi nilai, dan wujudkan PTN!
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 6. STATISTICS / SOCIAL PROOF */}
      <section id="statistics-section" className="py-20 px-6 bg-[#0a1122]/80 border-y border-sky-950/40 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          
          {/* Numbers row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center bg-gradient-to-b from-[#0e172e] to-[#080d19] rounded-3xl p-8 border border-sky-900/20 shadow-xl shadow-cyan-500/5">
            <div className="space-y-1">
              <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tight">10.000+</div>
              <div className="text-xs text-cyan-400 font-extrabold uppercase tracking-widest font-mono">Siswa Terdaftar</div>
              <p className="text-[11px] text-slate-400">Siap berkompetisi secara sehat menyongsong SNBT</p>
            </div>
            <div className="space-y-1 border-y md:border-y-0 md:border-x border-sky-950/60 py-6 md:py-0">
              <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tight">1.500+</div>
              <div className="text-xs text-cyan-400 font-extrabold uppercase tracking-widest font-mono">Bank Soal Terupdate</div>
              <p className="text-[11px] text-slate-400">Diselaraskan dengan kurikulum UTBK tahun 2026</p>
            </div>
            <div className="space-y-1">
              <div className="text-4xl md:text-5xl font-black text-white font-mono tracking-tight">95.4%</div>
              <div className="text-xs text-cyan-400 font-extrabold uppercase tracking-widest font-mono">Siswa Puas & Lolos</div>
              <p className="text-[11px] text-slate-400">Mereka mereferensikan UTBKPro ke teman se-sekolah</p>
            </div>
          </div>

          {/* Testimonials */}
          <div className="space-y-8">
            <h3 className="text-xl font-black text-white text-center">Apa Kata Mereka yang Sudah Mencobanya?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
              
              {/* Testimonial 1 */}
              <div className="p-5 bg-[#0a1122] border border-sky-950/40 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <p className="text-[11.5px] text-slate-300 leading-relaxed italic">
                  "Suka sekali dengan fitur CBT-nya. Serasa ujian di ruang UTBK beneran. Skoring IRT-nya yang paling juara, pas dihitung bener-bener akurat dengan hasil tes asliku kemarin."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-cyan-400 to-sky-500 flex items-center justify-center font-black text-slate-950 text-xs">A</div>
                  <div>
                    <h5 className="text-xs font-black text-white">Ahmad Fauzi</h5>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono">S1 STEI-Komputasi, ITB</span>
                  </div>
                </div>
              </div>

              {/* Testimonial 2 */}
              <div className="p-5 bg-[#0a1122] border border-sky-950/40 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <p className="text-[11.5px] text-slate-300 leading-relaxed italic">
                  "Tanya jawab soal matematika tersulit langsung dijawab runut sama AI tutornya. Penjelasannya gak bertele-tele dan kita dikasih alternatif rumus 'The King' yang gampang dipahami."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-pink-400 to-purple-500 flex items-center justify-center font-black text-slate-950 text-xs">S</div>
                  <div>
                    <h5 className="text-xs font-black text-white">Siti Nurhaliza</h5>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono">S1 Kedokteran, UI</span>
                  </div>
                </div>
              </div>

              {/* Testimonial 3 */}
              <div className="p-5 bg-[#0a1122] border border-sky-950/40 rounded-2xl flex flex-col justify-between text-left space-y-4">
                <p className="text-[11.5px] text-slate-300 leading-relaxed italic">
                  "Dashboard analisis prodi-nya ngebantu banget waktu bingung nyusun berkas jurusan kuliah. Di sini bisa kelihatan status 'lolos rasionalisasi' berdasarkan tryout."
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-amber-400 to-tan-500 flex items-center justify-center font-black text-slate-950 text-xs">F</div>
                  <div>
                    <h5 className="text-xs font-black text-white">Fajar Wiguna</h5>
                    <span className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider font-mono">S1 Komputer, UGM</span>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* 7. PRODUCT REAL PREVIEW SPREE */}
      <section id="preview-section" className="py-24 px-6 relative">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">SCREEN PREVIEW</span>
            <h2 className="text-3xl font-black text-white tracking-tight">Intip Di Dalam Platform UTBKPro</h2>
            <p className="text-slate-400 text-xs">
              Navigasi rapi dengan performa mutakhir, siap mempermudah ambisi meraih impian.
            </p>
          </div>

          <div className="flex justify-center gap-2 border-b border-sky-950/40 pb-px max-w-lg mx-auto">
            <button 
              onClick={() => setActivePreviewTab('tryout')}
              className={`flex-1 pb-3 text-xs font-black text-center border-b-2 transition-all cursor-pointer ${activePreviewTab === 'tryout' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              Simulasi CBT
            </button>
            <button 
              onClick={() => setActivePreviewTab('analisis')}
              className={`flex-1 pb-3 text-xs font-black text-center border-b-2 transition-all cursor-pointer ${activePreviewTab === 'analisis' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              Analisis Skor PTN
            </button>
            <button 
              onClick={() => setActivePreviewTab('ai')}
              className={`flex-1 pb-3 text-xs font-black text-center border-b-2 transition-all cursor-pointer ${activePreviewTab === 'ai' ? 'border-cyan-400 text-cyan-400' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
            >
              Asisten AI Tutor
            </button>
          </div>

          {/* Active Preview View container */}
          <div className="max-w-4xl mx-auto p-4 bg-[#0a1122]/40 rounded-3xl border border-sky-900/20">
            <AnimatePresence mode="wait">
              {activePreviewTab === 'tryout' && (
                <motion.div 
                  key="preview-tryout"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="p-4 md:p-6 space-y-6 text-left"
                >
                  <div className="flex items-center justify-between border-b border-sky-950/20 pb-4">
                    <div className="space-y-1">
                      <span className="text-[10px] bg-cyan-950/60 text-cyan-400 border border-cyan-500/20 px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider font-mono">UJIAN AKTIF</span>
                      <h4 className="text-sm font-black text-white">Sesi Tryout: Pengetahuan Kuantitatif</h4>
                    </div>
                    <div className="text-right space-y-1">
                      <span className="text-[9px] text-slate-500 font-bold block uppercase font-mono">SISA WAKTU</span>
                      <span className="text-sm font-black text-rose-400 font-mono">03:45 DETIK</span>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="text-xs text-white leading-relaxed p-4 bg-[#080d19] rounded-2xl border border-sky-950/40">
                      Jika $x$ dan $y$ adalah bilangan bulat positif dengan $x+y=10$, maka berapakah nilai maksimum yang mungkin bagi perkalian $x \times y$?
                    </div>

                    <div className="space-y-2">
                      <div className="p-3.5 bg-cyan-500/5 hover:bg-cyan-500/10 border border-cyan-500/20 rounded-xl cursor-default flex items-center justify-between text-xs text-cyan-300">
                        <span>A. 25 (Pilihan Terpilih)</span>
                        <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div className="p-3.5 bg-[#0a1124] hover:bg-sky-950/20 border border-sky-950/40 rounded-xl cursor-default text-xs text-slate-300">
                        B. 24
                      </div>
                      <div className="p-3.5 bg-[#0a1124] hover:bg-sky-950/20 border border-sky-950/40 rounded-xl cursor-default text-xs text-slate-300">
                        C. 21
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}

              {activePreviewTab === 'analisis' && (
                <motion.div 
                  key="preview-analisis"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="p-4 md:p-6 space-y-6 text-left"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                    <div className="p-4 bg-[#080d19]/80 rounded-2xl border border-sky-950/40 space-y-1">
                      <span className="text-[8px] text-slate-500 font-extrabold uppercase">RERATA SKOR KAMU</span>
                      <div className="text-2xl font-black text-white font-mono leading-none">685 Pg</div>
                      <span className="text-[9px] text-emerald-400 font-bold block">+15 poin dibanding pekan lalu</span>
                    </div>

                    <div className="p-4 bg-[#080d19]/80 rounded-2xl border border-sky-950/40 space-y-1">
                      <span className="text-[8px] text-slate-500 font-extrabold uppercase">LEVEL PERSAINGAN</span>
                      <div className="text-2xl font-black text-cyan-400 font-mono leading-none">TINGGI</div>
                      <span className="text-[9px] text-slate-400 block">Siswa berada di top 8% nasional</span>
                    </div>

                    <div className="p-4 bg-[#080d19]/80 rounded-2xl border border-sky-950/40 space-y-1">
                      <span className="text-[8px] text-slate-500 font-extrabold uppercase">REKOMENDASI JURUSAN UTAMA</span>
                      <div className="text-xs font-black text-white leading-tight">Kedokteran (UI)</div>
                      <span className="text-[9px] text-emerald-400 font-bold block">Status: PELUANG BESAR LOLOS</span>
                    </div>
                  </div>

                  <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-2xl text-[11px] leading-relaxed">
                    🌟 <strong>Rekomendasi AI Rasionalisasi:</strong> Berdasarkan akumulasi 4 Tryout terakhir, peluang Anda menembus UI di atas 84%. Pertahankan stabilitas nilai subtes penalaran matematis Anda yang tinggi!
                  </div>
                </motion.div>
              )}

              {activePreviewTab === 'ai' && (
                <motion.div 
                  key="preview-ai"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  className="p-4 md:p-6 space-y-4 text-left"
                >
                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center font-bold text-cyan-400 text-xs">U</div>
                    <div className="bg-sky-950/20 border border-sky-950 rounded-2xl px-4 py-2 text-xs text-slate-300 max-w-[85%]">
                      Bagaimana cara meningkatkan pemecahan soal deret aritmatika? Saya sering kehabisan waktu!
                    </div>
                  </div>

                  <div className="flex gap-3 items-start">
                    <div className="w-8 h-8 rounded-full bg-cyan-500/20 flex items-center justify-center text-cyan-400">
                      <Sparkles className="w-4 h-4 animate-pulse" />
                    </div>
                    <div className="bg-gradient-to-r from-[#0e213b] to-[#0d1c31] border border-cyan-500/20 rounded-2xl px-4 py-3 text-xs text-slate-100 max-w-[85%] space-y-2">
                      <p>Halo! Trik utama soal deret aritmatika di UTBK adalah mengidentifikasi **pola beda yang berulang** tanpa menjabarkan satu per satu suku.</p>
                      <p className="font-mono text-[10px] text-cyan-400">Rumus King: Sn = n/2 (a + Un) atau Sn = n/2 [2a + (n-1)b]</p>
                      <p>Lompati 1 atau 2 angka terlebih dahulu untuk mendeteksi apakah itu deret bertingkat bercabang.</p>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

        </div>
      </section>

      {/* 8. PRICING SECTION */}
      <section id="pricing-section" className="py-20 px-6 bg-[#0c1426]/20 border-t border-sky-950/40 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          
          <div className="text-center max-w-2xl mx-auto space-y-3">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono font-bold">AKSES PAKET BELAJAR</span>
            <h2 className="text-3xl font-black text-white tracking-tight">Investasi Terbaik Demi PTN Masa Depan</h2>
            <p className="text-slate-400 text-xs md:text-sm">
              Tingkatkan status akun Anda ke Platinum Premium untuk mendapatkan ekosistem simulasi ujian paling menyeluruh.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            
            {/* Free Tier */}
            <div className="p-8 bg-[#0a1122]/90 border border-sky-950/80 rounded-3xl text-left space-y-6">
              <div className="space-y-1">
                <h4 className="text-lg font-black text-slate-400 uppercase tracking-widest leading-none font-mono">Free Tier</h4>
                <p className="text-xs text-slate-500">Persiapan dasar simulasi</p>
              </div>

              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-black text-white font-mono">Rp0</span>
                <span className="text-xs text-slate-500 font-medium">/ selamanya</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-sky-950/40 text-xs text-slate-300">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                  <span>3 Sesi Tryout TPS lengkap</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                  <span>Daily Drill 3 Soal Cepat Harian</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                  <span>Analisis Jawaban & Skor Dasar</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-slate-500 shrink-0" />
                  <span>Akses 2 Target Kampus Impian</span>
                </div>
              </div>

              <button 
                id="btn-pricing-free"
                onClick={onEnterApp}
                className="w-full bg-sky-950/60 hover:bg-sky-900 border border-sky-900 text-slate-300 font-extrabold text-xs py-3.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Mulai Belajar Gratis
              </button>
            </div>

            {/* Platinum Premium Tier - Hot */}
            <div className="p-8 bg-gradient-to-b from-[#0f213b] via-[#0a1122] to-[#0a1122] border-2 border-cyan-500/80 rounded-3xl text-left space-y-6 relative shadow-2xl shadow-cyan-500/5">
              <div className="absolute -top-3.5 right-6 bg-cyan-500 text-slate-950 font-black text-[9px] uppercase tracking-widest px-3 py-1 rounded-full font-mono">
                paling populer
              </div>

              <div className="space-y-1">
                <h4 className="text-lg font-black text-cyan-400 uppercase tracking-widest leading-none font-mono">Platinum Premium</h4>
                <p className="text-xs text-cyan-500/80 font-bold">Paket Kunci Sukses UTBK 2026</p>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-black text-white font-mono">Rp49.000</span>
                <span className="text-xs text-slate-400 font-bold line-through">Rp199.000</span>
                <span className="text-[10px] text-emerald-400 font-black uppercase font-mono">Hemat 75%</span>
              </div>

              <div className="space-y-3 pt-4 border-t border-cyan-500/20 text-xs text-slate-200">
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                  <span><strong>Akses Tanpa Batas</strong> Semua Simulasi CBT</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                  <span>Skoring IRT BP3 & Kelemahan Analitik Real-Time</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                  <span>Komparasi Passing Grade Masuk PTN Impian</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                  <span>Tanya Rumus AI Tutor Tanpa Limitasi Harian</span>
                </div>
                <div className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                  <span>Bank Salah / Buku Saku Akumulasi Otomatis</span>
                </div>
              </div>

              <button 
                id="btn-pricing-premium"
                onClick={currentUser ? onEnterApp : () => onOpenAuth(true)}
                className="w-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-3.5 rounded-xl transition-all hover:scale-[1.02] cursor-pointer text-center shadow-lg shadow-cyan-500/20"
              >
                Metode Bayar QRIS / VA — Upgrade Sekarang
              </button>
            </div>

          </div>
        </div>
      </section>

      {/* 9. FAQ SECTION Accordion */}
      <section id="faq-section" className="py-20 px-6 relative">
        <div className="max-w-7xl mx-auto space-y-12">
          
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span className="text-[11px] text-cyan-400 font-extrabold uppercase tracking-widest font-mono">CUSTOMER SERVICE</span>
            <h2 className="text-3xl font-black text-white tracking-tight">Pertanyaan yang Sering Diajukan</h2>
            <p className="text-slate-400 text-xs">
              Segala jawaban yang Anda perlukan untuk meyakinkan langkah persiapan UTBK.
            </p>
          </div>

          <div className="max-w-3xl mx-auto space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={`faq-${i}`}
                className="border border-sky-950/60 bg-[#0a1122]/60 rounded-2xl overflow-hidden transition-all"
              >
                <button
                  onClick={() => setActiveFAQIndex(activeFAQIndex === i ? null : i)}
                  className="w-full px-6 py-4.5 text-left flex items-center justify-between font-black text-xs md:text-sm text-slate-100 hover:text-cyan-400 transition-all cursor-pointer"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={`w-4 h-4 text-slate-500 transition-transform duration-300 ${activeFAQIndex === i ? 'rotate-180 text-cyan-400' : ''}`} />
                </button>
                <AnimatePresence initial={false}>
                  {activeFAQIndex === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className="px-6 pb-5 pt-1 text-xs text-slate-400 leading-relaxed border-t border-sky-950/20">
                        {faq.a}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

        </div>
      </section>

      {/* 10. FINAL CTA BEFORE EXIT */}
      <section id="final-cta-section" className="py-24 px-6 relative overflow-hidden bg-gradient-to-b from-transparent to-[#0c1426]/70">
        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-cyan-500/20 to-transparent" />
        
        <div className="max-w-4xl mx-auto text-center space-y-8 relative z-10">
          <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mx-auto">
            <GraduationCap className="w-7 h-7" />
          </div>

          <div className="space-y-3.5">
            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">Mulai Persiapan UTBK Sekarang juga</h2>
            <p className="text-slate-400 text-xs md:text-sm max-w-xl mx-auto leading-relaxed">
              Bergabunglah dengan ribuan siswa berprestasi lainnya yang telah meningkatkan kemampuan kognitif & merebut kampus impian bersama UTBKPro.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-3.5 max-w-sm mx-auto">
            <button
              id="btn-final-register"
              onClick={currentUser ? onEnterApp : () => onOpenAuth(true)}
              className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs py-4 px-8 rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/15"
            >
              {currentUser ? 'Masuk ke Dashboard' : 'Daftar Gratis sekarang'} <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
            <button
              id="btn-final-dashboard"
              onClick={onEnterApp}
              className="bg-[#0c1426] hover:bg-[#101b35] border border-sky-900 text-slate-300 hover:text-white font-extrabold text-xs py-4 px-6 rounded-2xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              Coba Mode Demo <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            </button>
          </div>
        </div>
      </section>

      {/* 11. FOOTER SECTION */}
      <footer id="landing-footer" className="bg-[#050810] border-t border-sky-950/40 py-12 px-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8 text-left pb-10">
          
          <div className="space-y-4">
            <div className="flex items-center">
              <UtbkProLogoFull size={32} layout="horizontal" theme="dark" />
            </div>
            <p className="text-[11px] text-slate-500 leading-relaxed max-w-sm">
              Simulator UTBK-SNBT Premium berbasis skoring Item Response Theory (IRT) yang terintegrasi secara modular dengan Supabase database system.
            </p>
          </div>

          <div className="space-y-3.5">
            <h5 className="text-[11px] font-black text-cyan-400 uppercase tracking-widest font-mono">Layanan CBT</h5>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><button onClick={onEnterApp} className="hover:text-cyan-400 block p-0 bg-transparent text-left cursor-pointer">Simulasi Tryout TPS</button></li>
              <li><button onClick={onEnterApp} className="hover:text-cyan-400 block p-0 bg-transparent text-left cursor-pointer">Rasionalisasi Prodi Kampus</button></li>
              <li><button onClick={onEnterApp} className="hover:text-cyan-400 block p-0 bg-transparent text-left cursor-pointer">Tanya AI Tutor</button></li>
              <li><button onClick={onEnterApp} className="hover:text-cyan-400 block p-0 bg-transparent text-left cursor-pointer">Buku Catatan Saku</button></li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h5 className="text-[11px] font-black text-cyan-400 uppercase tracking-widest font-mono">Navigasi</h5>
            <ul className="space-y-2 text-[11px] text-slate-400">
              <li><a href="#hero-section" className="hover:text-cyan-400">Tentang Kami</a></li>
              <li><a href="#problem-solution-section" className="hover:text-cyan-400">Studi Kasus</a></li>
              <li><a href="#features-section" className="hover:text-cyan-400">Fitur Utama</a></li>
              <li><a href="#pricing-section" className="hover:text-cyan-400">Paket Harga</a></li>
            </ul>
          </div>

          <div className="space-y-3.5">
            <h5 className="text-[11px] font-black text-cyan-400 uppercase tracking-widest font-mono">Kontak Kami</h5>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Email: support@utbkpro.id<br />
              Telp: +62 821-4567-8901<br />
              Waktu Server: 2026 UTC
            </p>
            <div className="flex gap-2.5 pt-2">
              <span className="text-[10px] bg-sky-950/40 hover:bg-sky-900 border border-sky-950 hover:border-cyan-500/30 text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg font-mono cursor-pointer transition-all">Instagram</span>
              <span className="text-[10px] bg-sky-950/40 hover:bg-sky-900 border border-sky-950 hover:border-cyan-500/30 text-slate-400 hover:text-white px-2.5 py-1.5 rounded-lg font-mono cursor-pointer transition-all">YouTube</span>
            </div>
          </div>

        </div>

        <div className="max-w-7xl mx-auto pt-8 border-t border-sky-950/30 flex flex-col sm:flex-row items-center justify-between gap-4 text-center">
          <p className="text-[10px] text-slate-500 font-medium">
            &copy; 2026 UTBKPro Indonesia. All rights reserved. Hubungi customer-service kami jika mengalami kendala transaksi.
          </p>
          <div className="flex gap-4 text-[10px] text-slate-500 font-bold font-mono uppercase tracking-wider">
            <span>KEBIJAKAN PRIVASI</span>
            <span>SYARAT & KETENTUAN</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
