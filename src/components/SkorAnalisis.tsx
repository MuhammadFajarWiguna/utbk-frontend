import React from 'react';
import { 
  TrendingUp, 
  Target, 
  MapPin, 
  Sparkles, 
  Clock, 
  Grid,
  Zap,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { TryoutSession, UniversityMajor } from '../types';

interface SkorAnalisisProps {
  history: TryoutSession[];
}

export default function SkorAnalisis({ history }: SkorAnalisisProps) {
  // Mock benchmark goals for high fidelity representation
  const targetUnivs: UniversityMajor[] = [
    {
      id: "u_1",
      universityName: "STEI - Institut Teknologi Bandung (ITB)",
      majorName: "Sekolah Teknik Elektro & Informatika",
      degree: "S1",
      category: "Saintek",
      capacity: 120,
      applicants: 1540,
      passingScoreTarget: 730,
      tightnessPercentage: 7.8
    },
    {
      id: "u_2",
      universityName: "Universitas Indonesia (UI)",
      majorName: "Pendidikan Dokter (Fakultas Kedokteran)",
      degree: "S1",
      category: "Saintek",
      capacity: 90,
      applicants: 2350,
      passingScoreTarget: 750,
      tightnessPercentage: 3.8
    },
    {
      id: "u_3",
      universityName: "Universitas Gadjah Mada (UGM)",
      majorName: "Hukum",
      degree: "S1",
      category: "Soshum",
      capacity: 150,
      applicants: 1980,
      passingScoreTarget: 660,
      tightnessPercentage: 7.5
    },
    {
      id: "u_4",
      universityName: "Universitas Padjadjaran (Unpad)",
      majorName: "Ilmu Komunikasi",
      degree: "S1",
      category: "Soshum",
      capacity: 80,
      applicants: 2450,
      passingScoreTarget: 650,
      tightnessPercentage: 3.2
    }
  ];

  // Default initial sessions to seed the graph nicely
  const defaultHistory: TryoutSession[] = [
    { id: '1', subjectName: 'TPS Skolastik', totalQuestions: 15, score: 480, timestamp: '12 Mei', status: 'Completed' },
    { id: '2', subjectName: 'Literasi Bahasa', totalQuestions: 15, score: 550, timestamp: '15 Mei', status: 'Completed' },
    { id: '3', subjectName: 'Penalaran MTK', totalQuestions: 15, score: 620, timestamp: '18 Mei', status: 'Completed' },
  ];

  const actualHistory = history.length > 0 ? history : defaultHistory;
  
  // Calculate average scores
  const totalScoresSum = actualHistory.reduce((sum, item) => sum + item.score, 0);
  const averageScore = Math.round(totalScoresSum / actualHistory.length);

  // SVG Chart sizing
  const width = 500;
  const height = 180;
  const padding = 30;

  // Chart coordinates calculation
  const getPointsStr = () => {
    if (actualHistory.length === 0) return '';
    const xStep = (width - padding * 2) / Math.max(1, actualHistory.length - 1);
    const scoreRange = 500; // From 400 to 900
    
    return actualHistory.map((item, index) => {
      const x = padding + index * xStep;
      const scoreClamped = Math.max(400, Math.min(900, item.score));
      const percentage = (scoreClamped - 400) / scoreRange;
      const y = height - padding - percentage * (height - padding * 2);
      return `${x},${y}`;
    }).join(' ');
  };

  const points = getPointsStr();

  return (
    <div className="space-y-6 text-left">
      
      {/* Top info and stats panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" /> Analisis Statistik & Peluang Kelulusan
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Visualisasi riwayat pengerjaan soal dan rasio kelayakan nilai terhadap target kampus dambaan.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Side: Trends Line Graph in Custom SVG */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
          <div className="flex items-center justify-between border-b border-sky-950/50 pb-2">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-cyan-400" /> Tren Kenaikan Skor UTBK
            </h3>
            <span className="text-[10px] text-cyan-300 font-bold bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-500/10">
              IRT-Scale Evaluator
            </span>
          </div>

          <div className="relative w-full overflow-hidden pt-2">
            
            {/* Custom Interactive SVG Line Plot graph */}
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto drop-shadow-[0_0_12px_rgba(34,211,238,0.1)]">
              {/* Grid Lines */}
              <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#1e293b" strokeDasharray="3 3" />
              <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#1e293b" strokeDasharray="3 3" />
              <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#1e293b" />
              
              {/* Score text ticks */}
              <text x={padding - 5} y={padding + 4} fill="#64748b" fontSize="8" textAnchor="end">900</text>
              <text x={padding - 5} y={height / 2 + 3} fill="#64748b" fontSize="8" textAnchor="end">650</text>
              <text x={padding - 5} y={height - padding + 3} fill="#64748b" fontSize="8" textAnchor="end">400</text>
              
              {/* Points plot line */}
              {points && (
                <>
                  <polyline
                    fill="none"
                    stroke="#09f"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={points}
                    className="stroke-cyan-400"
                  />
                  {/* Circle Dots on Points */}
                  {actualHistory.map((item, index) => {
                    const xStep = (width - padding * 2) / Math.max(1, actualHistory.length - 1);
                    const x = padding + index * xStep;
                    const scoreRange = 500;
                    const scoreClamped = Math.max(400, Math.min(900, item.score));
                    const percentage = (scoreClamped - 400) / scoreRange;
                    const y = height - padding - percentage * (height - padding * 2);
                    return (
                      <g key={item.id} className="group">
                        <circle
                          cx={x}
                          cy={y}
                          r="5.5"
                          className="fill-cyan-400 stroke-slate-950 stroke-[2.5] cursor-pointer hover:r-7 transition-all"
                        />
                        <text
                          x={x}
                          y={y - 12}
                          fill="#0df5d3"
                          fontSize="9"
                          fontWeight="bold"
                          textAnchor="middle"
                          className="font-mono bg-slate-950"
                        >
                          {item.score}
                        </text>
                      </g>
                    );
                  })}
                </>
              )}
            </svg>

            {/* X-axis labels */}
            <div className="flex justify-between px-[30px] mt-2 select-none">
              {actualHistory.map((item) => (
                <div key={item.id} className="text-[10px] text-slate-500 font-bold">
                  {item.timestamp}
                </div>
              ))}
            </div>
          </div>

          <div className="p-3 bg-slate-950/40 border border-sky-950 rounded-xl flex items-center justify-between text-xs">
            <span className="text-slate-400 font-semibold select-none flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-cyan-500" /> Rata-rata Skor Kamu:
            </span>
            <span className="text-cyan-400 font-mono font-black text-sm cyber-glow-cyan">{averageScore} Poin</span>
          </div>
        </div>

        {/* Right Side: Speed Stats & PTN recommendation meters */}
        <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-sky-950/50 pb-2">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" /> Analisis Kelayakan Kampus
              </h3>
            </div>

            <div className="space-y-3">
              <div className="p-3 bg-slate-950/40 border border-sky-950 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Kesiapan Rata-rata</span>
                <div className="flex items-baseline gap-1">
                  <span className="text-xl font-mono font-extrabold text-white">{averageScore}</span>
                  <span className="text-slate-500 text-[10px] font-semibold">/ 1000 Poin</span>
                </div>
              </div>

              <div className="p-3 bg-slate-950/40 border border-sky-950 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest block">Status Kelulusan</span>
                <span className={`text-xs font-extrabold flex items-center gap-1 mt-0.5 ${
                  averageScore >= 680 ? 'text-emerald-400' : averageScore >= 550 ? 'text-amber-400' : 'text-red-400'
                }`}>
                  {averageScore >= 650 ? (
                    <>
                      <CheckCircle className="w-4 h-4 text-emerald-400" /> Aman untuk PTN Kluster 2 & 3
                    </>
                  ) : (
                    <>
                      <AlertCircle className="w-4 h-4 text-amber-400 animate-pulse" /> Butuh belajar materi lebih tekun
                    </>
                  )}
                </span>
                <p className="text-[10px] text-slate-400 leading-relaxed pt-1 select-none">
                  Tingkatkan minimal 70 poin lagi untuk mendaftar prodi Kedokteran/STEI di PTN Kluster Utama (UI/ITB).
                </p>
              </div>
            </div>
          </div>

          <div className="p-3 bg-cyan-950/30 border border-cyan-500/15 rounded-xl flex items-center gap-2.5 text-[10px] text-emerald-300">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>Lakukan Tryout minimal 2 kali seminggu untuk memetakan dinamika grafik tren studi!</span>
          </div>
        </div>

      </div>

      {/* College Passing Benchmarks probability targets mapping section */}
      <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5 select-none">
          <MapPin className="w-4 h-4 text-cyan-400" /> Deteksi Probabilitas Pasing-Grade Jurusan Unggulan
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {targetUnivs.map((uv) => {
            const isPassing = averageScore >= uv.passingScoreTarget;
            const scoreGap = averageScore - uv.passingScoreTarget;
            
            return (
              <div key={uv.id} className="bg-slate-950/50 p-4 rounded-xl border border-sky-950/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] bg-slate-900 text-slate-300 font-extrabold px-1.5 py-0.5 rounded border border-sky-950 leading-none uppercase">
                      {uv.category}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold">Keketatan: {uv.tightnessPercentage}%</span>
                  </div>
                  
                  <div>
                    <h4 className="text-xs font-bold text-white">{uv.majorName}</h4>
                    <p className="text-[11px] text-slate-400 mt-0.5">{uv.universityName}</p>
                  </div>

                  <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold">
                    <span>Kapasitas: {uv.capacity} Kursi</span>
                    <span>Peminat: {uv.applicants} Siswa</span>
                  </div>
                </div>

                <div className="sm:text-right flex flex-row sm:flex-col items-center sm:items-end justify-between sm:justify-center gap-2">
                  <div>
                    <span className="text-[10px] text-slate-500 font-semibold block uppercase">Target Minimal</span>
                    <span className="text-xs font-mono font-black text-white">{uv.passingScoreTarget} Poin</span>
                  </div>

                  <span className={`px-2.5 py-1 text-[10px] font-extrabold uppercase rounded border ${
                    isPassing 
                      ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/15' 
                      : scoreGap >= -50
                        ? 'bg-yellow-950/40 text-yellow-400 border-yellow-500/15'
                        : 'bg-red-950/40 text-red-400 border-red-500/15'
                  }`}>
                    {isPassing ? 'Sangat Berpeluang' : scoreGap >= -50 ? 'Cukup Berpeluang' : 'Kurang Memenuhi'}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}
