import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Building2, 
  Sparkles, 
  Compass, 
  ChevronLeft, 
  ChevronRight, 
  GraduationCap, 
  Users, 
  BookOpen, 
  CheckCircle, 
  Award,
  BookMarked,
  Filter,
  ArrowRight,
  Info
} from 'lucide-react';

interface University {
  code: number;
  name: string;
  passers: number;
  kip: number;
  isTopFive: number;
  country: string;
  logo: string;
  location: string;
  latitude: number;
  longitude: number;
}

interface Program {
  code: number;
  name: string;
  passers: number;
  kip: number;
  isTopFive: number;
}

interface Student {
  name: string;
  npsn: string;
  schoolName: string;
  ptnName: string;
  programName: string;
}

interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
  pages: number;
}

export default function PilihJurusan() {
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'student-lookup'>('catalog');

  // Directory state
  const [searchQuery, setSearchQuery] = useState('');
  const [tempSearchQuery, setTempSearchQuery] = useState('');
  const [universities, setUniversities] = useState<University[]>([]);
  const [meta, setMeta] = useState<PaginationMeta | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // University details & prods
  const [selectedPtn, setSelectedPtn] = useState<University | null>(null);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoadingPrograms, setIsLoadingPrograms] = useState(false);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);

  // Program passers search
  const [passerSearchQuery, setPasserSearchQuery] = useState('');
  const [passers, setPassers] = useState<any[]>([]);
  const [passersMeta, setPassersMeta] = useState<any>(null);
  const [passersPage, setPassersPage] = useState(1);
  const [isLoadingPassers, setIsLoadingPassers] = useState(false);

  // Global Student lookup status
  const [globalStudentQuery, setGlobalStudentQuery] = useState('');
  const [globalStudents, setGlobalStudents] = useState<Student[]>([]);
  const [isGlobalLoading, setIsGlobalLoading] = useState(false);
  const [globalErrorMsg, setGlobalErrorMsg] = useState<string | null>(null);

  // Initial stats summary
  const [stats, setStats] = useState<any>(null);

  // Fetch initial general stats
  useEffect(() => {
    const fetchGeneralStats = async () => {
      try {
        const res = await fetch('/api/utbk/stats');
        if (res.ok) {
          const json = await res.json();
          if (json && json.data) {
            setStats(json.data);
          }
        }
      } catch (err) {
        console.error("Gagal menjaring data statistik utama:", err);
      }
    };
    fetchGeneralStats();
  }, []);

  // Fetch universities when page or search query changes
  useEffect(() => {
    const fetchUniversities = async () => {
      setIsLoading(true);
      setErrorMsg(null);
      try {
        const targetUrl = new URL('/api/utbk/universities', window.location.origin);
        targetUrl.searchParams.append('page', String(currentPage));
        targetUrl.searchParams.append('pageSize', '8');
        if (searchQuery) {
          targetUrl.searchParams.append('name', searchQuery);
        }

        const res = await fetch(targetUrl.toString());
        if (!res.ok) {
          throw new Error(`Error API server. Status: ${res.status}`);
        }
        const json = await res.json();
        setUniversities(json.data || []);
        setMeta(json.meta || null);
      } catch (err: any) {
        console.error("Gagal mendapatkan lis PTN:", err);
        setErrorMsg("Tidak dapat menghubungi server data UTBK. Silakan coba beberapa saat lagi.");
      } finally {
        setIsLoading(false);
      }
    };

    if (activeSubTab === 'catalog') {
      fetchUniversities();
    }
  }, [currentPage, searchQuery, activeSubTab]);

  // Fetch programs catalog of selected university
  const handleSelectUniversity = async (ptn: University) => {
    setSelectedPtn(ptn);
    setSelectedProgram(null);
    setPassers([]);
    setPasserSearchQuery('');
    setPrograms([]);
    setIsLoadingPrograms(true);
    try {
      const res = await fetch(`/api/utbk/universities/${ptn.code}/programs`);
      if (res.ok) {
        const json = await res.json();
        setPrograms(json.data || []);
      } else {
        throw new Error("Gagal mengambil jurusan.");
      }
    } catch (err) {
      console.error("Gagal fetch programs:", err);
    } finally {
      setIsLoadingPrograms(false);
    }
  };

  // Fetch passers details when program selected
  const handleSelectProgram = async (prog: Program, pageNum = 1) => {
    setSelectedProgram(prog);
    setPassersPage(pageNum);
    setIsLoadingPassers(true);
    try {
      if (!selectedPtn) return;
      const targetUrl = new URL(`/api/utbk/universities/${selectedPtn.code}/programs/${prog.code}/passers`, window.location.origin);
      targetUrl.searchParams.append('page', String(pageNum));
      targetUrl.searchParams.append('pageSize', '10');
      if (passerSearchQuery) {
        targetUrl.searchParams.append('name', passerSearchQuery);
      }

      const res = await fetch(targetUrl.toString());
      if (res.ok) {
        const json = await res.json();
        setPassers(json.data || []);
        setPassersMeta(json.meta || null);
      }
    } catch (err) {
      console.error("Gagal fetch passers list:", err);
    } finally {
      setIsLoadingPassers(false);
    }
  };

  // Trigger passer query search
  const handlePassersSearchKeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedProgram) {
      handleSelectProgram(selectedProgram, 1);
    }
  };

  // Trigger search globally
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage(1);
    setSearchQuery(tempSearchQuery);
  };

  // Reset core filters
  const handleResetSearch = () => {
    setTempSearchQuery('');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Global student record lookups
  const handleGlobalLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalStudentQuery || globalStudentQuery.trim().length < 3) {
      setGlobalErrorMsg("Ketik minimal 3 karakter nama untuk melakukan pencarian.");
      return;
    }

    setIsGlobalLoading(true);
    setGlobalErrorMsg(null);
    setGlobalStudents([]);

    try {
      const res = await fetch(`/api/utbk/students?name=${encodeURIComponent(globalStudentQuery.trim())}`);
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Gagal mencari nama siswa.");
      }
      setGlobalStudents(json.data || []);
      if ((json.data || []).length === 0) {
        setGlobalErrorMsg("Tidak ada siswa lolos UTBK 2025 yang cocok dengan nama tersebut.");
      }
    } catch (err: any) {
      console.error("Gagal lookup global siswa:", err);
      setGlobalErrorMsg(err.message || "Gagal memproses data. Silakan persempit pencarian.");
    } finally {
      setIsGlobalLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Search Header layout banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Compass className="w-5 h-5 text-cyan-400" /> Pusat Data Rill & Katalog Keketatan UTBK 2025
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Data validasi rill kelulusan peserta, kuota daya tampung, dan histori kelulusan SNBT.
          </p>
        </div>

        {/* Dynamic header options */}
        <div className="flex bg-slate-950 p-1.5 rounded-xl border border-sky-950">
          <button 
            onClick={() => { setActiveSubTab('catalog'); setSelectedPtn(null); }}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSubTab === 'catalog' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            Katalog Kampus & Prodi
          </button>
          <button 
            onClick={() => setActiveSubTab('student-lookup')}
            className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${activeSubTab === 'student-lookup' ? 'bg-cyan-500 text-slate-950 font-black' : 'text-slate-400 hover:text-white'}`}
          >
            Pencarian Siswa Lolos
          </button>
        </div>
      </div>

      {/* Dashboard General Stats Counter Cards */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900/30 p-4 rounded-xl border border-sky-900/10">
            <span className="text-[10px] text-slate-500 block uppercase font-bold tracking-wider">Total Pendaftar UTBK</span>
            <span className="text-lg font-black text-white mt-1 block">{(stats.totalRegistrants || 860976).toLocaleString('id-ID')}</span>
          </div>
          <div className="bg-slate-900/30 p-4 rounded-xl border border-sky-900/10">
            <span className="text-[10px] text-cyan-400 block uppercase font-bold tracking-wider">Peserta Lolos</span>
            <span className="text-lg font-black text-cyan-300 mt-1 block">{(stats.totalPassers || 253421).toLocaleString('id-ID')}</span>
          </div>
          <div className="bg-slate-900/30 p-4 rounded-xl border border-sky-900/10">
            <span className="text-[10px] text-red-400 block uppercase font-bold tracking-wider">Belum Berhasil</span>
            <span className="text-lg font-black text-slate-400 mt-1 block">{(stats.totalFailures || 607555).toLocaleString('id-ID')}</span>
          </div>
          <div className="bg-slate-900/30 p-4 rounded-xl border border-sky-900/10">
            <span className="text-[10px] text-yellow-500 block uppercase font-bold tracking-wider">Peserta Subsidi KIP-K</span>
            <span className="text-lg font-black text-yellow-400 mt-1 block">{(stats.kipParticipant || 251490).toLocaleString('id-ID')}</span>
          </div>
        </div>
      )}

      {/* RENDER TAB 1: CAMPUS DIRECTORY & DISCOVERY */}
      {activeSubTab === 'catalog' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Universities List Column */}
          <div className="lg:col-span-1 space-y-4">
            <div className="bg-slate-900/40 border border-sky-900/20 p-4 rounded-2xl space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>Daftar Kampus PTN ({meta?.total || 145})</span>
                <span className="text-[10px] text-cyan-400 transform scale-90">Live Connection</span>
              </h3>

              {/* Keyword Search form */}
              <form onSubmit={handleSearchSubmit} className="relative">
                <Search className="absolute left-3 top-3 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Cari universitas (misal: Surabaya)..."
                  className="w-full pl-9 pr-8 py-2 bg-slate-950/80 border border-sky-955 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 font-semibold"
                  value={tempSearchQuery}
                  onChange={(e) => setTempSearchQuery(e.target.value)}
                />
                {searchQuery && (
                  <button 
                    type="button" 
                    onClick={handleResetSearch}
                    className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-white font-extrabold"
                  >
                    ✕
                  </button>
                )}
              </form>

              {/* PTN List Grid */}
              <div className="space-y-2.5 pt-1.5">
                {isLoading ? (
                  <div className="text-center py-10">
                    <div className="animate-spin rounded-full h-5 w-5 border-2 border-cyan-400 border-t-transparent mx-auto"></div>
                    <p className="text-slate-500 text-[11px] mt-2">Membuka database pusat...</p>
                  </div>
                ) : errorMsg ? (
                  <div className="p-3 bg-red-950/20 border border-red-500/10 text-red-400 text-xs rounded-lg">
                    {errorMsg}
                  </div>
                ) : universities.length === 0 ? (
                  <div className="text-center py-10 text-slate-500 text-xs block">
                    Tidak ditemukan universitas dengan nama tersebut.
                  </div>
                ) : (
                  universities.map((ptn) => (
                    <button
                      key={ptn.code}
                      onClick={() => handleSelectUniversity(ptn)}
                      className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                        selectedPtn?.code === ptn.code 
                          ? 'bg-cyan-950/30 border-cyan-500/50 shadow-sm shadow-cyan-500/5' 
                          : 'bg-slate-950/50 border-sky-950 hover:bg-slate-900/60 hover:border-sky-900/40'
                      }`}
                    >
                      {ptn.logo ? (
                        <img 
                          src={ptn.logo} 
                          alt="Logo" 
                          className="w-8 h-8 rounded-lg object-contain bg-slate-900 p-1 border border-slate-800 shrink-0"
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            (e.target as any).src = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop';
                          }}
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-sky-950 border border-cyan-500/15 flex items-center justify-center font-bold text-xs text-cyan-400 shrink-0">
                          {ptn.name.charAt(0)}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-extrabold text-white truncate">{ptn.name}</h4>
                        <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5 font-semibold">
                          <span className="truncate max-w-[100px] flex items-center gap-0.5">
                            <MapPin className="w-3 h-3 text-slate-500" /> {ptn.location || "Indonesia"}
                          </span>
                          <span>•</span>
                          <span className="text-cyan-400">{ptn.passers.toLocaleString('id-ID')} Lolos</span>
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>

              {/* Pagination controls */}
              {meta && meta.pages > 1 && (
                <div className="flex items-center justify-between border-t border-sky-950 pt-3 text-[11px] text-slate-400 select-none">
                  <span>Hal {meta.page} dari {meta.pages}</span>
                  <div className="flex gap-1.5">
                    <button
                      disabled={currentPage <= 1}
                      onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                      className="p-1 px-2 rounded bg-slate-950 hover:bg-slate-900 border border-sky-950 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" />
                    </button>
                    <button
                      disabled={currentPage >= meta.pages}
                      onClick={() => setCurrentPage(p => Math.min(meta.pages, p + 1))}
                      className="p-1 px-2 rounded bg-slate-950 hover:bg-slate-900 border border-sky-950 disabled:opacity-30 disabled:pointer-events-none"
                    >
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Column details list */}
          <div className="lg:col-span-2 space-y-4">
            
            {selectedPtn ? (
              <div className="bg-slate-900/40 border border-sky-900/25 p-5 rounded-2xl space-y-5">
                
                {/* University Head detail cards */}
                <div className="flex flex-col sm:flex-row gap-4 items-start pb-4 border-b border-sky-950 justify-between">
                  <div className="flex items-center gap-3.5 min-w-0">
                    {selectedPtn.logo ? (
                      <img 
                        src={selectedPtn.logo} 
                        alt="Logo" 
                        className="w-12 h-12 rounded-xl object-contain bg-slate-950 p-1.5 border border-sky-900/40 shrink-0" 
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as any).src = 'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?w=100&auto=format&fit=crop';
                        }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-sky-950/60 border border-cyan-500/20 flex items-center justify-center font-bold text-lg text-cyan-400 shrink-0">
                        {selectedPtn.name.charAt(0)}
                      </div>
                    )}
                    <div className="min-w-0">
                      <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-500/20 px-2 py-0.5 rounded font-extrabold tracking-wider">
                        KODE PTN: {selectedPtn.code}
                      </span>
                      <h2 className="text-base font-black text-white mt-1 truncate">{selectedPtn.name}</h2>
                      <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5 font-semibold">
                        <MapPin className="w-3.5 h-3.5 text-cyan-400" /> {selectedPtn.location}, Indonesia
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2.5 bg-slate-950/40 p-3 rounded-xl border border-sky-950/60 shrink-0 text-center">
                    <div>
                      <span className="text-[10px] text-slate-500 block font-semibold">Kuota Akhir Lolos</span>
                      <span className="text-sm font-black text-cyan-400 mt-0.5 block">{selectedPtn.passers.toLocaleString('id-ID')}</span>
                    </div>
                    <div className="border-l border-sky-950/60 pl-3">
                      <span className="text-[10px] text-slate-500 block font-semibold">Subsidi KIP-K</span>
                      <span className="text-sm font-black text-yellow-400 mt-0.5 block">{selectedPtn.kip.toLocaleString('id-ID')}</span>
                    </div>
                  </div>
                </div>

                {/* Majors Grid Title */}
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <GraduationCap className="w-4 h-4 text-cyan-400" /> Daftar Program Studi Peminatan ({programs.length})
                    </h3>
                    {selectedPtn.isTopFive === 1 && (
                      <span className="text-[9px] bg-yellow-500/10 border border-yellow-500/30 text-yellow-500 px-2 py-0.5 rounded-full font-bold">
                        ★ TOP 5 KAMPUS POPULER
                      </span>
                    )}
                  </div>

                  {isLoadingPrograms ? (
                    <div className="text-center py-20 bg-slate-950/30 border border-sky-950 rounded-xl">
                      <div className="animate-spin rounded-full h-6 w-6 border-2 border-cyan-400 border-t-transparent mx-auto"></div>
                      <p className="text-slate-500 text-xs mt-2 font-semibold">Menarik daftar program studi pilihan...</p>
                    </div>
                  ) : programs.length === 0 ? (
                    <div className="text-center py-20 bg-slate-950/30 border border-sky-950 rounded-xl text-slate-500 text-xs">
                      Tidak ada program studi yang terdaftar untuk kampus ini.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
                      {programs.map((prog) => (
                        <button
                          key={prog.code}
                          onClick={() => handleSelectProgram(prog, 1)}
                          className={`p-3.5 rounded-xl border text-left flex flex-col justify-between transition-all ${
                            selectedProgram?.code === prog.code 
                              ? 'bg-cyan-950/20 border-cyan-500/40 shadow-sm' 
                              : 'bg-slate-950/30 border-sky-950 hover:bg-slate-900/30 hover:border-sky-900/40'
                          }`}
                        >
                          <div>
                            <span className="text-[9px] text-slate-500 font-mono block font-bold">KODE: {prog.code}</span>
                            <span className="text-xs font-extrabold text-white mt-1 block leading-tight">{prog.name}</span>
                          </div>

                          <div className="flex items-center justify-between border-t border-sky-950/60 pt-2.5 mt-3 text-[10px] select-none">
                            <span className="text-slate-400 font-medium">Lolos: <strong className="text-white">{prog.passers}</strong></span>
                            <span className="text-slate-400 font-medium font-mono">KIP-K: <strong className="text-yellow-400">{prog.kip}</strong></span>
                            <span className="text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-0.5 cursor-pointer">
                              Detail <ArrowRight className="w-3 h-3" />
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Sub-drill: Passers list for selected program in that university */}
                {selectedProgram && (
                  <div className="bg-slate-950/50 p-4 rounded-xl border border-sky-900/20 space-y-3 pt-4 border-t-2 border-t-cyan-500 mt-5">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2 border-b border-sky-950 pb-2.5">
                      <div>
                        <span className="text-[9px] text-cyan-400 uppercase font-black tracking-widest block">DATA DETAIL SISWA LOLOS:</span>
                        <h4 className="text-xs font-black text-white mt-0.5">{selectedProgram.name}</h4>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono">Penyaring: Angkatan 2025</span>
                    </div>

                    <form onSubmit={handlePassersSearchKeySubmit} className="flex gap-2 max-w-sm">
                      <input
                        type="text"
                        placeholder="Cari nama siswa di kelas ini..."
                        className="flex-1 px-3 py-1.5 bg-slate-950 border border-sky-955 rounded-lg text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 placeholder-slate-600 font-semibold"
                        value={passerSearchQuery}
                        onChange={(e) => setPasserSearchQuery(e.target.value)}
                      />
                      <button
                        type="submit"
                        className="px-3 bg-cyan-500 hover:bg-cyan-600 active:transform active:scale-95 text-xs text-slate-950 font-black rounded-lg transition-all"
                      >
                        Cari
                      </button>
                    </form>

                    {isLoadingPassers ? (
                      <div className="text-center py-8">
                        <div className="animate-spin rounded-full h-4 h-4 border-2 border-cyan-400 border-t-transparent mx-auto"></div>
                      </div>
                    ) : passers.length === 0 ? (
                      <p className="text-[11px] text-slate-500 text-center py-4">Tidak ada record siswa lolos yang cocok.</p>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-[11px] text-slate-300">
                          <thead>
                            <tr className="border-b border-sky-950 text-slate-500 font-black">
                              <th className="py-2">No</th>
                              <th className="py-2">Nama Siswa</th>
                              <th className="py-2">NPSN</th>
                              <th className="py-2">Sekolah Asal</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-sky-950/30">
                            {passers.map((st, i) => (
                              <tr key={i} className="hover:bg-slate-900/20">
                                <td className="py-2.5 text-slate-500 font-bold">{((passersPage - 1) * 10) + i + 1}</td>
                                <td className="py-2.5 text-white font-black">{st.name}</td>
                                <td className="py-2.5 text-slate-400 font-mono">{st.npsn || "-"}</td>
                                <td className="py-2.5 text-slate-400 truncate max-w-[150px]">{st.schoolName || "-"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}

                    {/* Passers pagination */}
                    {passersMeta && passersMeta.pages > 1 && (
                      <div className="flex items-center justify-between border-t border-sky-955/30 pt-2.5 text-[10px] text-slate-500">
                        <span>Halaman {passersMeta.page} dari {passersMeta.pages}</span>
                        <div className="flex gap-1">
                          <button
                            disabled={passersPage <= 1}
                            onClick={() => handleSelectProgram(selectedProgram, passersPage - 1)}
                            className="p-1 px-1.5 bg-slate-950 border border-sky-950 rounded disabled:opacity-30 disabled:pointer-events-none"
                          >
                            Prev
                          </button>
                          <button
                            disabled={passersPage >= passersMeta.pages}
                            onClick={() => handleSelectProgram(selectedProgram, passersPage + 1)}
                            className="p-1 px-1.5 bg-slate-950 border border-sky-950 rounded disabled:opacity-30 disabled:pointer-events-none"
                          >
                            Next
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            ) : (
              <div className="text-center py-24 bg-slate-900/10 border border-dashed border-sky-900/20 rounded-2xl flex flex-col items-center justify-center">
                <Compass className="w-12 h-12 text-slate-700 mx-auto animate-pulse mb-3" />
                <h4 className="text-white text-sm font-bold">Harap Pilih Universitas Terlebih Dahulu</h4>
                <p className="text-slate-500 text-xs mt-1.5 max-w-sm">
                  Klik salah satu nama universitas PTN di sebelah kiri untuk menelusuri katalog program studi, kuota, daya keketatan, serta list data kelulusan.
                </p>
              </div>
            )}

          </div>

        </div>
      )}

      {/* RENDER TAB 2: GLOBAL STUDENT LOOKUP DIRECTORY */}
      {activeSubTab === 'student-lookup' && (
        <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-6">
          <div>
            <h3 className="text-sm font-black text-white flex items-center gap-2">
              <Users className="w-5 h-5 text-cyan-400" /> Direktori Siswa Lolos UTBK 2025 (Nasional)
            </h3>
            <p className="text-slate-400 text-xs mt-1 leading-relaxed">
              Fasilitas dumper pelacakan rekor siswa. Kamu bisa melakukan pencarian silang nama kawan lama, kawan sekelas atau saingan untuk melihat prodi & kampus PTN target kelulusannya secara sah.
            </p>
          </div>

          {/* Search bar lookup */}
          <form onSubmit={handleGlobalLookupSubmit} className="flex flex-col sm:flex-row gap-3 max-w-xl">
            <div className="relative flex-1">
              <Search className="absolute left-3.5 top-3.5 w-4.5 h-4.5 text-slate-500" />
              <input
                type="text"
                placeholder="Masukkan nama lengkap siswa asli (contoh: 'Andi Pratama')..."
                className="w-full pl-10 pr-4 py-3 bg-slate-950 border border-sky-955 rounded-xl text-xs text-white focus:outline-none focus:ring-1 focus:ring-cyan-500 placeholder-slate-600 font-bold"
                value={globalStudentQuery}
                onChange={(e) => setGlobalStudentQuery(e.target.value)}
              />
            </div>
            <button
              type="submit"
              disabled={isGlobalLoading}
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-50 text-xs text-slate-950 font-black rounded-xl transition-all shadow hover:shadow-cyan-500/10 active:transform active:scale-95 shrink-0"
            >
              Cari Siswa Lolos
            </button>
          </form>

          {/* Prompt info length warning */}
          <div className="flex bg-sky-950/20 px-4 py-3.5 rounded-xl border border-sky-900/20 gap-3 text-xs text-slate-400 items-start leading-relaxed max-w-xl">
            <Info className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-[11px]">
              <strong>Peraturan Query Pencarian:</strong> Untuk menghindari overload pemindahan query records data nasional yang massif, database membatasi input pencarian minimal <strong>3 karakter huruf</strong>. Gunakan nama lengkap yang unik agar hasil lebih presisi.
            </p>
          </div>

          {/* Results grid list */}
          <div className="pt-2">
            {isGlobalLoading ? (
              <div className="text-center py-20 bg-slate-950/30 border border-sky-950 rounded-2xl">
                <div className="animate-spin rounded-full h-8 w-8 border-3 border-cyan-400 border-t-transparent mx-auto"></div>
                <p className="text-slate-500 text-xs mt-3 font-bold">Menghubungkan ke server dumper records...</p>
              </div>
            ) : globalErrorMsg ? (
              <div className="p-5 text-center bg-slate-950/20 border border-sky-950 rounded-xl space-y-1">
                <p className="text-xs text-slate-400 font-extrabold">{globalErrorMsg}</p>
              </div>
            ) : globalStudents.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between border-b border-sky-950 pb-2">
                  <span className="text-[11px] text-slate-500 font-extrabold uppercase">Ditemukan {globalStudents.length} Record Siswa</span>
                  <span className="text-[10px] text-cyan-400 font-mono">Tahun Sinkronisasi: 2025</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {globalStudents.slice(0, 100).map((st, idx) => (
                    <div key={idx} className="bg-slate-950/50 p-4 rounded-xl border border-sky-900/15 relative overflow-hidden group">
                      {/* Accent corner bar */}
                      <span className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-500 group-hover:bg-cyan-400 transition-all" />

                      <div className="pl-2 space-y-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <h4 className="text-sm font-black text-white">{st.name}</h4>
                            <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">NPSN: {st.npsn || "-"}</span>
                          </div>
                          <span className="text-[9px] bg-cyan-950 text-cyan-400 border border-cyan-500/15 px-2 py-0.5 rounded font-bold uppercase">
                            LOLOS UTBK
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-3 text-[10px] pt-2 border-t border-sky-950/50">
                          <div>
                            <span className="text-slate-500 block">Diterima di Kampus:</span>
                            <span className="text-white font-extrabold mt-0.5 block leading-normal">{st.ptnName}</span>
                          </div>
                          <div>
                            <span className="text-cyan-400 block">Diterima di Jurusan:</span>
                            <span className="text-cyan-300 font-extrabold mt-0.5 block leading-normal">{st.programName}</span>
                          </div>
                        </div>

                        {st.schoolName && (
                          <div className="text-[9px] text-slate-500 font-medium select-none pt-1">
                            Asal SMA/MA: {st.schoolName}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-center py-16 bg-slate-900/10 border border-sky-950 rounded-2xl">
                <Users className="w-10 h-10 text-slate-700 mx-auto animate-pulse mb-2.5" />
                <h4 className="text-white text-xs font-black">Mulai Pencarian Siswa</h4>
                <p className="text-slate-500 text-[11px] mt-1 max-w-xs mx-auto">
                  Ketik nama kawan atau saingan kamu diatas untuk melakukan pengecekan real-time status kelulusannya.
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
