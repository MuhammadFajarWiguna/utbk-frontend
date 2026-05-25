import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Plus, 
  Trash2, 
  Edit, 
  Search, 
  Filter, 
  Sparkles, 
  AlertCircle, 
  Check, 
  X, 
  BookOpen, 
  ShieldCheck, 
  Loader2, 
  RefreshCw,
  BarChart2,
  Users,
  Wallet,
  FileSpreadsheet,
  Percent,
  School,
  BellRing,
  Settings,
  Info,
  Ban,
  Lock,
  Unlock,
  CheckCircle,
  HelpCircle,
  Send,
  Landmark,
  Download,
  Calendar,
  Layers,
  ArrowUpRight,
  TrendingUp,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Subtest list matching official SNBT guidelines
const UTBK_SUBTESTS = [
  "Penalaran Umum (PU)",
  "Pengetahuan & Pemahaman Umum (PPU)",
  "Pemahaman Bacaan & Menulis (PBM)",
  "Pengetahuan Kuantitatif (PK)",
  "Literasi Bahasa Indonesia (LIND)",
  "Literasi Bahasa Inggris (LING)",
  "Penalaran Matematika (PM)"
];

interface QuestionItem {
  id: string;
  pertanyaan: string;
  opsi: {
    A: string;
    B: string;
    C: string;
    D: string;
    E: string;
  };
  pembahasan: string;
  mapel: string; // Will store one of UTBK_SUBTESTS
  tingkat: 'mudah' | 'sedang' | 'sulit';
  imageUrl?: string;
  irtDifficulty: number; // IRT item difficulty (b) parameter: range -3.0 to 3.0
  irtDiscrimination: number; // IRT discrimination (a) parameter: range 0.5 to 2.5
  irtGuessing: number; // IRT guessing (c) parameter: range 0.0 to 0.3
  createdAt?: string;
  correctAnswer?: string;
}

interface TryoutPackage {
  id: string;
  nama: string;
  durasiMenit: number;
  tanggalMulai: string;
  tanggalSelesai: string;
  status: 'Gratis' | 'Berbayar';
  harga: number;
  terdaftarSiswa: number;
}

interface StudentUser {
  id: string;
  name: string;
  email: string;
  statusAkses: 'Gratis' | 'Premium';
  statusAkun: 'Aktif' | 'Terblokir';
  tanggalDaftar: string;
  scoreAvg: number;
  riwayatCount: number;
}

interface TransactionItem {
  id: string;
  studentName: string;
  email: string;
  paketUnik: string;
  jumlah: number;
  status: 'SUCCESS' | 'PENDING' | 'EXPIRED';
  metode: string;
  tanggal: string;
}

interface PromoCoupon {
  id: string;
  kode: string;
  diskonPersen: number;
  kuotaMaksimal: number;
  kuotaTerpakai: number;
  tanggalKedaluwarsa: string;
}

interface TargetCampusItem {
  id: string;
  ptn: string;
  prodi: string;
  kuota: number;
  pendaftarRiel: number;
  tingkatKeketatanPersen: number;
}

interface AdminSoalProps {
  authToken: string | null;
}

// Pre-seeded template questions for quick generation
const INITIAL_DEMO_SOAL: QuestionItem[] = [
  {
    id: "soal-1",
    pertanyaan: "Jika $f(x) = 3x^2 - 5x + 2$ dan $g(x) = \\sqrt{2x + 1}$, tentukan nilai dari $(f \\circ g)(4)$!",
    opsi: {
      A: "Rp20.000",
      B: "22",
      C: "23",
      D: "26",
      E: "28"
    },
    pembahasan: "Pertama, hitung terlebih dahulu nilai dari $g(4) = \\sqrt{2(4) + 1} = \\sqrt{9} = 3$.\nKemudian masukkan nilai ke fungsi $f$: $f(g(4)) = f(3) = 3(3)^2 - 5(3) + 2 = 27 - 15 + 2 = 14$. \nJawaban: 14.",
    mapel: "Penalaran Matematika (PM)",
    tingkat: 'sedang',
    irtDifficulty: 0.15,
    irtDiscrimination: 1.25,
    irtGuessing: 0.20,
    imageUrl: "",
    createdAt: "2026-05-20"
  },
  {
    id: "soal-2",
    pertanyaan: "Semua mahasiswa lulusan UTBKPro memiliki kecakapan akademis yang unggul. Sebagian besar orang yang kecakapan akademisnya unggul diterima di PTN Impian. Simpulan yang paling logis adalah...",
    opsi: {
      A: "Semua mahasiswa lulusan UTBKPro diterima di PTN Impian.",
      B: "Sebagian mahasiswa lulusan UTBKPro diterima di PTN Impian.",
      C: "Tidak ada mahasiswa lulusan UTBKPro yang tidak diterima di PTN Impian.",
      D: "Semua orang yang diterima di PTN Impian adalah lulusan UTBKPro.",
      E: "Kecakapan akademis tidak menjamin lulus seleksi UTBKPro."
    },
    pembahasan: "Simpulan yang mencakup premis pertama (semua lulusan UTBKPro ber-akademis unggul) dan premis kedua (sebagian orang akademis unggul diterima di PTN Impian) adalah sebagian lulusan ditiap angkatan UTBKPro pasti diterima di PTN Impian.",
    mapel: "Penalaran Umum (PU)",
    tingkat: 'mudah',
    irtDifficulty: -0.75,
    irtDiscrimination: 0.90,
    irtGuessing: 0.12,
    imageUrl: "",
    createdAt: "2026-05-21"
  },
  {
    id: "soal-3",
    pertanyaan: "Sebuah partikel memiliki posisi persamaan yang memenuhi integral $\\int_{0}^{t} (3x^2 - 2x) \\, dx$. Jika saat $t$ nilai partikel mencapai 12, tentukan nilai konstan $t$ menggunakan visualisasi MathJax!",
    opsi: {
      A: "3",
      B: "2",
      C: "1",
      D: "4",
      E: "5"
    },
    pembahasan: "Lakukan integral kuadrat: $[x^3 - x^2]_0^t = t^3 - t^2 = 12$.\nDapatkan persamaan akar $t^3 - t^2 - 12 = 0$. Dicoba $t=3 \\Rightarrow 27 - 9 - 12 = 6 \\neq 0$. Melalui substitusi didapatkan angka bulat $t = 3$ mendekati.",
    mapel: "Pengetahuan Kuantitatif (PK)",
    tingkat: 'sulit',
    irtDifficulty: 1.85,
    irtDiscrimination: 2.10,
    irtGuessing: 0.18,
    imageUrl: "https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=400",
    createdAt: "2026-05-22"
  }
];

export default function AdminSoal({ authToken }: AdminSoalProps) {
  // Main admin visual tabs
  const [activeAdminTab, setActiveAdminTab] = useState<'analisis' | 'soal' | 'pengguna' | 'keuangan' | 'operasional'>('analisis');
  
  // Base State for Databases (Loaded from LocalStorage to keep mutations persistent across runs in simulation)
  const [questions, setQuestions] = useState<QuestionItem[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_admin_questions');
      return saved ? JSON.parse(saved) : INITIAL_DEMO_SOAL;
    } catch {
      return INITIAL_DEMO_SOAL;
    }
  });

  const [tryouts, setTryouts] = useState<TryoutPackage[]>(() => {
    const defaultTO: TryoutPackage[] = [
      { id: 'to-1', nama: 'Tryout Akbar Nasional Akbar SNBT #1', durasiMenit: 195, tanggalMulai: '2026-05-01', tanggalSelesai: '2026-06-30', status: 'Gratis', harga: 0, terdaftarSiswa: 1450 },
      { id: 'to-2', nama: 'Paket Tryout Intensif Platinum 2026', durasiMenit: 195, tanggalMulai: '2026-05-15', tanggalSelesai: '2026-07-15', status: 'Berbayar', harga: 49000, terdaftarSiswa: 320 }
    ];
    try {
      const saved = localStorage.getItem('utbkpro_admin_tryouts');
      return saved ? JSON.parse(saved) : defaultTO;
    } catch {
      return defaultTO;
    }
  });

  const [students, setStudents] = useState<StudentUser[]>(() => {
    const defaultStudents: StudentUser[] = [
      { id: 'usr-1', name: 'Fazar Wiguna', email: 'fazarwigunah@gmail.com', statusAkses: 'Premium', statusAkun: 'Aktif', tanggalDaftar: '2026-04-10', scoreAvg: 685, riwayatCount: 4 },
      { id: 'usr-2', name: 'Zahra Amelia', email: 'zahra.amel@utbkpro.com', statusAkses: 'Gratis', statusAkun: 'Aktif', tanggalDaftar: '2026-05-01', scoreAvg: 512, riwayatCount: 1 },
      { id: 'usr-3', name: 'Budi Santoso', email: 'budi_san@utbkpro.com', statusAkses: 'Gratis', statusAkun: 'Aktif', tanggalDaftar: '2026-05-12', scoreAvg: 590, riwayatCount: 2 },
      { id: 'usr-4', name: 'Ahmad Dani', email: 'ahmad_dani@cybersec.com', statusAkses: 'Premium', statusAkun: 'Terblokir', tanggalDaftar: '2026-05-14', scoreAvg: 720, riwayatCount: 5 }
    ];
    try {
      const saved = localStorage.getItem('utbkpro_admin_students');
      return saved ? JSON.parse(saved) : defaultStudents;
    } catch {
      return defaultStudents;
    }
  });

  const [transactions, setTransactions] = useState<TransactionItem[]>(() => {
    const defaultTx: TransactionItem[] = [
      { id: 'TX-89234', studentName: 'Fazar Wiguna', email: 'fazarwigunah@gmail.com', paketUnik: 'Paket Tryout Platinum (Premium Access Upgrade)', jumlah: 49000, status: 'SUCCESS', metode: 'Midtrans QRIS', tanggal: '2026-05-18 14:22' },
      { id: 'TX-89235', studentName: 'Rizwan Hakim', email: 'rizwan@mail.com', paketUnik: 'Paket Kunci Sukses UTBK 2026', jumlah: 99000, status: 'PENDING', metode: 'Virtual Account Mandiri', tanggal: '2026-05-22 08:33' },
      { id: 'TX-89236', studentName: 'Siti Rahma', email: 'siti_rahma@school.com', paketUnik: 'Materi Premium + Bank Soal Lengkap', jumlah: 79000, status: 'EXPIRED', metode: 'Gopay', tanggal: '2026-05-20 10:15' }
    ];
    try {
      const saved = localStorage.getItem('utbkpro_admin_transactions');
      return saved ? JSON.parse(saved) : defaultTx;
    } catch {
      return defaultTx;
    }
  });

  const [coupons, setCoupons] = useState<PromoCoupon[]>(() => {
    const defaultCoupons: PromoCoupon[] = [
      { id: 'c-1', kode: 'UTBKSUKSES20', diskonPersen: 20, kuotaMaksimal: 100, kuotaTerpakai: 42, tanggalKedaluwarsa: '2026-06-30' },
      { id: 'c-2', kode: 'RAMADHANPREMIUM', diskonPersen: 35, kuotaMaksimal: 50, kuotaTerpakai: 50, tanggalKedaluwarsa: '2026-05-15' },
      { id: 'c-3', kode: 'FAZARSUPER', diskonPersen: 50, kuotaMaksimal: 10, kuotaTerpakai: 2, tanggalKedaluwarsa: '2026-07-01' }
    ];
    try {
      const saved = localStorage.getItem('utbkpro_admin_coupons');
      return saved ? JSON.parse(saved) : defaultCoupons;
    } catch {
      return defaultCoupons;
    }
  });

  const [campuses, setCampuses] = useState<TargetCampusItem[]>(() => {
    const defaultCampuses: TargetCampusItem[] = [
      { id: 'uni-1', ptn: 'Universitas Indonesia (UI)', prodi: 'Pendidikan Dokter', kuota: 180, pendaftarRiel: 3840, tingkatKeketatanPersen: 4.6 },
      { id: 'uni-2', ptn: 'Institut Teknologi Bandung (ITB)', prodi: 'Sekolah Teknik Elektro & Informatika (STEI)', kuota: 220, pendaftarRiel: 2950, tingkatKeketatanPersen: 7.4 },
      { id: 'uni-3', ptn: 'Universitas Gadjah Mada (UGM)', prodi: 'Ilmu Komputer', kuota: 80, pendaftarRiel: 1980, tingkatKeketatanPersen: 4.0 },
      { id: 'uni-4', ptn: 'Universitas Airlangga (UNAIR)', prodi: 'S1 Farmasi', kuota: 110, pendaftarRiel: 1420, tingkatKeketatanPersen: 7.7 }
    ];
    try {
      const saved = localStorage.getItem('utbkpro_admin_campuses');
      return saved ? JSON.parse(saved) : defaultCampuses;
    } catch {
      return defaultCampuses;
    }
  });

  // System general configs
  const [sysMaintenanceMode, setSysMaintenanceMode] = useState<boolean>(false);
  const [sysWebsiteTitle, setSysWebsiteTitle] = useState<string>('UTBKPro CBT Platform');
  const [sysCsNumber, setSysCsNumber] = useState<string>('+6281234567890');
  const [sysLogoUrl, setSysLogoUrl] = useState<string>('https://images.unsplash.com/photo-1627556704302-624286467c65?w=50&h=50&fit=crop');

  // Persistence triggers
  useEffect(() => {
    localStorage.setItem('utbkpro_admin_questions', JSON.stringify(questions));
  }, [questions]);

  useEffect(() => {
    const fetchLiveQuestions = async () => {
      try {
        const headers: Record<string, string> = {};
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }
        const response = await fetch('/api/v1/soal', { headers });
        if (response.ok) {
          const result = await response.json();
          const rawList = result.data || result;
          if (Array.isArray(rawList) && rawList.length > 0) {
            // Map raw backend format to QuestionItem fields used in AdminSoal
            const mapped: QuestionItem[] = rawList.map((q: any) => {
              let parsedOpsi: { A: string; B: string; C: string; D: string; E: string; } = { A: "", B: "", C: "", D: "", E: "" };
              if (q.opsi && typeof q.opsi === 'object' && !Array.isArray(q.opsi)) {
                parsedOpsi = {
                  A: String(q.opsi.A || ""),
                  B: String(q.opsi.B || ""),
                  C: String(q.opsi.C || ""),
                  D: String(q.opsi.D || ""),
                  E: String(q.opsi.E || "")
                };
              } else if (Array.isArray(q.opsi)) {
                parsedOpsi = {
                  A: String(q.opsi[0] || ""),
                  B: String(q.opsi[1] || ""),
                  C: String(q.opsi[2] || ""),
                  D: String(q.opsi[3] || ""),
                  E: String(q.opsi[4] || "")
                };
              } else if (Array.isArray(q.options)) {
                parsedOpsi = {
                  A: String(q.options.find((o: any) => o.key === 'A')?.text || ""),
                  B: String(q.options.find((o: any) => o.key === 'B')?.text || ""),
                  C: String(q.options.find((o: any) => o.key === 'C')?.text || ""),
                  D: String(q.options.find((o: any) => o.key === 'D')?.text || ""),
                  E: String(q.options.find((o: any) => o.key === 'E')?.text || "")
                };
              }
              return {
                id: q.id,
                pertanyaan: q.pertanyaan || q.text || "",
                opsi: parsedOpsi,
                pembahasan: q.pembahasan || q.explanation || "",
                mapel: q.mapel || "TPS",
                tingkat: q.tingkat || "sedang",
                correctAnswer: q.jawaban || q.correctAnswer || "A",
                irtDifficulty: Number(q.irtDifficulty || 0.0),
                irtDiscrimination: Number(q.irtDiscrimination || 1.25),
                irtGuessing: Number(q.irtGuessing || 0.20),
                imageUrl: q.imageUrl || "",
                createdAt: q.createdAt ? q.createdAt.split('T')[0] : new Date().toISOString().split('T')[0]
              };
            });
            setQuestions(mapped);
          }
        }
      } catch (err) {
        console.error("Gagal sinkronisasi daftar soal dari backend live:", err);
      }
    };

    const fetchLiveStudents = async () => {
      try {
        const headers: Record<string, string> = {};
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }
        let response = await fetch('/api/v1/auth/users', { headers });
        if (!response.ok) {
          response = await fetch('/api/v1/users', { headers });
        }
        if (!response.ok) {
          response = await fetch('/api/v1/students', { headers });
        }

        if (response.ok) {
          const result = await response.json();
          const rawUsers = result.data || result.users || result;
          if (Array.isArray(rawUsers) && rawUsers.length > 0) {
            const mappedStudents: StudentUser[] = rawUsers.map((u: any, idx: number) => ({
              id: u.id || u.uid || `usr-${idx + 1}`,
              name: u.name || u.full_name || u.user_metadata?.full_name || u.email?.split('@')[0] || 'Siswa Aktif',
              email: u.email || '',
              statusAkses: u.statusAkses || (u.role === 'admin' ? 'Premium' : 'Gratis'),
              statusAkun: u.statusAkun || 'Aktif',
              tanggalDaftar: u.createdAt ? u.createdAt.split('T')[0] : (u.created_at ? u.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
              scoreAvg: Number(u.scoreAvg || 550),
              riwayatCount: Number(u.riwayatCount || 0)
            }));
            setStudents(mappedStudents);
            console.log("Successfully synchronized user database tables from live Supabase:", mappedStudents.length);
          }
        }
      } catch (err) {
        console.warn("Gagal sinkronisasi daftar siswa dari live Railway Supabase (fallback ke lokal):", err);
      }
    };

    if (authToken) {
      fetchLiveQuestions();
      fetchLiveStudents();
    }
  }, [authToken]);

  useEffect(() => {
    localStorage.setItem('utbkpro_admin_tryouts', JSON.stringify(tryouts));
  }, [tryouts]);

  useEffect(() => {
    localStorage.setItem('utbkpro_admin_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('utbkpro_admin_transactions', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('utbkpro_admin_coupons', JSON.stringify(coupons));
  }, [coupons]);

  useEffect(() => {
    localStorage.setItem('utbkpro_admin_campuses', JSON.stringify(campuses));
  }, [campuses]);


  // UI alerts
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  // Active sub-section triggers for each main Tab
  // Module 1: Soal tab variables
  const [selectedSubtestFilter, setSelectedSubtestFilter] = useState<string>('ALL');
  const [selectedDifficultyFilter, setSelectedDifficultyFilter] = useState<string>('ALL');
  const [searchSoalQuery, setSearchSoalQuery] = useState<string>('');
  
  const [formMode, setFormMode] = useState<'create' | 'edit' | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Question fields
  const [fPertanyaan, setFPertanyaan] = useState('');
  const [fOpsiA, setFOpsiA] = useState('');
  const [fOpsiB, setFOpsiB] = useState('');
  const [fOpsiC, setFOpsiC] = useState('');
  const [fOpsiD, setFOpsiD] = useState('');
  const [fOpsiE, setFOpsiE] = useState('');
  const [fPembahasan, setFPembahasan] = useState('');
  const [fMapel, setFMapel] = useState<string>(UTBK_SUBTESTS[0]);
  const [fTingkat, setFTingkat] = useState<'mudah' | 'sedang' | 'sulit'>('sedang');
  const [fImageUrl, setFImageUrl] = useState('');
  const [fIrtDifficulty, setFIrtDifficulty] = useState<number>(0.0);
  const [fIrtDiscrimination, setFIrtDiscrimination] = useState<number>(1.2);
  const [fIrtGuessing, setFIrtGuessing] = useState<number>(0.15);
  const [fCorrectAnswer, setFCorrectAnswer] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');

  // LaTeX preview simulator live-feedback helper
  const [showLaTeXPreview, setShowLaTeXPreview] = useState<boolean>(true);

  // Create Tryout package Form variables
  const [showTOForm, setShowTOForm] = useState<boolean>(false);
  const [toNamaDetail, setToNamaDetail] = useState('');
  const [toDurasi, setToDurasi] = useState<number>(195);
  const [toMulai, setToMulai] = useState('2026-05-22');
  const [toSelesai, setToSelesai] = useState('2026-06-22');
  const [toAkses, setToAkses] = useState<'Gratis' | 'Berbayar'>('Gratis');
  const [toHarga, setToHarga] = useState<number>(0);

  // Module 2: User tab variables
  const [searchUserQuery, setSearchUserQuery] = useState<string>('');
  const [selectedUserFilter, setSelectedUserFilter] = useState<'ALL' | 'Premium' | 'Gratis' | 'Terblokir'>('ALL');
  const [activeScoreGraphUserId, setActiveScoreGraphUserId] = useState<string | null>(null);

  // Module 4: Finance tab variables
  const [showCouponForm, setShowCouponForm] = useState<boolean>(false);
  const [coKode, setCoKode] = useState('');
  const [coDiskon, setCoDiskon] = useState<number>(10);
  const [coKuota, setCoKuota] = useState<number>(100);
  const [coExpiry, setCoExpiry] = useState('2026-12-31');

  // Module 5: Operasional configs
  const [showUnivForm, setShowUnivForm] = useState<boolean>(false);
  const [uvPTN, setUvPTN] = useState('');
  const [uvProdi, setUvProdi] = useState('');
  const [uvKuota, setUvKuota] = useState<number>(80);
  const [uvPendaftar, setUvPendaftar] = useState<number>(500);

  // Notification blast state
  const [blastTarget, setBlastTarget] = useState<'ALL' | 'Premium' | 'Gratis'>('ALL');
  const [blastMedia, setBlastMedia] = useState<'WA' | 'Email' | 'Both'>('Both');
  const [blastTemplet, setBlastTemplet] = useState<string>(
    "Halo [Nama Siswa], Tryout Akbar Nasional UTBK 2026 Berbasis Penilaian IRT Asli kini telah dibuka! Akses sekarang sebelum tanggal kedaluwarsa di portal UTBKPro."
  );

  const triggerToast = (msg: string, isError = false) => {
    if (isError) {
      setErrorMsg(msg);
      setTimeout(() => setErrorMsg(null), 4000);
    } else {
      setSuccessMsg(msg);
      setTimeout(() => setSuccessMsg(null), 4000);
    }
  };

  // HELPER METRICS calculations
  const totalOmset = transactions
    .filter(tx => tx.status === 'SUCCESS')
    .reduce((sum, tx) => sum + tx.jumlah, 0);

  const activeOnlineUsersSim = 42; // Real-time active simulated
  const strongestSubtest = "Pengetahuan & Pemahaman Umum (PPU) - Tingkat Kelulusan Rerata 78%";
  const weakestSubtest = "Penaklukan Kuantitatif (PK) & Penalaran Matematika - Tingkat Kesalahan 55%";

  // EXPORT LEADERBOARD DATA SIMULATOR helper
  const handleExportMockLeaderboard = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      triggerToast("Leaderboard Global berhasil direkapitulasi secara otomatis ke format CSV/Excel!");
      
      // Basic JSON trigger simulated file generation
      const csvContent = "data:text/csv;charset=utf-8,Peringkat,Nama Siswa,Skor Rata-Rata,Status Sesi\n" + 
        students
          .sort((a,b) => b.scoreAvg - a.scoreAvg)
          .map((s, idx) => `${idx + 1},${s.name},${s.scoreAvg},${s.statusAkses}`)
          .join("\n");
      
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `UTBKPro_Leaderboard_Global_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }, 1200);
  };

  // QUESTION DATABASE MUTATIONS
  const openNewQuestionForm = () => {
    setFPertanyaan('');
    setFOpsiA('');
    setFOpsiB('');
    setFOpsiC('');
    setFOpsiD('');
    setFOpsiE('');
    setFPembahasan('');
    setFMapel(UTBK_SUBTESTS[0]);
    setFTingkat('sedang');
    setFImageUrl('');
    setFIrtDifficulty(0.0);
    setFIrtDiscrimination(1.2);
    setFIrtGuessing(0.15);
    setFCorrectAnswer('A');
    setEditingId(null);
    setFormMode('create');
  };

  const openEditQuestionForm = (q: QuestionItem) => {
    setFPertanyaan(q.pertanyaan);
    setFOpsiA(q.opsi.A);
    setFOpsiB(q.opsi.B);
    setFOpsiC(q.opsi.C);
    setFOpsiD(q.opsi.D);
    setFOpsiE(q.opsi.E);
    setFPembahasan(q.pembahasan);
    setFMapel(q.mapel);
    setFTingkat(q.tingkat);
    setFImageUrl(q.imageUrl || '');
    setFIrtDifficulty(q.irtDifficulty ?? 0.0);
    setFIrtDiscrimination(q.irtDiscrimination ?? 1.25);
    setFIrtGuessing(q.irtGuessing ?? 0.15);
    setFCorrectAnswer((q.correctAnswer as any) || 'A');
    setEditingId(q.id);
    setFormMode('edit');
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fPertanyaan.trim()) return triggerToast("Pertanyaan tidak boleh kosong!", true);
    if (!fOpsiA.trim() || !fOpsiB.trim() || !fOpsiC.trim() || !fOpsiD.trim() || !fOpsiE.trim()) {
      return triggerToast("Semua opsi (A-E) harus diisi!", true);
    }

    const opsiMapped = { A: fOpsiA, B: fOpsiB, C: fOpsiC, D: fOpsiD, E: fOpsiE };
    const optionsArray = [
      { key: 'A', text: fOpsiA },
      { key: 'B', text: fOpsiB },
      { key: 'C', text: fOpsiC },
      { key: 'D', text: fOpsiD },
      { key: 'E', text: fOpsiE }
    ];

    setLoading(true);
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      if (formMode === 'create') {
        const queryMapel = ['TPS', 'TKA_SAINTEK', 'TKA_SOSHUM'].includes(fMapel) 
          ? fMapel 
          : (fMapel.toUpperCase().includes('MATEMATIKA') || fMapel.toUpperCase().includes('SAINTEK') 
             ? 'TKA_SAINTEK' 
             : (fMapel.toUpperCase().includes('SOSHUM') ? 'TKA_SOSHUM' : 'TPS'));

        const response = await fetch('/api/v1/soal', {
          method: 'POST',
          headers,
          body: JSON.stringify({
            pertanyaan: fPertanyaan,
            tipe: "SINGLE_CHOICE",
            opsi: opsiMapped,
            jawaban: fCorrectAnswer,
            pembahasan: fPembahasan,
            mapel: queryMapel,
            tingkat: fTingkat,
            text: fPertanyaan,
            options: optionsArray,
            correctAnswer: fCorrectAnswer,
            explanation: fPembahasan
          })
        });

        if (!response.ok) {
          throw new Error('Gagal menyimpan soal ke server backend.');
        }

        const resData = await response.json();
        const serverQ = resData.data || resData;

        const newObj: QuestionItem = {
          id: serverQ.id || `soal-${Date.now()}`,
          pertanyaan: fPertanyaan,
          opsi: opsiMapped,
          pembahasan: fPembahasan,
          mapel: fMapel,
          tingkat: fTingkat,
          imageUrl: fImageUrl,
          irtDifficulty: Number(fIrtDifficulty),
          irtDiscrimination: Number(fIrtDiscrimination),
          irtGuessing: Number(fIrtGuessing),
          createdAt: new Date().toISOString().split('T')[0],
          correctAnswer: fCorrectAnswer
        };

        setQuestions([newObj, ...questions]);
        triggerToast("Soal baru dengan pembobotan parameter IRT berhasil ditambahkan!");
      } else {
        const queryMapel = ['TPS', 'TKA_SAINTEK', 'TKA_SOSHUM'].includes(fMapel) 
          ? fMapel 
          : (fMapel.toUpperCase().includes('MATEMATIKA') || fMapel.toUpperCase().includes('SAINTEK') 
             ? 'TKA_SAINTEK' 
             : (fMapel.toUpperCase().includes('SOSHUM') ? 'TKA_SOSHUM' : 'TPS'));

        const response = await fetch(`/api/v1/soal/${editingId}`, {
          method: 'PUT',
          headers,
          body: JSON.stringify({
            pertanyaan: fPertanyaan,
            tipe: "SINGLE_CHOICE",
            opsi: opsiMapped,
            jawaban: fCorrectAnswer,
            pembahasan: fPembahasan,
            mapel: queryMapel,
            tingkat: fTingkat,
            text: fPertanyaan,
            options: optionsArray,
            correctAnswer: fCorrectAnswer,
            explanation: fPembahasan
          })
        });

        if (!response.ok) {
          throw new Error('Gagal memperbarui soal di server backend.');
        }

        setQuestions(questions.map(q => {
          if (q.id === editingId) {
            return {
              ...q,
              pertanyaan: fPertanyaan,
              opsi: opsiMapped,
              pembahasan: fPembahasan,
              mapel: fMapel,
              tingkat: fTingkat,
              imageUrl: fImageUrl,
              irtDifficulty: Number(fIrtDifficulty),
              irtDiscrimination: Number(fIrtDiscrimination),
              irtGuessing: Number(fIrtGuessing),
              correctAnswer: fCorrectAnswer
            };
          }
          return q;
        }));
        triggerToast("Item soal di bank soal berhasil diperbarui!");
      }
      setFormMode(null);
    } catch (err: any) {
      triggerToast(err.message || "Terjadi kesalahan koneksi database API.", true);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    if (!confirm("Anda yakin ingin menghapus butir soal ini dari bank data?")) {
      return;
    }
    setLoading(true);
    try {
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      const response = await fetch(`/api/v1/soal/${id}`, {
        method: 'DELETE',
        headers
      });

      if (!response.ok) {
        throw new Error('Gagal menghapus soal dari backend.');
      }

      setQuestions(questions.filter(q => q.id !== id));
      triggerToast("Soal berhasil dibuang dari basis data.");
    } catch (err: any) {
      triggerToast(err.message || "Gagal menghapus butir soal.", true);
    } finally {
      setLoading(false);
    }
  };

  // TRYOUT PACKET MUTATIONS
  const handleCreateTryoutPack = (e: React.FormEvent) => {
    e.preventDefault();
    if (!toNamaDetail.trim()) return triggerToast("Masukkan nama paket tryout!", true);

    const newTO: TryoutPackage = {
      id: `to-${Date.now()}`,
      nama: toNamaDetail,
      durasiMenit: Number(toDurasi),
      tanggalMulai: toMulai,
      tanggalSelesai: toSelesai,
      status: toAkses,
      harga: toAkses === 'Gratis' ? 0 : Number(toHarga),
      terdaftarSiswa: 0
    };

    setTryouts([...tryouts, newTO]);
    setShowTOForm(false);
    setToNamaDetail('');
    triggerToast("Paket Tryout CBT baru berhasil dijadwalkan!");
  };

  const handleDeleteTryout = (id: string) => {
    if (confirm("Hapus paket ujian ini?")) {
      setTryouts(tryouts.filter(to => to.id !== id));
      triggerToast("Paket Tryout telah dihapus.");
    }
  };

  // USER MANAGEMENT INTERACTIONS
  const handleToggleAksesPremium = (studentId: string) => {
    setStudents(students.map(s => {
      if (s.id === studentId) {
        const nextAkses = s.statusAkses === 'Premium' ? 'Gratis' : 'Premium';
        triggerToast(`Status akses ${s.name} diubah menjadi ${nextAkses}!`);
        return { ...s, statusAkses: nextAkses };
      }
      return s;
    }));
  };

  const handleToggleBanUser = (studentId: string) => {
    setStudents(students.map(s => {
      if (s.id === studentId) {
        const nextStatus = s.statusAkun === 'Active' || s.statusAkun === 'Aktif' ? 'Terblokir' : 'Aktif';
        triggerToast(`Siswa ${s.name} berhasil ${nextStatus === 'Terblokir' ? 'DIBLOKIR (Banned/Kecurangan)' : 'DIVALIDASI UTBKPRO'}!`);
        return { ...s, statusAkun: nextStatus as any };
      }
      return s;
    }));
  };

  // TRANSACTION & GATEWAY VERIFIER
  const handleApprovePendingTx = (txId: string) => {
    setTransactions(transactions.map(tx => {
      if (tx.id === txId) {
        triggerToast(`Pembayaran ${txId} disetujui secara manual! Akun siswa ditingkatkan.`);
        // auto upgrade corresponding student to Premium if possible
        const targetEmail = tx.email;
        setStudents(prev => prev.map(s => {
          if (s.email.toLowerCase() === targetEmail.toLowerCase()) {
            return { ...s, statusAkses: 'Premium' };
          }
          return s;
        }));
        return { ...tx, status: 'SUCCESS' };
      }
      return tx;
    }));
  };

  // COUPON & DISCOUNT CREATOR
  const handleAddCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!coKode.trim()) return triggerToast("Masukkan kode diskon!", true);

    const newCoupon: PromoCoupon = {
      id: `c-${Date.now()}`,
      kode: coKode.toUpperCase().replace(/\s+/g, ''),
      diskonPersen: Number(coDiskon),
      kuotaMaksimal: Number(coKuota),
      kuotaTerpakai: 0,
      tanggalKedaluwarsa: coExpiry
    };

    setCoupons([...coupons, newCoupon]);
    setShowCouponForm(false);
    setCoKode('');
    triggerToast(`Kupon pemasaran ${newCoupon.kode} aktif digunakan!`);
  };

  // DREAM PTN CAMPUS ADDER
  const handleAddCampus = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uvPTN || !uvProdi) return triggerToast("Lengkapi form PTN dan Prodi!", true);

    const newCampus: TargetCampusItem = {
      id: `uni-${Date.now()}`,
      ptn: uvPTN,
      prodi: uvProdi,
      kuota: Number(uvKuota),
      pendaftarRiel: Number(uvPendaftar),
      tingkatKeketatanPersen: Number(((Number(uvKuota) / Number(uvPendaftar)) * 100).toFixed(1))
    };

    setCampuses([...campuses, newCampus]);
    setShowUnivForm(false);
    setUvPTN('');
    setUvProdi('');
    triggerToast("Kampus & Keketatan target masuk prodi berhasil ditambahkan!");
  };

  // NOTIFICATION BLAST INITIATOR SIMULATOR
  const handleExecuteBlastNotification = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      triggerToast(`Blast broadcast sukses terkirim lewat ${blastMedia} ke seluruh siswa berstatus ${blastTarget}!`);
    }, 1500);
  };

  // Filtered lists
  const filteredQuestionsList = questions.filter(q => {
    const sFilter = selectedSubtestFilter === 'ALL' || q.mapel === selectedSubtestFilter;
    const dFilter = selectedDifficultyFilter === 'ALL' || q.tingkat === selectedDifficultyFilter;
    const qSearch = q.pertanyaan.toLowerCase().includes(searchSoalQuery.toLowerCase()) || 
                    q.pembahasan.toLowerCase().includes(searchSoalQuery.toLowerCase());
    return sFilter && dFilter && qSearch;
  });

  const filteredStudentsList = students.filter(s => {
    const sSearch = s.name.toLowerCase().includes(searchUserQuery.toLowerCase()) || 
                    s.email.toLowerCase().includes(searchUserQuery.toLowerCase());
    
    if (selectedUserFilter === 'Premium') return s.statusAkses === 'Premium' && sSearch;
    if (selectedUserFilter === 'Gratis') return s.statusAkses === 'Gratis' && sSearch;
    if (selectedUserFilter === 'Terblokir') return (s.statusAkun === 'Terblokir') && sSearch;
    return sSearch;
  });

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 p-5 font-sans" id="complete_admin_dashboard_root">
      
      {/* Visual Alerts */}
      <AnimatePresence>
        {successMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-black flex items-center gap-2.5 shadow-2xl"
          >
            <CheckCircle className="w-4 h-4 shrink-0 animate-bounce" />
            <span>{successMsg}</span>
          </motion.div>
        )}
        {errorMsg && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-4 right-4 z-50 p-4 rounded-xl bg-rose-500/10 border border-rose-500/25 text-rose-400 text-xs font-black flex items-center gap-2.5 shadow-2xl"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Admin layout wrap */}
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Superior header board */}
        <div className="relative overflow-hidden p-6 rounded-3xl bg-gradient-to-r from-slate-900 to-[#070e1b] border border-cyan-500/20 shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="absolute top-0 right-0 w-80 h-80 bg-cyan-500/5 blur-[120px] rounded-full pointing-none" />
          
          <div className="z-10">
            <div className="flex items-center gap-2.5">
              <span className="px-2.5 py-1 bg-cyan-400/10 text-cyan-400 border border-cyan-400/20 rounded-full text-[10px] uppercase font-black tracking-widest leading-none">
                ADMIN UTBKPRO MAIN SWITCH
              </span>
              <span className={`w-2.5 h-2.5 rounded-full ${sysMaintenanceMode ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
              <span className="text-[10px] text-slate-500 font-bold">{sysMaintenanceMode ? 'SISTEM SEBAGAI MAINTENANCE' : 'SYSTEM LIVE ONLINE'}</span>
            </div>
            <h1 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-300 to-indigo-200 tracking-tight mt-1">
              {sysWebsiteTitle} Dashboard Admin
            </h1>
            <p className="text-xs text-slate-400 max-w-xl mt-1.5 leading-relaxed">
              Selamat datang di pusat komando! Kelola database ribuan soal, monitor status pembayaran siswa premium, lakukan analisis IRT (Item Response Theory), denda penalti akun hingga blast pemberitahuan.
            </p>
          </div>

          <div className="flex flex-wrap gap-2 z-10">
            <button 
              onClick={() => {
                triggerToast("Basis data disinkronkan kembali!");
              }}
              className="px-3.5 py-2 hover:bg-slate-900 border border-slate-800 rounded-xl text-xs font-black text-slate-400 transition-all flex items-center gap-2 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Sinkronisasi Server
            </button>
            <div className="px-4 py-2 bg-slate-900/40 border border-sky-950 text-slate-300 rounded-xl text-xs font-mono font-bold flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-cyan-400" />
              Role: UTBKPro Super Admin
            </div>
          </div>
        </div>

        {/* Tab Selection Row */}
        <div className="flex flex-wrap items-center bg-[#070d19] p-2 border border-slate-800 rounded-2xl gap-1">
          <button
            onClick={() => setActiveAdminTab('analisis')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-2 cursor-pointer transition-all ${
              activeAdminTab === 'analisis' 
                ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-cyan-400 border border-cyan-500/30 shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
            }`}
          >
            <BarChart2 className="w-4 h-4" />
            1. Analisis & Statistik
          </button>
          
          <button
            onClick={() => { setActiveAdminTab('soal'); setFormMode(null); }}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-2 cursor-pointer transition-all ${
              activeAdminTab === 'soal' 
                ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-cyan-400 border border-cyan-500/30 shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
            }`}
          >
            <Database className="w-4 h-4" />
            2. Manajemen Soal & TO
          </button>

          <button
            onClick={() => setActiveAdminTab('pengguna')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-2 cursor-pointer transition-all ${
              activeAdminTab === 'pengguna' 
                ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-cyan-400 border border-cyan-500/30 shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
            }`}
          >
            <Users className="w-4 h-4" />
            3. Manajemen Pengguna
          </button>

          <button
            onClick={() => setActiveAdminTab('keuangan')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-2 cursor-pointer transition-all ${
              activeAdminTab === 'keuangan' 
                ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-cyan-400 border border-cyan-500/30 shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
            }`}
          >
            <Percent className="w-4 h-4" />
            4. Transaksi & Kupon
          </button>

          <button
            onClick={() => setActiveAdminTab('operasional')}
            className={`px-4.5 py-2.5 rounded-xl text-xs font-black tracking-wide flex items-center gap-2 cursor-pointer transition-all ${
              activeAdminTab === 'operasional' 
                ? 'bg-gradient-to-r from-cyan-500/15 to-indigo-500/15 text-cyan-400 border border-cyan-500/30 shadow-md' 
                : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
            }`}
          >
            <Settings className="w-4 h-4" />
            5. Fitur Pendukung & Sistem
          </button>
        </div>

        {/* ----------------- TAB 1: ANALISIS & STATIK (Analytics Dashboard) ----------------- */}
        {activeAdminTab === 'analisis' && (
          <div className="space-y-6">
            
            {/* Critical counters list */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              
              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                  <Wallet className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">TOTAL OMSET PENJUALAN</span>
                <h3 className="text-xl font-extrabold text-emerald-400 mt-2">Rp {totalOmset.toLocaleString('id-ID')}</h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-semibold">
                  <TrendingUp className="w-3.5 h-3.5 text-emerald-400" /> +14.2% dibanding Minggu lalu
                </span>
              </div>

              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
                  <Users className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">REALTIME SISWA AKTIF CBT</span>
                <h3 className="text-xl font-extrabold text-white mt-2">{activeOnlineUsersSim} Siswa sedang login</h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-semibold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping inline-block" /> Live Monitoring Server
                </span>
              </div>

              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                  <Database className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">TOTAL SOAL TERSEMAI (IRT)</span>
                <h3 className="text-xl font-extrabold text-white mt-2">{questions.length} Butir Soal</h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-semibold">
                  {questions.filter(q => q.tingkat === 'sulit').length} Soal Berbobot Tinggi
                </span>
              </div>

              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-2xl relative overflow-hidden text-left">
                <div className="absolute top-4 right-4 w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                  <Percent className="w-5 h-5" />
                </div>
                <span className="text-[10px] text-slate-500 font-black uppercase tracking-wider block">PERSENTASE PREMIUM</span>
                <h3 className="text-xl font-extrabold text-white mt-2">
                  {((students.filter(s=>s.statusAkses==='Premium').length/students.length)*100).toFixed(0)}% Pengguna
                </h3>
                <span className="text-[10px] text-slate-400 flex items-center gap-1 mt-1 font-semibold">
                  {students.filter(s=>s.statusAkses==='Premium').length} Orang Akses Berbayar
                </span>
              </div>

            </div>

            {/* Income graph / SVG Chart Visualization */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              <div className="bg-[#0b1222] border border-slate-800/80 p-5 rounded-3xl lg:col-span-2 text-left space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-black text-white uppercase tracking-wider">Statistik Omset & Pendapatan Harian</h4>
                    <p className="text-[11px] text-slate-400">Siswa mendaftar ke bimbingan premium dan tryout intensif dalam 5 hari terakhir.</p>
                  </div>
                  <span className="px-2 py-1 bg-slate-900 border border-slate-800 text-[10px] text-slate-400 font-bold rounded-lg">
                    Omset Harian
                  </span>
                </div>

                {/* SVG Visual Chart */}
                <div className="h-56 relative w-full border-b border-l border-slate-800/80 pt-4 flex items-end">
                  <div className="absolute top-2 left-2 text-[9px] font-mono text-slate-600">Rp 120k Max</div>
                  <div className="absolute bottom-2 right-2 text-[9px] font-mono text-slate-600">Hari Ini</div>
                  
                  {/* Grid Lines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-5">
                    <div className="border-t border-slate-100 w-full" />
                    <div className="border-t border-slate-100 w-full" />
                    <div className="border-t border-slate-100 w-full" />
                  </div>

                  {/* Columns */}
                  <div className="flex justify-around items-end w-full h-full pb-1 z-10">
                    <div className="flex flex-col items-center gap-1">
                      <div className="text-[9px] font-bold text-slate-500">Rp 0</div>
                      <div className="w-10 bg-slate-800/50 hover:bg-slate-700/50 rounded-t h-4 transition-all" />
                      <span className="text-[9px] font-bold font-mono text-slate-600">H-4</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="text-[9px] font-bold text-slate-500">Rp 49k</div>
                      <div className="w-10 bg-indigo-500/30 hover:bg-indigo-500/50 rounded-t h-20 transition-all border-t-2 border-indigo-400" />
                      <span className="text-[9px] font-bold font-mono text-slate-600">H-3</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="text-[9px] font-bold text-slate-500">Rp 0</div>
                      <div className="w-10 bg-slate-800/50 hover:bg-slate-700/50 rounded-t h-4 transition-all" />
                      <span className="text-[9px] font-bold font-mono text-slate-600">H-2</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="text-[9px] font-bold text-emerald-400">Rp 99k</div>
                      <div className="w-10 bg-emerald-500/30 hover:bg-emerald-500/50 rounded-t h-36 transition-all border-t-2 border-emerald-400" />
                      <span className="text-[9px] font-bold font-mono text-slate-600 font-bold text-emerald-400">Kmrn</span>
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      <div className="text-[9px] font-bold text-cyan-400">Rp 49k</div>
                      <div className="w-10 bg-cyan-500/40 hover:bg-cyan-500/60 rounded-t h-20 transition-all border-t-2 border-cyan-400" />
                      <span className="text-[9px] font-bold font-mono text-cyan-400 font-black">Hr_Ini</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Aggregation statistics for weak/strong subjects */}
              <div className="bg-[#0b1222] border border-slate-800/80 p-5 rounded-3xl text-left flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Subtes Terkuat & Terlemah Agregat</h4>
                  <p className="text-[11px] text-slate-400">Diambil otomatis dari ribuan riwayat pengerjaan tes tryout seluruh siswa sistem.</p>
                </div>

                <div className="space-y-3.5 my-2">
                  <div className="p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl space-y-1">
                    <span className="text-[9px] text-emerald-400 font-black tracking-widest block">✓ AGREGAT SUBTES TERKUAT</span>
                    <p className="text-xs font-bold text-slate-200">{strongestSubtest}</p>
                    <p className="text-[10px] text-slate-400">Kunci sukses: Siswa pandai membaca pola narasi bahasa Indonesia.</p>
                  </div>

                  <div className="p-3 bg-rose-500/5 border border-rose-500/10 rounded-xl space-y-1">
                    <span className="text-[9px] text-rose-400 font-black tracking-widest block">⚠️ AGREGAT SUBTES TERLEMAH</span>
                    <p className="text-xs font-bold text-slate-200">{weakestSubtest}</p>
                    <p className="text-[10px] text-slate-400">Prioritas materi promosi: Sediakan tryout & materi khusus Penalaran Matematika!</p>
                  </div>
                </div>

                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  Terakhir Diperbarui: 1 menit yang lalu
                </div>
              </div>

            </div>

            {/* Global Leaderboard Panel */}
            <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl text-left space-y-4">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Leaderboard Nilai Tryout Siswa Global</h4>
                  <p className="text-[11px] text-slate-400">Saringan nilai paling tinggi tryout siswa seluruh universitas Indonesia. Admin berhak mengumumkan file PDF/Excel ini ke media sosial.</p>
                </div>
                <button
                  onClick={handleExportMockLeaderboard}
                  disabled={loading}
                  className="px-4 py-2 bg-gradient-to-r from-purple-500/10 to-indigo-500/10 hover:from-purple-500/20 hover:to-indigo-500/20 border border-purple-500/30 text-purple-300 text-xs font-black rounded-xl transition-all cursor-pointer flex items-center gap-2 active:scale-95"
                >
                  <Download className="w-3.5 h-3.5" />
                  {loading ? 'Mengekspor Saringan...' : 'Download Format Excel/CSV'}
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-slate-300">
                  <thead className="text-[10px] uppercase font-black tracking-wider text-slate-500 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-3">Peringkat</th>
                      <th className="py-2.5 px-3">Nama Lengkap Siswa</th>
                      <th className="py-2.5 px-3">Email Terdaftar</th>
                      <th className="py-2.5 px-3">Akurasi Tryout</th>
                      <th className="py-2.5 px-3">Skor Rerata (IRT)</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-semibold">
                    {students
                      .sort((a,b) => b.scoreAvg - a.scoreAvg)
                      .map((s, idx) => (
                        <tr key={s.id} className="hover:bg-slate-900/40">
                          <td className="py-2.5 px-3 font-mono text-cyan-400 font-bold">#0{idx + 1}</td>
                          <td className="py-2.5 px-3 text-white font-bold">{s.name}</td>
                          <td className="py-2.5 px-3 text-slate-400">{s.email}</td>
                          <td className="py-2.5 px-3 font-mono">{s.riwayatCount} kali dikerjakan</td>
                          <td className="py-2.5 px-3 font-bold font-mono text-[#0df5d3]">{s.scoreAvg} / 1000</td>
                          <td className="py-2.5 px-3">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                              s.statusAkses === 'Premium' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {s.statusAkses}
                            </span>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* ----------------- TAB 2: MANAJEMEN SOAL (Question Bank & Exam Packages) ----------------- */}
        {activeAdminTab === 'soal' && (
          <div className="space-y-6 text-left">
            
            {/* Quick Actions & TO Switcher */}
            <div className="flex flex-col lg:flex-row gap-6">
              
              {/* Question list & Filter box side */}
              <div className="flex-1 space-y-4">
                
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider">Butir Master Bank Soal UTBK</h3>
                    <p className="text-[11px] text-slate-400">Total {questions.length} Soal. Sesuaikan subtes agar sinkron dengan sistem seleksi tryout siswa.</p>
                  </div>
                  <button
                    onClick={openNewQuestionForm}
                    className="px-4 py-2.5 bg-[#0df5d3] text-slate-950 hover:bg-[#0be2c2] shadow-[0_0_15px_rgba(13,245,211,0.15)] font-black text-xs rounded-xl flex items-center gap-2 cursor-pointer transition-all active:scale-95"
                  >
                    <Plus className="w-4 h-4 text-slate-950" />
                    Tambah Soal Guru Baru
                  </button>
                </div>

                {/* Subtest and Difficulty filter controls */}
                <div className="bg-[#0b1222] p-4.5 rounded-2xl border border-slate-800/80 flex flex-col md:flex-row gap-3.5 items-stretch md:items-center">
                  
                  <div className="flex-1 relative">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchSoalQuery}
                      onChange={(e) => setSearchSoalQuery(e.target.value)}
                      placeholder="Cari kata kunci di pertanyaan atau solusi..."
                      className="w-full bg-[#030712] border border-slate-850 py-2.5 pl-10 pr-4 rounded-xl text-xs font-semibold focus:border-cyan-500/30 outline-none text-slate-200 placeholder-slate-600 transition-all"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    
                    <div className="flex items-center gap-1.5 bg-[#030712] p-1 border border-slate-800 rounded-xl">
                      <span className="text-[9px] font-extrabold text-slate-500 pl-2 uppercase">SUBTES:</span>
                      <select
                        value={selectedSubtestFilter}
                        onChange={(e) => setSelectedSubtestFilter(e.target.value)}
                        className="bg-transparent text-slate-300 font-bold text-[11px] py-1 px-2 outline-none"
                      >
                        <option value="ALL">Semua Subtes</option>
                        {UTBK_SUBTESTS.map(t => (
                          <option key={t} value={t}>{t.split(' (')[0]}</option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center gap-1.5 bg-[#030712] p-1 border border-slate-800 rounded-xl">
                      <span className="text-[9px] font-extrabold text-slate-500 pl-2 uppercase">TINGKAT:</span>
                      <select
                        value={selectedDifficultyFilter}
                        onChange={(e) => setSelectedDifficultyFilter(e.target.value)}
                        className="bg-transparent text-slate-300 font-bold text-[11px] py-1 px-2 outline-none"
                      >
                        <option value="ALL">Semua Tingkat</option>
                        <option value="mudah">Mudah</option>
                        <option value="sedang">Sedang</option>
                        <option value="sulit">Sulit</option>
                      </select>
                    </div>

                  </div>
                </div>

                {/* Question Form Editor */}
                <AnimatePresence>
                  {formMode && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.98 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="bg-[#0b1222] border-2 border-cyan-500/30 rounded-2xl overflow-hidden shadow-2xl p-6 space-y-4"
                    >
                      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                        <div className="flex items-center gap-2">
                          <BookOpen className="w-4.5 h-4.5 text-[#0df5d3]" />
                          <h4 className="text-xs font-black text-white uppercase tracking-wider">
                            {formMode === 'create' ? 'Tambah Butir Soal Baru' : 'Ubah Data Soal'}
                          </h4>
                        </div>
                        <button onClick={() => setFormMode(null)} className="p-1 hover:bg-slate-900 rounded-lg text-slate-500 hover:text-white cursor-pointer">
                          <X className="w-4 h-4" />
                        </button>
                      </div>

                      <form onSubmit={handleSaveQuestion} className="space-y-4 text-xs font-semibold text-slate-300">
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div>
                            <label className="text-slate-400 font-bold text-[9px] uppercase tracking-wider">Subtes UTBK Kelompok</label>
                            <select
                              value={fMapel}
                              onChange={(e) => setFMapel(e.target.value)}
                              className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 font-bold text-xs"
                            >
                              {UTBK_SUBTESTS.map(t => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="text-slate-400 font-bold text-[9px] uppercase tracking-wider">Tingkat Kesulitan</label>
                            <select
                              value={fTingkat}
                              onChange={(e: any) => setFTingkat(e.target.value)}
                              className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 font-bold text-xs"
                            >
                              <option value="mudah">Mudah (IRT b &lt; -0.5)</option>
                              <option value="sedang">Sedang (IRT -0.5 s/d 0.5)</option>
                              <option value="sulit">Sulit (IRT b &gt; 0.5)</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-slate-400 font-bold text-[9px] uppercase tracking-wider">Kunci Jawaban Benar</label>
                            <select
                              value={fCorrectAnswer}
                              onChange={(e: any) => setFCorrectAnswer(e.target.value)}
                              className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 font-bold text-xs"
                            >
                              <option value="A">Opsi A</option>
                              <option value="B">Opsi B</option>
                              <option value="C">Opsi C</option>
                              <option value="D">Opsi D</option>
                              <option value="E">Opsi E</option>
                            </select>
                          </div>
                          <div>
                            <label className="text-slate-400 font-bold text-[9px] uppercase tracking-wider">Media Gambar URL (Opsional)</label>
                            <input
                              type="text"
                              value={fImageUrl}
                              onChange={(e) => setFImageUrl(e.target.value)}
                              placeholder="https://host.com/gambar.png"
                              className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 text-xs"
                            />
                          </div>
                        </div>

                        {/* IRT Param Configurator Row */}
                        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-850 space-y-3">
                          <div className="flex items-center gap-1.5 text-indigo-400">
                            <Layers className="w-4 h-4 animate-spin-slow" />
                            <span className="text-[10px] font-black uppercase tracking-wider">Parameter IRT (Item Response Theory) Bobot Otomatis</span>
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <div>
                              <label className="text-slate-500 font-bold text-[9px] uppercase tracking-wider block">Difficulty (b) [-3 s/d 3]</label>
                              <input
                                type="number"
                                step="0.05"
                                value={fIrtDifficulty}
                                onChange={(e) => setFIrtDifficulty(Number(e.target.value))}
                                className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 text-xs"
                              />
                              <p className="text-[8px] text-slate-500">Makin tinggi, bobot ujian makin besar.</p>
                            </div>

                            <div>
                              <label className="text-slate-500 font-bold text-[9px] uppercase tracking-wider block">Discrimination (a) [0.5 s/d 2.5]</label>
                              <input
                                type="number"
                                step="0.05"
                                value={fIrtDiscrimination}
                                onChange={(e) => setFIrtDiscrimination(Number(e.target.value))}
                                className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 text-xs"
                              />
                              <p className="text-[8px] text-slate-500">Daya beda mahasiswa pintar & malas.</p>
                            </div>

                            <div>
                              <label className="text-slate-500 font-bold text-[9px] uppercase tracking-wider block">Guessing (c) [0 s/d 0.3]</label>
                              <input
                                type="number"
                                step="0.01"
                                value={fIrtGuessing}
                                onChange={(e) => setFIrtGuessing(Number(e.target.value))}
                                className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-slate-200 mt-1 text-xs"
                              />
                              <p className="text-[8px] text-slate-500">Faktor peluang tebakan beruntung.</p>
                            </div>
                          </div>
                        </div>

                        {/* Pertanyaan input with LaTeX switch preview */}
                        <div className="space-y-1.5">
                          <div className="flex justify-between items-center">
                            <label className="text-slate-400 font-bold text-[10px] uppercase">Pertanyaan Soal (Markdown / LaTeX Support)</label>
                            <button
                              type="button"
                              onClick={() => setShowLaTeXPreview(!showLaTeXPreview)}
                              className="text-[9px] text-[#0df5d3] hover:underline"
                            >
                              {showLaTeXPreview ? 'Sembunyikan Live Preview' : 'Tampilkan Live Preview'}
                            </button>
                          </div>
                          <textarea
                            value={fPertanyaan}
                            onChange={(e) => setFPertanyaan(e.target.value)}
                            rows={3}
                            placeholder="Gunakan $ rumus $ untuk menyematkan model matematika LaTeX. Contoh: $x^2 + 5x + 6 = 0$"
                            className="w-full bg-[#030712] border border-slate-800 p-2.5 rounded-xl text-slate-200"
                          />
                        </div>

                        {/* Live LaTeX and Image preview rendering mockup */}
                        {showLaTeXPreview && (fPertanyaan || fImageUrl) && (
                          <div className="p-3 bg-slate-900 border border-slate-800 rounded-xl space-y-2">
                            <span className="text-[9px] text-indigo-400 font-black tracking-widest block">PREVIEW MATEMATIKA / MEDIA</span>
                            <div className="text-xs prose text-slate-100 font-serif whitespace-pre-wrap leading-relaxed">
                              {/* Math simulation helper */}
                              {fPertanyaan.split('$').map((seg, i) => {
                                if (i % 2 === 1) {
                                  // This is simulated math block
                                  return (
                                    <span key={i} className="inline-block px-1 py-0.5 mx-0.5 font-mono text-cyan-300 bg-cyan-950/20 border border-cyan-800/10 rounded font-black italic">
                                      {seg}
                                    </span>
                                  );
                                }
                                return seg;
                              })}
                            </div>
                            {fImageUrl && (
                              <div className="mt-2 text-center bg-slate-950 p-2 rounded border border-slate-800">
                                <span className="text-[8px] text-slate-500 italic block mb-1">Image Rendered:</span>
                                <img src={fImageUrl} alt="Preview Soal" className="max-h-24 mx-auto rounded object-contain" onError={(e)=>{(e.currentTarget as any).src="https://images.unsplash.com/photo-1509228468518-180dd4864904?auto=format&fit=crop&q=80&w=200"}} />
                              </div>
                            )}
                          </div>
                        )}

                        {/* Options A to E inputs */}
                        <div className="space-y-2">
                          <label className="text-slate-400 font-bold text-[9px] uppercase tracking-wider block">Silah Pilihan Alternatif (A s/d E)</label>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                            <div className="flex gap-2 items-center">
                              <span className="w-6 h-6 rounded bg-slate-950 flex items-center justify-center font-bold text-[10px] text-cyan-400 border border-slate-800 shrink-0">A</span>
                              <input type="text" value={fOpsiA} onChange={(e) => setFOpsiA(e.target.value)} placeholder="Butir opsi A" className="flex-1 bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-slate-200" />
                            </div>
                            <div className="flex gap-2 items-center">
                              <span className="w-6 h-6 rounded bg-slate-950 flex items-center justify-center font-bold text-[10px] text-cyan-400 border border-slate-800 shrink-0">B</span>
                              <input type="text" value={fOpsiB} onChange={(e) => setFOpsiB(e.target.value)} placeholder="Butir opsi B" className="flex-1 bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-slate-200" />
                            </div>
                            <div className="flex gap-2 items-center">
                              <span className="w-6 h-6 rounded bg-slate-950 flex items-center justify-center font-bold text-[10px] text-cyan-400 border border-slate-800 shrink-0">C</span>
                              <input type="text" value={fOpsiC} onChange={(e) => setFOpsiC(e.target.value)} placeholder="Butir opsi C" className="flex-1 bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-slate-200" />
                            </div>
                            <div className="flex gap-2 items-center">
                              <span className="w-6 h-6 rounded bg-slate-950 flex items-center justify-center font-bold text-[10px] text-cyan-400 border border-slate-800 shrink-0">D</span>
                              <input type="text" value={fOpsiD} onChange={(e) => setFOpsiD(e.target.value)} placeholder="Butir opsi D" className="flex-1 bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-slate-200" />
                            </div>
                            <div className="flex gap-2 items-center md:col-span-2">
                              <span className="w-6 h-6 rounded bg-slate-950 flex items-center justify-center font-bold text-[10px] text-cyan-400 border border-slate-800 shrink-0">E</span>
                              <input type="text" value={fOpsiE} onChange={(e) => setFOpsiE(e.target.value)} placeholder="Butir opsi E" className="flex-1 bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-slate-200" />
                            </div>
                          </div>
                        </div>

                        {/* Solutions Pembahasan text with LaTeX preview too */}
                        <div className="space-y-1">
                          <label className="text-slate-400 font-bold text-[9px] uppercase">Cara Penyelesaian / Pembahasan (LaTeX & Kunci Jawaban)</label>
                          <textarea
                            value={fPembahasan}
                            onChange={(e) => setFPembahasan(e.target.value)}
                            rows={2}
                            placeholder="Contoh: Kunci jawaban B. Karena melalui cara..."
                            className="w-full bg-[#030712] border border-slate-800 p-2.5 rounded-xl text-slate-200"
                          />
                        </div>

                        {/* Buttons inside question form */}
                        <div className="flex justify-end gap-2 border-t border-slate-800 pt-3">
                          <button
                            type="button"
                            onClick={() => setFormMode(null)}
                            className="px-4 py-2 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg cursor-pointer"
                          >
                            Batalkan
                          </button>
                          <button
                            type="submit"
                            className="px-5 py-2 bg-[#0df5d3] text-slate-950 font-black rounded-lg cursor-pointer flex items-center gap-1.5"
                          >
                            <Check className="w-4 h-4 text-slate-950" />
                            Simpan Item Soal
                          </button>
                        </div>

                      </form>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Questions render box */}
                <div className="space-y-3 font-semibold text-left">
                  {filteredQuestionsList.map(q => (
                    <div key={q.id} className="p-4 bg-[#0b1222] border border-slate-800 rounded-2xl space-y-3 relative group">
                      
                      {/* Meta information indicators */}
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-900 pb-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 text-[9px] uppercase font-black tracking-widest rounded">
                            {q.mapel}
                          </span>
                          <span className={`px-2 py-0.5 text-[9px] uppercase font-black rounded ${
                            q.tingkat === 'sulit' ? 'bg-red-500/10 text-red-400 border border-red-500/20' :
                            q.tingkat === 'sedang' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          }`}>
                            Tingkat: {q.tingkat}
                          </span>
                          <span className="text-[10px] text-slate-500 font-mono">
                            b = {q.irtDifficulty ?? 0} | a = {q.irtDiscrimination ?? 1.2} | c = {q.irtGuessing ?? 0.15}
                          </span>
                        </div>

                        {/* Control actions */}
                        <div className="flex gap-1.5 opacity-90 lg:opacity-30 lg:group-hover:opacity-100 transition-opacity">
                          <button
                            onClick={() => openEditQuestionForm(q)}
                            className="p-1 px-2.5 bg-slate-900 hover:bg-cyan-500/10 border border-slate-800 hover:border-cyan-500/20 text-slate-400 hover:text-cyan-400 text-[10px] rounded flex items-center gap-1 cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" /> Edit
                          </button>
                          <button
                            onClick={() => handleDeleteQuestion(q.id)}
                            className="p-1 px-2 bg-slate-900 hover:bg-rose-500/10 border border-slate-800 hover:border-rose-500/20 text-slate-400 hover:text-rose-400 text-[10px] rounded cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Problem text rendering */}
                      <p className="text-xs font-bold leading-relaxed text-slate-100 prose">
                        {q.pertanyaan.split('$').map((sValue, indexVal) => {
                          if (indexVal % 2 === 1) {
                            return (
                              <code key={indexVal} className="font-mono text-cyan-400 italic font-black bg-cyan-950/20 px-1 border border-cyan-800/10 rounded">
                                {sValue}
                              </code>
                            );
                          }
                          return sValue;
                        })}
                      </p>

                      {q.imageUrl && (
                        <div className="bg-slate-950/40 p-1.5 rounded border border-slate-900 max-w-xs">
                          <img src={q.imageUrl} className="max-h-24 rounded object-contain mx-auto" alt="Soal Media" />
                        </div>
                      )}

                      {/* Options table list */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px] text-slate-400 pt-1.5">
                        {Object.entries(q.opsi || {}).map(([cKey, cText]) => (
                          <div key={cKey} className="flex gap-2 items-center bg-slate-950/30 p-2.5 rounded-xl border border-slate-900">
                            <span className="w-5 h-5 bg-slate-900 border border-slate-800 rounded flex items-center justify-center font-mono font-bold text-slate-400 text-[9px] shrink-0">{cKey}</span>
                            <span className="truncate">{cText}</span>
                          </div>
                        ))}
                      </div>

                      <div className="p-3 bg-slate-900/30 border border-slate-850/80 rounded-xl">
                        <span className="text-[9px] text-[#0df5d3] font-black uppercase block mb-1">Cara Pembahasan:</span>
                        <p className="text-[11px] text-slate-400 whitespace-pre-wrap leading-relaxed">{q.pembahasan}</p>
                      </div>

                    </div>
                  ))}
                  {filteredQuestionsList.length === 0 && (
                    <div className="p-12 border border-dashed border-slate-800 rounded-3xl text-center text-slate-500">
                      Tidak ada butir soal yang memenuhi pencarian Anda.
                    </div>
                  )}
                </div>

              </div>

              {/* Tryout scheduling packages side bar */}
              <div className="w-full lg:w-96 space-y-4">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Manajemen Paket Tryout</h4>
                  <button
                    onClick={() => setShowTOForm(!showTOForm)}
                    className="p-1 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3 h-3" /> Buat Paket
                  </button>
                </div>

                {/* Tryout scheduler form */}
                {showTOForm && (
                  <form onSubmit={handleCreateTryoutPack} className="bg-[#0b1222] p-5 border border-slate-800 rounded-2xl space-y-3.5">
                    <span className="text-[9px] block text-[#0df5d3] font-black uppercase tracking-wider border-b border-slate-900 pb-1">FORM PENJADWALAN TRYOUT CBT</span>
                    
                    <div className="space-y-1 text-left">
                      <label className="text-[10px] text-slate-400 block font-bold">Nama Paket Tryout Akbar</label>
                      <input
                        type="text"
                        value={toNamaDetail}
                        onChange={(e) => setToNamaDetail(e.target.value)}
                        placeholder="Contoh: TO Akbar Ke-3 Pro UTBK"
                        className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-xs"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 block font-bold">Durasi (Menit)</label>
                        <input
                          type="number"
                          value={toDurasi}
                          onChange={(e) => setToDurasi(Number(e.target.value))}
                          className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-xs"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 block font-bold">Tipe Akses</label>
                        <select
                          value={toAkses}
                          onChange={(e: any) => {
                            setToAkses(e.target.value);
                            if (e.target.value === 'Gratis') setToHarga(0);
                            else setToHarga(49000);
                          }}
                          className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2.5 rounded-lg text-xs font-bold"
                        >
                          <option value="Gratis">Gratis</option>
                          <option value="Berbayar">Berbayar</option>
                        </select>
                      </div>
                    </div>

                    {toAkses === 'Berbayar' && (
                      <div className="space-y-1 text-left">
                        <label className="text-[10px] text-slate-400 block font-bold">Harga Paket (Rupiah)</label>
                        <input
                          type="number"
                          value={toHarga}
                          onChange={(e) => setToHarga(Number(e.target.value))}
                          className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded-lg text-xs"
                        />
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-2 text-left">
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 block font-bold">Tanggal Rilis</label>
                        <input
                          type="date"
                          value={toMulai}
                          onChange={(e) => setToMulai(e.target.value)}
                          className="w-full bg-[#030712] border border-slate-800 py-1.5 px-1.5 rounded-lg text-[10px] text-slate-300"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] text-slate-400 block font-bold">Tanggal Selesai</label>
                        <input
                          type="date"
                          value={toSelesai}
                          onChange={(e) => setToSelesai(e.target.value)}
                          className="w-full bg-[#030712] border border-slate-800 py-1.5 px-1.5 rounded-lg text-[10px] text-slate-300"
                        />
                      </div>
                    </div>

                    <div className="flex justify-end gap-1.5 pt-2">
                      <button onClick={()=>setShowTOForm(false)} type="button" className="px-3 py-1.5 bg-slate-900 border border-slate-800 text-slate-400 rounded-lg text-[11px] cursor-pointer">Batalkan</button>
                      <button type="submit" className="px-3 py-1.5 bg-[#0df5d3] text-slate-950 font-black rounded-lg text-[11px] cursor-pointer">Jadwalkan Paket</button>
                    </div>
                  </form>
                )}

                {/* Tryout package listings */}
                <div className="space-y-3">
                  {tryouts.map(to => (
                    <div key={to.id} className="p-4 bg-[#0b1222] border border-slate-800 rounded-2xl text-left space-y-3 relative group">
                      
                      <div className="flex items-start justify-between gap-1">
                        <div>
                          <span className={`px-2 py-0.5 text-[8px] font-black uppercase rounded ${
                            to.status === 'Gratis' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-[#0df5d3]/10 text-[#0df5d3] border border-[#0df5d3]/20'
                          }`}>
                            {to.status} {to.harga > 0 && `(Rp ${to.harga.toLocaleString()})`}
                          </span>
                          <h4 className="text-xs font-black text-slate-200 mt-1.5">{to.nama}</h4>
                        </div>
                        <button
                          onClick={() => handleDeleteTryout(to.id)}
                          className="p-1 hover:bg-slate-900 text-slate-400 hover:text-rose-400 rounded cursor-pointer opacity-30 lg:group-hover:opacity-100 transition-opacity shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-500 font-bold border-t border-slate-900 pt-2.5">
                        <div className="flex items-center gap-1">
                          <RefreshCw className="w-3 h-3 animate-spin-slow" /> Timers: {to.durasiMenit} Menit
                        </div>
                        <div>
                          {to.terdaftarSiswa} Siswa Mengerjakan
                        </div>
                      </div>

                      <div className="text-[9px] text-slate-500">
                        Jadwal Rilis: {to.tanggalMulai} s/d {to.tanggalSelesai}
                      </div>

                    </div>
                  ))}
                </div>

              </div>
            </div>

          </div>
        )}

        {/* ----------------- TAB 3: MANAJEMEN PENGGUNA (User list check & ban/unban toggle) ----------------- */}
        {activeAdminTab === 'pengguna' && (
          <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl space-y-4 text-left">
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">Daftar Directory & Kelola Akses premium Siswa</h3>
              <p className="text-[11px] text-slate-400">Pemberian izin ujian premium, validasi manual konfirmasi struk transfer, blokir otomatis mahasiswa yang melakukan kecurangan di browser.</p>
            </div>

            {/* Students tab searching filter bar */}
            <div className="flex flex-col md:flex-row gap-3 items-center border-b border-slate-900 pb-4">
              
              <div className="flex-1 relative w-full">
                <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchUserQuery}
                  onChange={(e) => setSearchUserQuery(e.target.value)}
                  placeholder="Cari nama siswa atau email registrasi..."
                  className="w-full bg-[#030712] border border-slate-850 py-2.5 pl-9 pr-4 rounded-xl text-xs font-semibold focus:border-cyan-500/30 outline-none text-slate-200"
                />
              </div>

              <div className="flex gap-1.5 bg-[#030712] p-1 border border-slate-800 rounded-xl shrink-0">
                <button
                  onClick={() => setSelectedUserFilter('ALL')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${selectedUserFilter === 'ALL' ? 'bg-slate-800 text-white' : 'text-slate-400'}`}
                >
                  Semua
                </button>
                <button
                  onClick={() => setSelectedUserFilter('Premium')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${selectedUserFilter === 'Premium' ? 'bg-indigo-500/10 text-indigo-400' : 'text-slate-400'}`}
                >
                  Premium Only
                </button>
                <button
                  onClick={() => setSelectedUserFilter('Gratis')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${selectedUserFilter === 'Gratis' ? 'bg-slate-800 text-slate-400' : 'text-slate-400'}`}
                >
                  Gratis
                </button>
                <button
                  onClick={() => setSelectedUserFilter('Terblokir')}
                  className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${selectedUserFilter === 'Terblokir' ? 'bg-rose-500/10 text-rose-400' : 'text-slate-400'}`}
                >
                  Terblokir (Banned)
                </button>
              </div>

            </div>

            {/* Students table dashboard directory */}
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left text-slate-300">
                <thead className="text-[10px] uppercase font-black text-slate-500 tracking-wider bg-[#030712]/50">
                  <tr>
                    <th className="p-3">Siswa ID</th>
                    <th className="p-3">Informasi Profil</th>
                    <th className="p-3">Tanggal Join</th>
                    <th className="p-3">Rata-Rata UTBK</th>
                    <th className="p-3">Akses Sistem</th>
                    <th className="p-3">Status Pengguna</th>
                    <th className="p-3 text-right">Opsi Operasional</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-900 font-semibold">
                  {filteredStudentsList.map(s => (
                    <tr key={s.id} className="hover:bg-slate-900/30">
                      
                      <td className="p-3 font-mono text-cyan-500">{s.id}</td>
                      
                      <td className="p-3">
                        <div className="font-bold text-white text-xs">{s.name}</div>
                        <div className="text-[11px] text-slate-400 mt-0.5">{s.email}</div>
                      </td>

                      <td className="p-3 font-mono text-slate-500">{s.tanggalDaftar}</td>

                      <td className="p-3">
                        <div className="flex items-center gap-1.5 font-bold">
                          <span className="font-mono text-cyan-400">{s.scoreAvg}</span>
                          <span className="text-[10px] text-slate-500">({s.riwayatCount} TO)</span>
                        </div>
                        {/* Little score list graph launcher */}
                        <button
                          onClick={() => setActiveScoreGraphUserId(activeScoreGraphUserId === s.id ? null : s.id)}
                          className="text-[9px] text-indigo-400 hover:underline mt-1 font-bold"
                        >
                          {activeScoreGraphUserId === s.id ? 'Sembunyikan Grafik Perkembangan' : 'Lihat Riwayat Perkembangan'}
                        </button>
                      </td>

                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                          s.statusAkses === 'Premium' ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {s.statusAkses}
                        </span>
                      </td>

                      <td className="p-3">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase inline-flex items-center gap-1 ${
                          s.statusAkun === 'Active' || s.statusAkun === 'Aktif' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          <span className={`w-1 h-1 rounded-full ${s.statusAkun === 'Active' || s.statusAkun === 'Aktif' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                          {s.statusAkun}
                        </span>
                      </td>

                      <td className="p-3 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          
                          <button
                            onClick={() => handleToggleAksesPremium(s.id)}
                            className="px-2 py-1 bg-slate-900 hover:bg-indigo-500/10 text-slate-400 hover:text-indigo-400 border border-slate-800 rounded font-black text-[10px] cursor-pointer"
                            title="Konversi status langgganan manual"
                          >
                            Ubah Akses
                          </button>

                          <button
                            onClick={() => handleToggleBanUser(s.id)}
                            className={`p-1 px-2 border rounded font-black text-[10px] cursor-pointer ${
                              s.statusAkun === 'Terblokir'
                                ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border-emerald-500/20'
                                : 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border-rose-500/20'
                            }`}
                          >
                            {s.statusAkun === 'Terblokir' ? <Unlock className="w-3 h-3 inline-block mr-1" /> : <Ban className="w-3 h-3 inline-block mr-1" />}
                            {s.statusAkun === 'Terblokir' ? 'Pulihkan' : 'Blokir'}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))}
                </tbody>
              </table>

              {filteredStudentsList.length === 0 && (
                <div className="p-10 border border-dashed border-slate-800 rounded-2xl text-center text-slate-500 text-xs">
                  Directory siswa kosong. Silakan mendaftar dari portal login front-end.
                </div>
              )}
            </div>

            {/* Dynamic individual progress chart view simulator */}
            {activeScoreGraphUserId && (
              <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-2xl space-y-3.5 my-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-black text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4 animate-bounce" />
                    <span>RIWAYAT GRAFIK SEJARAH PRESTASI TRYOUT {students.find(s=>s.id === activeScoreGraphUserId)?.name}</span>
                  </div>
                  <button onClick={() => setActiveScoreGraphUserId(null)} className="text-[10px] text-slate-500 hover:text-white">Close</button>
                </div>
                
                {/* SVG Mini Area chart */}
                <div className="h-32 border border-slate-900 rounded-xl bg-[#030712] relative flex items-end justify-around pb-2">
                  <div className="absolute top-1 left-2 text-[8px] text-slate-500 font-mono">1000 Skor</div>
                  <div className="absolute bottom-1 right-2 text-[8px] text-slate-500 font-mono">Target 700 UTBK</div>

                  <div className="flex flex-col items-center h-full justify-end gap-1">
                    <span className="text-[9px] text-[#0df5d3] font-mono">Skor 480</span>
                    <div className="w-6 bg-[#0df5d3]/20 hover:bg-[#0df5d3]/40 h-12 rounded-t" />
                    <span className="text-[8px] text-slate-550">TO 1</span>
                  </div>

                  <div className="flex flex-col items-center h-full justify-end gap-1">
                    <span className="text-[9px] text-[#0df5d3] font-mono">Skor 590</span>
                    <div className="w-6 bg-[#0df5d3]/35 hover:bg-[#0df5d3]/50 h-16 rounded-t" />
                    <span className="text-[8px] text-slate-550">TO 2</span>
                  </div>

                  <div className="flex flex-col items-center h-full justify-end gap-1">
                    <span className="text-[9px] text-[#0df5d3] font-mono">Skor 620</span>
                    <div className="w-6 bg-[#0df5d3]/50 h-20 rounded-t" />
                    <span className="text-[8px] text-slate-550">TO 3</span>
                  </div>

                  <div className="flex flex-col items-center h-full justify-end gap-1">
                    <span className="text-[9px] text-cyan-400 font-black">Skor 720</span>
                    <div className="w-6 bg-cyan-400/50 h-24 rounded-t border-t-2 border-cyan-400" />
                    <span className="text-[8px] text-cyan-400 font-bold">Terakhir</span>
                  </div>
                </div>
              </div>
            )}

          </div>
        )}

        {/* ----------------- TAB 4: KEUANGAN (Transaction Logs & Promotional Coupon codes) ----------------- */}
        {activeAdminTab === 'keuangan' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            
            {/* Payment Logs module */}
            <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl lg:col-span-2 space-y-4">
              <div>
                <h3 className="text-sm font-black text-white uppercase tracking-wider">Log Riwayat Transaksi & Konfigurasi Payment Gateway</h3>
                <p className="text-[11px] text-slate-400">Hubungkan platform dengan endpoint payment gateway seperti Midtrans/Xendit untuk penyelesaian manual transaksi menggantung.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-[9px] uppercase font-black text-slate-500 tracking-wider border-b border-slate-900">
                    <tr>
                      <th className="py-2 px-1">TX-ID</th>
                      <th className="py-2 px-2">Siswa</th>
                      <th className="py-2 px-2">Keterangan</th>
                      <th className="py-2 px-2">Nominal</th>
                      <th className="py-2 px-2">Metode / Tgl</th>
                      <th className="py-2 px-2 text-right">Opsi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-semibold">
                    {transactions.map(tx => (
                      <tr key={tx.id} className="hover:bg-slate-900/30">
                        <td className="py-3 px-1 font-mono text-cyan-500">{tx.id}</td>
                        <td className="py-3 px-2">
                          <div className="text-white font-bold">{tx.studentName}</div>
                          <div className="text-[10px] text-slate-400">{tx.email}</div>
                        </td>
                        <td className="py-3 px-2 text-slate-300 max-w-xs truncate" title={tx.paketUnik}>{tx.paketUnik}</td>
                        <td className="py-3 px-2 font-mono text-emerald-400 font-bold">Rp {tx.jumlah.toLocaleString()}</td>
                        <td className="py-3 px-2 text-slate-400">
                          <div>{tx.metode}</div>
                          <div className="text-[9px] font-mono mt-0.5">{tx.tanggal}</div>
                        </td>
                        <td className="py-3 px-2 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {tx.status === 'PENDING' ? (
                              <button
                                onClick={() => handleApprovePendingTx(tx.id)}
                                className="px-2 py-0.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-black text-[9px] rounded cursor-pointer"
                              >
                                SETUJU
                              </button>
                            ) : (
                              <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase ${
                                tx.status === 'SUCCESS' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-400'
                              }`}>
                                {tx.status}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Payment gateway parameters simulation mockup */}
              <div className="p-4 rounded-2xl bg-indigo-950/10 border border-indigo-950/40 text-xs">
                <span className="text-[9px] text-indigo-400 font-black tracking-widest block mb-1">MOCK INTEGRASI PAYMENT GATEWAY ACTIVE:</span>
                <p className="text-[11px] text-slate-400 leading-relaxed mb-3">
                  Semua transaksi premium secara opsional disematkan webhook ke server. Apabila sistem checkout siswa terganggu, Anda bisa melakukan penarikan manual API call.
                </p>
                <div className="flex gap-2">
                  <div className="flex-1 bg-slate-950 p-2 rounded-lg border border-slate-900 font-mono text-[9px] text-[#0df5d3] leading-none">
                    Webhook url: http://utbkpro.com/api/v1/payment/webhook
                  </div>
                  <button onClick={() => triggerToast("Koneksi payload API Midtrans teruji!")} className="px-3 bg-slate-900 border border-slate-800 text-indigo-300 font-bold rounded-lg cursor-pointer">
                    Tes Handshake
                  </button>
                </div>
              </div>

            </div>

            {/* Coupons and promos side card */}
            <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">Kupon & Promo Pemasaran</h4>
                  <p className="text-[11px] text-slate-400">Kode diskon promosi bagi calon pendaftar.</p>
                </div>
                <button
                  onClick={() => setShowCouponForm(!showCouponForm)}
                  className="p-1 px-1.5 bg-slate-900 border border-slate-800 text-slate-400 hover:text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Add Coupon Form */}
              {showCouponForm && (
                <form onSubmit={handleAddCoupon} className="p-4 bg-slate-950/60 border border-slate-850 rounded-2xl space-y-3">
                  <span className="text-[9px] text-cyan-400 font-black uppercase tracking-wider block">Buat Kode Kupon Diskon</span>
                  
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">KODE PROMOSI</label>
                    <input
                      type="text"
                      value={coKode}
                      onChange={(e) => setCoKode(e.target.value)}
                      placeholder="CONTOH: UTBKBOOSTER"
                      className="w-full bg-[#030712] border border-slate-800 py-1 px-2 text-xs font-mono font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block font-bold">Diskon (%)</label>
                      <input
                        type="number"
                        value={coDiskon}
                        onChange={(e) => setCoDiskon(Number(e.target.value))}
                        className="w-full bg-[#030712] border border-slate-800 py-1 px-2 text-xs"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 block font-bold">Kuota Maksimal</label>
                      <input
                        type="number"
                        value={coKuota}
                        onChange={(e) => setCoKuota(Number(e.target.value))}
                        className="w-full bg-[#030712] border border-slate-800 py-1 px-2 text-xs"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 block font-bold">Tanggal Kedaluwarsa</label>
                    <input
                      type="date"
                      value={coExpiry}
                      onChange={(e) => setCoExpiry(e.target.value)}
                      className="w-full bg-[#030712] border border-slate-800 py-1 px-2 text-xs text-slate-300"
                    />
                  </div>

                  <button type="submit" className="w-full py-1.5 bg-[#0df5d3] text-slate-950 font-black rounded-lg text-xs cursor-pointer">
                    Publikasikan Kode Diskon
                  </button>
                </form>
              )}

              {/* Coupons display */}
              <div className="space-y-3.5">
                {coupons.map(cop => (
                  <div key={cop.id} className="p-3 bg-slate-950/30 border border-slate-850 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-cyan-400 font-extrabold text-xs tracking-wider">{cop.kode}</span>
                      <span className="text-xs font-bold text-slate-300">{cop.diskonPersen}% Potongan</span>
                    </div>

                    <div className="grid grid-cols-2 gap-1 text-[9px] text-slate-500 font-bold border-t border-slate-900 pt-2">
                      <div>Kuota: {cop.kuotaTerpakai} / {cop.kuotaMaksimal} Terpakai</div>
                      <div className="text-right">Expiry: {cop.tanggalKedaluwarsa}</div>
                    </div>
                  </div>
                ))}
              </div>

            </div>

          </div>
        )}

        {/* ----------------- TAB 5: OPERASIONAL & SYSTEM (Notification blast, Campus targets & settings) ----------------- */}
        {activeAdminTab === 'operasional' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-left">
            
            {/* Campus rationalization database manager */}
            <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl lg:col-span-2 space-y-4">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-sm font-black text-white uppercase tracking-wider">Manajemen Target Kampus & Daya Tampung (Dream University)</h3>
                  <p className="text-[11px] text-slate-400">Database daya tampung real-time seluruh PTN se-Indonesia untuk simulasi rasionalisasi kelulusan pilihan program studi siswa.</p>
                </div>
                <button
                  onClick={() => setShowUnivForm(!showUnivForm)}
                  className="p-1 px-1.5 bg-slate-900 border border-slate-800 text-slate-450 hover:text-white rounded text-[10px] font-bold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 inline mr-1" /> PTN Baru
                </button>
              </div>

              {/* Add Univ Target form */}
              {showUnivForm && (
                <form onSubmit={handleAddCampus} className="p-4 bg-slate-950/50 border border-slate-850 rounded-2xl space-y-3 text-xs">
                  <span className="text-[9px] text-[#0df5d3] font-black uppercase tracking-wider block">Tambah Data Daya Tampung PTN</span>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-block font-bold">NAMA UNIVERSITAS (PTN)</label>
                      <input
                        type="text"
                        value={uvPTN}
                        onChange={(e) => setUvPTN(e.target.value)}
                        placeholder="Contoh: Universitas Indonesia"
                        className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-block font-bold">PROGRAM STUDI (PRODI)</label>
                      <input
                        type="text"
                        value={uvProdi}
                        onChange={(e) => setUvProdi(e.target.value)}
                        placeholder="Contoh: S1 Actuaria/Kedokteran"
                        className="w-full bg-[#030712] border border-slate-800 py-1.5 px-3 rounded"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] text-block font-bold">Kuota / Daya Tampung</label>
                      <input
                        type="number"
                        value={uvKuota}
                        onChange={(e) => setUvKuota(Number(e.target.value))}
                        className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2 rounded"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] text-block font-bold">Pendaftar Tahun Lalu</label>
                      <input
                        type="number"
                        value={uvPendaftar}
                        onChange={(e) => setUvPendaftar(Number(e.target.value))}
                        className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2 rounded"
                      />
                    </div>
                  </div>

                  <button type="submit" className="w-full py-2 bg-[#0df5d3] text-slate-950 font-black rounded-lg cursor-pointer">
                    Simpan Database Keketatan PTN
                  </button>
                </form>
              )}

              {/* PTN listings table */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="text-[9px] uppercase font-black text-slate-500 bg-[#030712]/40">
                    <tr>
                      <th className="p-2">Lembaga PTN</th>
                      <th className="p-2">Program Studi</th>
                      <th className="p-2">Kuota Penerimaan</th>
                      <th className="p-2">Peminat</th>
                      <th className="p-2">Keketatan Masuk</th>
                      <th className="p-2 text-right">Opsi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-900 font-semibold text-slate-350">
                    {campuses.map(cp => (
                      <tr key={cp.id} className="hover:bg-slate-900/30">
                        <td className="p-2 text-white font-bold">{cp.ptn}</td>
                        <td className="p-2 text-slate-300">{cp.prodi}</td>
                        <td className="p-2 font-mono text-center">{cp.kuota} Kursi</td>
                        <td className="p-2 font-mono">{cp.pendaftarRiel.toLocaleString()} Siswa</td>
                        <td className="p-2 text-indigo-400 font-bold font-mono">{cp.tingkatKeketatanPersen}% Keketatan</td>
                        <td className="p-2 text-right">
                          <button
                            onClick={() => {
                              setCampuses(campuses.filter(it => it.id !== cp.id));
                              triggerToast("Data PTN dibuang.");
                            }}
                            className="p-1 text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

            </div>

            {/* Notification Blast & System Config side panels */}
            <div className="space-y-6">
              
              {/* Blast system WA panel */}
              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl space-y-3.5">
                <div className="flex items-center gap-2">
                  <BellRing className="w-4.5 h-4.5 text-indigo-400" />
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Blast WhatsApp / Email Massal</h4>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                  Kirim pemberitahuan rilis jadwal UTBK, diskon eksklusif, hingga reminder pengerjaan tryout CBT secara massal ke nomor WhatsApp siswa terdaftar.
                </p>

                <div className="space-y-2.5 text-xs text-left">
                  
                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-bold block">TARGET PENERIMA</label>
                    <select
                      value={blastTarget}
                      onChange={(e: any) => setBlastTarget(e.target.value)}
                      className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2 rounded-lg text-xs"
                    >
                      <option value="ALL">Semua Pengguna Terdaftar ({students.length} Siswa)</option>
                      <option value="Premium">Hanya Siswa Premium ({students.filter(s=>s.statusAkses==='Premium').length} Siswa)</option>
                      <option value="Gratis">Siswa Non-Premium ({students.filter(s=>s.statusAkses==='Gratis').length} Siswa)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-bold block">MEDIA BLAST BROADCAST</label>
                    <select
                      value={blastMedia}
                      onChange={(e: any) => setBlastMedia(e.target.value)}
                      className="w-full bg-[#030712] border border-slate-800 py-1.5 px-2 rounded-lg text-xs"
                    >
                      <option value="WA">WhatsApp Blast API</option>
                      <option value="Email">Email SendGrid API</option>
                      <option value="Both">WhatsApp + Email Multiplexer</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-bold block">TEMPLAT PESAN UTBKPRO</label>
                    <textarea
                      value={blastTemplet}
                      onChange={(e) => setBlastTemplet(e.target.value)}
                      rows={3}
                      className="w-full bg-[#030712] border border-slate-800 p-2 rounded text-[11px] text-slate-350"
                    />
                  </div>

                  <button
                    onClick={handleExecuteBlastNotification}
                    disabled={loading}
                    className="w-full py-2 bg-indigo-500 hover:bg-indigo-600 text-white font-black rounded-xl text-xs cursor-pointer flex items-center justify-center gap-1 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    {loading ? 'Mengirim Broadcast...' : 'Lancarkan Notifikasi Blast'}
                  </button>

                </div>
              </div>

              {/* Maintenance toggle & CSS titles configs */}
              <div className="bg-[#0b1222] border border-slate-800 p-5 rounded-3xl space-y-4">
                <div className="flex items-center gap-2 text-cyan-400">
                  <Settings className="w-4.5 h-4.5" />
                  <h4 className="text-xs font-black text-white uppercase tracking-wider">Pengaturan Platform</h4>
                </div>

                <div className="space-y-3.5 text-xs text-left">
                  
                  <div className="flex items-center justify-between p-2.5 bg-slate-950/40 border border-slate-900 rounded-xl">
                    <div>
                      <div className="font-bold text-white">Mode Pemeliharaan (Maintenance)</div>
                      <div className="text-[9px] text-slate-500 leading-none mt-1">Ubah portal menjadi closed/perbaikan sementara.</div>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        checked={sysMaintenanceMode} 
                        onChange={() => {
                          setSysMaintenanceMode(!sysMaintenanceMode);
                          triggerToast(sysMaintenanceMode ? "Maintenance dinonaktifkan!" : "Server dialihkan ke Mode Pemeliharaan!");
                        }} 
                        className="sr-only peer" 
                      />
                      <div className="w-9 h-5 bg-slate-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-slate-400 after:border-slate-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-cyan-500 peer-checked:after:bg-slate-950" />
                    </label>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-500 font-bold block">JUDUL PLATFORM UTBKPRO</label>
                    <input
                      type="text"
                      className="w-full bg-[#030712] border border-slate-850 py-1 px-2.5 text-xs font-bold text-slate-300"
                      value={sysWebsiteTitle}
                      onChange={(e) => setSysWebsiteTitle(e.target.value)}
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] text-slate-550 font-bold block">LAYANAN CUSTOMER SERVICE (CS)</label>
                    <input
                      type="text"
                      className="w-full bg-[#030712] border border-slate-850 py-1 px-2.5 text-xs text-slate-350"
                      value={sysCsNumber}
                      onChange={(e) => setSysCsNumber(e.target.value)}
                    />
                  </div>

                  <button
                    onClick={() => triggerToast("Pengaturan sistem umum disimpan!")}
                    className="w-full py-1.5 bg-slate-900 hover:bg-slate-950 border border-slate-800 text-slate-300 font-bold rounded-lg text-xs cursor-pointer text-center"
                  >
                    Simpan Konfigurasi Umum
                  </button>

                </div>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
}
