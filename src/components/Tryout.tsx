import React, { useState, useEffect } from 'react';
import { 
  ClipboardList, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  HelpCircle, 
  RefreshCw, 
  AlertTriangle,
  Award,
  BookOpen,
  Bookmark,
  ShieldCheck,
  ArrowLeft,
  Trash2,
  Plus,
  Check,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question } from '../types';

interface TryoutProps {
  onAddHistory: (subject: string, score: number) => void;
  authToken: string | null;
  currentUser?: any;
}

export const getStaticQuestionTingkat = (id: string): string => {
  if (['tps_1', 'tps_2', 'pm_2', 'pm_4_sa', 'lit_2'].includes(id)) return 'sedang';
  if (['tps_3', 'tps_4_tf', 'pm_3_ms'].includes(id)) return 'susah';
  return 'mudah';
};

// Pool of high quality simulated UTBK questions (Extended to support TPS 1-3, PM 1-4, Literasi 1-2)
const defaultStaticQuestions: Question[] = [
  // Sub-test: TPS
  {
    id: 'tps_1',
    subjectId: 'tps',
    type: 'single-choice',
    text: 'Jika Fazar rajin belajar, maka ia lulus UTBK. Jika Fazar lulus UTBK, maka ia ditraktir makan steak. Diketahui malam ini Fazar tidak ditraktir makan steak. Apa kesimpulan yang paling tepat secara logis?',
    options: [
      { key: 'A', text: 'Fazar lulus UTBK namun tidak makan steak.' },
      { key: 'B', text: 'Fazar rajin belajar.' },
      { key: 'C', text: 'Fazar tidak rajin belajar.' },
      { key: 'D', text: 'Fazar rajin belajar namun tidak lulus UTBK.' },
      { key: 'E', text: 'Tidak dapat ditarik kesimpulan yang pasti.' }
    ],
    correctAnswer: 'C',
    explanation: 'Sesuai aturan Modus Tollens: p → q, q → r disederhanakan menjadi p → r. Diketahui penyangkalan akibat r (~r: tidak ditraktir makan steak), maka kesimpulannya juga negasi sebab p (~p: Fazar tidak rajin belajar).'
  },
  {
    id: 'tps_2',
    subjectId: 'tps',
    type: 'single-choice',
    text: 'Nilai x dan y memenuhi sistem persamaan linear: 2x + 3y = 12 dan x - y = 1. Berapakah hasil perkalian x * y?',
    options: [
      { key: 'A', text: '2' },
      { key: 'B', text: '6' },
      { key: 'C', text: '8' },
      { key: 'D', text: '12' },
      { key: 'E', text: '15' }
    ],
    correctAnswer: 'B',
    explanation: 'Dari persamaan kedua, x = y + 1. Substitusikan ke persamaan pertama: 2(y + 1) + 3y = 12 → 2y + 2 + 3y = 12 → 5y = 10 → y = 2. Maka x = 2 + 1 = 3. Hasil dari x * y adalah 3 * 2 = 6.'
  },
  {
    id: 'tps_3',
    subjectId: 'tps',
    type: 'single-choice',
    text: 'Sebuah wadah berisi bola merah dan bola biru dengan rasio jumlah 3:5. Jika ditambahkan 4 bola merah ke dalam wadah, rasionya menjadi 1:1. Berapakah total jumlah seluruh bola mula-mula?',
    options: [
      { key: 'A', text: '8 bola' },
      { key: 'B', text: '12 bola' },
      { key: 'C', text: '16 bola' },
      { key: 'D', text: '20 bola' },
      { key: 'E', text: '24 bola' }
    ],
    correctAnswer: 'C',
    explanation: 'Misalkan jumlah bola merah = 3a dan biru = 5a. Persamaannya menjadi: (3a + 4) / 5a = 1/1 → 3a + 4 = 5a → 2a = 4 → a = 2. Jumlah bola awal adalah 3a + 5a = 8a = 8 * 2 = 16 bola.'
  },
  {
    id: 'tps_4_tf',
    subjectId: 'tps',
    type: 'true-false',
    text: 'Bacalah stimulus data kunjungan perpustakaan berikut:\nSebuah perpustakaan memantau data pengunjung harian. Sebanyak 50% pengunjung membaca koran ilmiah, 40% membaca jurnal teknologi, dan 15% membaca keduanya harian.\n\nTentukan derajat kebenaran pernyataan-pernyataan di bawah ini!',
    options: [],
    correctAnswer: '',
    statements: [
      { id: 'tps_4_tf_s1', text: 'Sebanyak 35% pengunjung hanya membaca koran ilmiah saja.', correctAnswer: 'Benar' },
      { id: 'tps_4_tf_s2', text: 'Persentase pengunjung yang membaca salah satu saja (hanya koran atau hanya jurnal) adalah 60%.', correctAnswer: 'Benar' },
      { id: 'tps_4_tf_s3', text: 'Sebanyak 15% dari total pengunjung tidak membaca koran ataupun jurnal teknologi.', correctAnswer: 'Salah' }
    ],
    explanation: 'Analisis Diagram Venn:\n1. Hanya Koran = 50% - 15% = 35% (Benar).\n2. Hanya Jurnal = 40% - 15% = 25%.\nSatu saja = Hanya koran + Hanya jurnal = 35% + 25% = 60% (Benar).\n3. Membaca minimal satu = 35% + 25% + 15% = 75%. Maka tidak membaca sama sekali = 100% - 75% = 25% (Pernyataan menyebut 15%, maka Salah).'
  },
  {
    id: 'tps_mudah_1',
    subjectId: 'tps',
    type: 'single-choice',
    text: 'Jika hari ini hujan, maka Fazar membawa payung. Hari ini Fazar tidak membawa payung. Apa kesimpulan yang paling tepat?',
    options: [
      { key: 'A', text: 'Hari ini hujan deras.' },
      { key: 'B', text: 'Hari ini tidak hujan.' },
      { key: 'C', text: 'Fazar lupa membawa payung.' },
      { key: 'D', text: 'Hari ini mendung tetapi tidak hujan.' },
      { key: 'E', text: 'Fazar berteduh di halte.' }
    ],
    correctAnswer: 'B',
    explanation: 'Beredasarkan aturan penarikan kesimpulan logis Modus Tollens, p → q dan ~q menghasilkan simpulan ~p (Hari ini tidak hujan).'
  },
  {
    id: 'tps_mudah_2',
    subjectId: 'tps',
    type: 'single-choice',
    text: 'Tentukan angka berikutnya dari pola barisan berikut: 2, 4, 8, 16, ...',
    options: [
      { key: 'A', text: '20' },
      { key: 'B', text: '24' },
      { key: 'C', text: '32' },
      { key: 'D', text: '40' },
      { key: 'E', text: '48' }
    ],
    correctAnswer: 'C',
    explanation: 'Polanya adalah setiap bilangan dikalikan dengan 2 secara berturutan: 2 * 2 = 4, 4 * 2 = 8, 8 * 2 = 16, dan selanjutnya 16 * 2 = 32.'
  },

  // Sub-test: Penalaran Matematika
  {
    id: 'pm_1',
    subjectId: 'matematika',
    type: 'single-choice',
    text: 'Tiga orang siswa, Alif, Bina, dan Cakra, memiliki nilai rata-rata ujian matematika gabungan sebesar 78. Jika nilai ujian Fazar (anak baru) dimasukkan ke dalam kelompok tersebut, nilai rata-ratanya naik menjadi 82. Berapakah nilai matematika milik Fazar?',
    options: [
      { key: 'A', text: '84' },
      { key: 'B', text: '88' },
      { key: 'C', text: '90' },
      { key: 'D', text: '94' },
      { key: 'E', text: '96' }
    ],
    correctAnswer: 'D',
    explanation: 'Total nilai awal (3 anak) = 3 * 78 = 234. Setelah ditambah Fazar (4 anak), total nilai = 4 * 82 = 328. Nilai Fazar = Total baru - Total lama = 328 - 234 = 94.'
  },
  {
    id: 'pm_2',
    subjectId: 'matematika',
    type: 'single-choice',
    text: 'Sebuah toko handphone menjual produk dengan diskon 20%. Apabila pembeli membayar menggunakan Qris kartu debit, toko memberikan diskon tambahan sebesar 5% setelah diskon pertama. Berapa persentase total pemotongan harga riil yang dinikmati pembeli?',
    options: [
      { key: 'A', text: '23%' },
      { key: 'B', text: '24%' },
      { key: 'C', text: '25%' },
      { key: 'D', text: '26%' },
      { key: 'E', text: '28%' }
    ],
    correctAnswer: 'B',
    explanation: 'Diskon bertingkat dihitung berurutan. Harga awal = 100%. Diskon pertama 20% → Sisa harga = 80%. Diskon kedua 5% dari sisa harga → 5% * 80% = 4%. Total diskon = 20% + 4% = 24%.'
  },
  {
    id: 'pm_3_ms',
    subjectId: 'matematika',
    type: 'multi-select',
    text: 'Diberikan persamaan kuadrat f(x) = x² - 4x + 3 = 0. Manakah dari sifat-sifat matematis berikut ini yang BENAR untuk persamaan tersebut? (Pilih semua pernyataan yang benar)',
    options: [
      { key: 'A', text: 'Titik potong grafik dengan sumbu y adalah di koordinat (0, 3).' },
      { key: 'B', text: 'Kedua akar persamaannya adalah positif (x₁ > 0 dan x₂ > 0).' },
      { key: 'C', text: 'Nilai optimum minimum grafiknya berada pada x = 2.' },
      { key: 'D', text: 'Diskriminan dari persamaan kuadrat tersebut bernilai negatif.' },
      { key: 'E', text: 'Salah satu akar persamaannya bernilai x = -1.' }
    ],
    correctAnswer: 'A,B,C',
    explanation: 'Mari periksa:\n- A: f(0) = 3, maka titik potong sumbu y adalah (0, 3) (Benar).\n- B: Faktorisasi (x-1)(x-3) = 0 menghasilkan akar x₁ = 1 dan x₂ = 3, keduanya positif (Benar).\n- C: Sumbu simetri x = -b / (2a) = -(-4) / 2 = 2. Ini adalah nilai pembuat optimum minimum (Benar).\n- D: Diskriminan D = b²-4ac = 16-12 = 4 (bilangan positif, karena memiliki 2 akar rill, maka Salah).\n- E: Akar-akarnya adalah 1 dan 3, bukan -1 (Salah).'
  },
  {
    id: 'pm_4_sa',
    subjectId: 'matematika',
    type: 'short-answer',
    text: 'Diberikan barisan geometri dengan suku pertama (a) = 5 dan rasio (r) = 2. Tentukanlah nilai suku ke-5 (U₅) suku barisan geometri tersebut! (Ketikkan jawaban Anda secara langsung berbentuk kode angka bulat)',
    options: [],
    correctAnswer: '80',
    explanation: 'Rumus suku ke-n barisan geometri: U_n = a * r^(n-1).\nSuku ke-5 (U₅) = 5 * 2^(5-1) = 5 * 2^4 = 5 * 16 = 80.'
  },

  // Sub-test: Literasi
  {
    id: 'lit_1',
    subjectId: 'literasi',
    type: 'single-choice',
    text: 'Semua mahasiswa PTN wajib mengikuti mata kuliah dasar. Beberapa orang yang mengikuti mata kuliah dasar adalah anggota organisasi pecinta alam. Simpulan yang tepat adalah...',
    options: [
      { key: 'A', text: 'Semua mahasiswa PTN adalah pecinta alam.' },
      { key: 'B', text: 'Semua pecinta alam adalah mahasiswa PTN.' },
      { key: 'C', text: 'Beberapa mahasiswa PTN mengikuti organisasi pecinta alam.' },
      { key: 'D', text: 'Tidak ada mahasiswa PTN yang mengikuti pecinta alam.' },
      { key: 'E', text: 'Semua mahasiswa PTN wajib bergabung ke pecinta alam.' }
    ],
    correctAnswer: 'C',
    explanation: 'Karena semua mahasiswa PTN wajib mengambil MK dasar, sebagian dari mereka yang mengambil MK dasar merupakan pecinta alam. Maka konklusi logisnya beberapa mahasiswa PTN merupakan anggota pecinta alam.'
  },
  {
    id: 'lit_2',
    subjectId: 'literasi',
    type: 'single-choice',
    text: 'In standard academic essays, the phrase "In light of the data" is best interpreted as showing which of the following logical transitions?',
    options: [
      { key: 'A', text: 'To present a contrasting counter-perspective.' },
      { key: 'B', text: 'To transition into a chronological timeline.' },
      { key: 'C', text: 'To elaborate a logical conclusion backed by evidence.' },
      { key: 'D', text: 'To indicate speculative hypothetical opinions.' },
      { key: 'E', text: 'To introduce historical background information.' }
    ],
    correctAnswer: 'C',
    explanation: 'The phrase "In light of the data" acts as a conclusive transition statement, indicating that the preceding evidence/data forms the rationale for the subsequent logical deduction.'
  }
];

export default function Tryout({ onAddHistory, authToken, currentUser }: TryoutProps) {
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin' || 
                  currentUser?.email?.toLowerCase().includes('admin') || 
                  currentUser?.email?.toLowerCase() === 'abu@gmail.com' ||
                  authToken?.toLowerCase().includes('admin') || 
                  currentUser?.id === 'u_admin';

  // Tryout stages: 'setup' | 'quiz' | 'result' | 'admin'
  const [stage, setStage] = useState<'setup' | 'quiz' | 'result' | 'admin'>('setup');
  const [selectedCategory, setSelectedCategory] = useState<'tps' | 'matematika' | 'literasi'>('tps');
  const [selectedDifficulty, setSelectedDifficulty] = useState<'Semua' | 'Mudah' | 'Sedang' | 'Susah'>('Semua');
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  // Loaded Question pool list supporting custom questions
  const [questionsList, setQuestionsList] = useState<Question[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_custom_questions');
      if (saved) {
        return [...defaultStaticQuestions, ...JSON.parse(saved)];
      }
    } catch (e) {
      console.error("Gagal membaca bank soal kustom kearifan lokal:", e);
    }
    return defaultStaticQuestions;
  });

  // Synchronize tryout question bank with live API database from Railway backend on mount / auth change
  useEffect(() => {
    const syncLiveQuestions = async () => {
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
            const mapped = rawList.map((q: any) => {
              const mapelStr = String(q.mapel || q.subjectId || '').toUpperCase();
              let matchedCategory: 'tps' | 'matematika' | 'literasi' = 'tps';
              if (
                mapelStr.includes('MATEMATIKA') || 
                mapelStr.includes('SAINTEK') || 
                mapelStr.includes('PM') || 
                mapelStr.includes('PENALARAN')
              ) {
                matchedCategory = 'matematika';
              } else if (
                mapelStr.includes('LITERASI') || 
                mapelStr.includes('BAHASA') || 
                mapelStr.includes('INDONESIA') || 
                mapelStr.includes('INGGRIS')
              ) {
                matchedCategory = 'literasi';
              }
              return mapLiveToFrontendQuestion(q, matchedCategory);
            });
            
            const customSaved = JSON.parse(localStorage.getItem('utbkpro_custom_questions') || '[]');
            setQuestionsList([...mapped, ...customSaved]);
            console.log("Successfully synchronized tryout questions with live Railway backend:", mapped.length);
          }
        }
      } catch (err) {
        console.error("Gagal sinkronisasi bank soal live dari Railway:", err);
      }
    };
    syncLiveQuestions();
  }, [authToken]);

  // Admin form and question list parameters
  const [adminSubject, setAdminSubject] = useState<'tps' | 'matematika' | 'literasi'>('tps');
  const [adminType, setAdminType] = useState<'single-choice' | 'true-false' | 'multi-select' | 'short-answer'>('single-choice');
  const [adminText, setAdminText] = useState('');
  const [adminExplanation, setAdminExplanation] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [optE, setOptE] = useState('');
  const [adminCorrectSingle, setAdminCorrectSingle] = useState<'A' | 'B' | 'C' | 'D' | 'E'>('A');
  const [adminCorrectMulti, setAdminCorrectMulti] = useState<Record<string, boolean>>({
    A: false, B: false, C: false, D: false, E: false
  });
  const [adminCorrectShort, setAdminCorrectShort] = useState('');
  const [tfStatements, setTfStatements] = useState<{ id: string; text: string; correctAnswer: 'Benar' | 'Salah' }[]>([
    { id: 'st_1', text: 'Pernyataan Analisis Pertama', correctAnswer: 'Benar' },
    { id: 'st_2', text: 'Pernyataan Analisis Kedua', correctAnswer: 'Salah' }
  ]);

  // Quiz status
  const [currentQuestions, setCurrentQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, any>>({});
  const [timeLeft, setTimeLeft] = useState(900); // Dynamic mins based on count
  const [isTimerActive, setIsTimerActive] = useState(false);

  // Bookmarking controller helper
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_bookmarks');
      if (saved) {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => item.question.id);
      }
    } catch {}
    return [];
  });

  // Helper to evaluate answer correction dynamically
  const checkAnswerCorrectionStatus = (q: Question) => {
    if (typeof q.isCorrectRef === 'boolean') {
      return q.isCorrectRef;
    }
    const qType = q.type || 'single-choice';
    const ans = selectedAnswers[q.id];
    if (!ans) return false;
    if (qType === 'single-choice') {
      return String(ans).trim().toUpperCase() === String(q.correctAnswer).trim().toUpperCase();
    } else if (qType === 'multi-select') {
      const userKeys = Array.isArray(ans) ? [...ans].sort().join(',') : '';
      const correctKeys = q.correctAnswer ? q.correctAnswer.split(',').map(s => s.trim()).sort().join(',') : '';
      return userKeys === correctKeys;
    } else if (qType === 'short-answer') {
      return typeof ans === 'string' && ans.trim().toUpperCase() === q.correctAnswer.trim().toUpperCase();
    } else if (qType === 'true-false') {
      let allCorrect = true;
      (q.statements || []).forEach(stmt => {
        const userVal = ans[stmt.id];
        if (userVal !== stmt.correctAnswer) {
          allCorrect = false;
        }
      });
      return allCorrect;
    }
    return false;
  };

  const getCorrectAnswersCount = () => {
    let count = 0;
    currentQuestions.forEach(q => {
      if (checkAnswerCorrectionStatus(q)) {
        count += 1;
      }
    });
    return count;
  };

  const formatUserAnswer = (q: Question) => {
    const qType = q.type || 'single-choice';
    const ans = selectedAnswers[q.id];
    if (!ans) return 'Tidak diisi';
    if (qType === 'single-choice') return `Pilihan ${ans}`;
    if (qType === 'multi-select') {
      return Array.isArray(ans) ? `Pilihan: [${ans.sort().join(', ')}]` : String(ans);
    }
    if (qType === 'short-answer') return `Isian: ${ans}`;
    if (qType === 'true-false') {
      return typeof ans === 'object' ? Object.keys(ans).map(k => {
        const title = (q.statements || []).find(s => s.id === k)?.text || '';
        return `"${title.slice(0, 15)}...": ${ans[k]}`;
      }).join(' | ') : 'Tidak diisi';
    }
    return String(ans);
  };

  const formatCorrectAnswer = (q: Question) => {
    const qType = q.type || 'single-choice';
    if (qType === 'single-choice') return `Pilihan ${q.correctAnswer}`;
    if (qType === 'multi-select') return `Pilihan: [${q.correctAnswer}]`;
    if (qType === 'short-answer') return `Isian: ${q.correctAnswer}`;
    if (qType === 'true-false') {
      return (q.statements || []).map(s => `"${s.text.slice(0, 15)}...": ${s.correctAnswer}`).join(' | ');
    }
    return String(q.correctAnswer);
  };

  const toggleBookmark = (q: Question) => {
    try {
      const saved = localStorage.getItem('utbkpro_bookmarks');
      let currentBookmarks = saved ? JSON.parse(saved) : [];
      const index = currentBookmarks.findIndex((item: any) => item.question.id === q.id);
      
      let updatedIds = [...bookmarkedIds];
      if (index > -1) {
        // Remove it
        currentBookmarks.splice(index, 1);
        updatedIds = updatedIds.filter(id => id !== q.id);
      } else {
        // Add it
        currentBookmarks.push({
          id: `book_${Date.now()}`,
          savedAt: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
          notes: '',
          question: q
        });
        updatedIds.push(q.id);
      }
      localStorage.setItem('utbkpro_bookmarks', JSON.stringify(currentBookmarks));
      setBookmarkedIds(updatedIds);
    } catch (e) {
      console.error(e);
    }
  };

  // Admin: Save Question Handler
  const handleAddCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminText.trim()) return;

    let finalizedCorrectAnswer = '';
    let finalizedOptions: { key: string; text: string }[] = [];
    let finalizedStatements: { id: string; text: string; correctAnswer: 'Benar' | 'Salah' }[] = [];

    if (adminType === 'single-choice') {
      finalizedOptions = [
        { key: 'A', text: optA || 'Opsi A' },
        { key: 'B', text: optB || 'Opsi B' },
        { key: 'C', text: optC || 'Opsi C' },
        { key: 'D', text: optD || 'Opsi D' },
        { key: 'E', text: optE || 'Opsi E' }
      ];
      finalizedCorrectAnswer = adminCorrectSingle;
    } else if (adminType === 'multi-select') {
      finalizedOptions = [
        { key: 'A', text: optA || 'Opsi A' },
        { key: 'B', text: optB || 'Opsi B' },
        { key: 'C', text: optC || 'Opsi C' },
        { key: 'D', text: optD || 'Opsi D' },
        { key: 'E', text: optE || 'Opsi E' }
      ];
      const selected = Object.keys(adminCorrectMulti).filter(k => adminCorrectMulti[k]);
      if (selected.length === 0) {
        alert("Pilih setidaknya satu opsi benar untuk tipe pilihan ganda lebih dari satu jawaban!");
        return;
      }
      finalizedCorrectAnswer = selected.join(',');
    } else if (adminType === 'short-answer') {
      if (!adminCorrectShort.trim()) {
        alert("Ketikkan jawaban isian singkat berformat angka bulat!");
        return;
      }
      finalizedCorrectAnswer = adminCorrectShort.trim();
    } else if (adminType === 'true-false') {
      finalizedStatements = tfStatements.map((stmt, sIdx) => ({
        id: `stmt_${Date.now()}_${sIdx}`,
        text: stmt.text || `Pernyataan ke-${sIdx + 1}`,
        correctAnswer: stmt.correctAnswer
      }));
    }

    const newQ: Question = {
      id: `custom_${Date.now()}`,
      subjectId: adminSubject,
      type: adminType,
      text: adminText,
      options: finalizedOptions,
      correctAnswer: finalizedCorrectAnswer,
      statements: finalizedStatements,
      explanation: adminExplanation.trim() || 'Pembahasan kunci jawaban telah dikonfirmasi oleh sistem admin.'
    };

    const currentCustom = JSON.parse(localStorage.getItem('utbkpro_custom_questions') || '[]');
    const updatedCustom = [...currentCustom, newQ];
    localStorage.setItem('utbkpro_custom_questions', JSON.stringify(updatedCustom));

    setQuestionsList([...defaultStaticQuestions, ...updatedCustom]);

    // Reset Form
    setAdminText('');
    setAdminExplanation('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setOptE('');
    setAdminCorrectShort('');
    setTfStatements([
      { id: 'st_1', text: 'Pernyataan Analisis Pertama', correctAnswer: 'Benar' },
      { id: 'st_2', text: 'Pernyataan Analisis Kedua', correctAnswer: 'Salah' }
    ]);
    alert("✓ Soal baru UTBK-SNBT berhasil ditambahkan ke bank soal!");
  };

  // Admin: Delete Question Handler
  const handleDeleteQuestion = (qId: string) => {
    if (qId.startsWith('custom_')) {
      const currentCustom = JSON.parse(localStorage.getItem('utbkpro_custom_questions') || '[]');
      const filteredCustom = currentCustom.filter((q: Question) => q.id !== qId);
      localStorage.setItem('utbkpro_custom_questions', JSON.stringify(filteredCustom));
      setQuestionsList([...defaultStaticQuestions, ...filteredCustom]);
    } else {
      alert("Soal bawaan simulasi (default) tidak dapat dihapus demi konsistensi CBT.");
    }
  };

  const mapLiveToFrontendQuestion = (q: any, category: string): any => {
    let type = 'single-choice';
    const rawTipe = (q.tipe || q.type || '').toUpperCase();
    if (rawTipe === 'SINGLE_CHOICE') type = 'single-choice';
    else if (rawTipe === 'MULTIPLE_CHOICE') type = 'multiple-choice';
    else if (rawTipe === 'TRUE_FALSE') type = 'true-false';
    else if (rawTipe === 'SHORT_ANSWER') type = 'short-answer';

    let options: any[] = [];
    let statements: any[] = [];

    if (type === 'true-false') {
      let answerArray: string[] = [];
      if (typeof q.jawaban === 'object' && q.jawaban !== null) {
        if (Array.isArray(q.jawaban)) {
          answerArray = q.jawaban.map(String);
        } else {
          answerArray = Object.entries(q.jawaban).sort((a,b) => Number(a[0]) - Number(b[0])).map(([_, v]) => String(v));
        }
      } else if (typeof q.correctAnswer === 'string') {
        answerArray = q.correctAnswer.split(',');
      } else if (typeof q.jawaban === 'string') {
        answerArray = q.jawaban.split(',');
      }

      if (Array.isArray(q.opsi)) {
        statements = q.opsi.map((stmt: string, i: number) => ({
          id: `${q.id}_s${i}`,
          text: stmt,
          correctAnswer: answerArray[i] || 'Benar'
        }));
      } else if (q.opsi && typeof q.opsi === 'object') {
        statements = Object.entries(q.opsi).map(([key, val], i) => ({
          id: `${q.id}_s${key}`,
          text: String(val),
          correctAnswer: answerArray[i] || 'Benar'
        }));
      }
    } else {
      if (q.opsi && !Array.isArray(q.opsi)) {
        options = Object.entries(q.opsi).map(([key, val]) => ({
          key,
          text: String(val)
        }));
      } else if (Array.isArray(q.opsi)) {
        options = q.opsi.map((txt: string, i: number) => ({
          key: String.fromCharCode(65 + i),
          text: txt
        }));
      } else if (Array.isArray(q.options)) {
        options = q.options;
      }
    }

    let correctAnswer = q.jawaban || q.correctAnswer || 'A';
    if (typeof correctAnswer === 'object' && correctAnswer !== null) {
      if (Array.isArray(correctAnswer)) {
        correctAnswer = correctAnswer.join(',');
      } else {
        correctAnswer = String(correctAnswer);
      }
    }

    return {
      id: q.id,
      subjectId: category,
      subtopic: q.tingkat || q.subtopic || "Penyelarasan API Live",
      text: q.pertanyaan || q.text || "",
      options,
      statements: statements.length > 0 ? statements : undefined,
      correctAnswer: String(correctAnswer),
      explanation: q.pembahasan || q.explanation || "Pembahasan lengkap tersedia di dashboard hasil ujian.",
      type,
      weight: q.weight || 100
    };
  };

  // Load questions for the subtest
  const startTryout = async () => {
    setActiveSessionId(null);
    let questionsToUse = questionsList.filter(q => {
      const matchCat = q.subjectId === selectedCategory;
      if (!matchCat) return false;
      if (selectedDifficulty === 'Semua') return true;
      const lvl = q.id.startsWith('custom_') ? 'sedang' : getStaticQuestionTingkat(q.id);
      const targetDiff = selectedDifficulty.toLowerCase();
      if (targetDiff === 'susah') {
        return lvl === 'susah' || lvl === 'sulit';
      }
      return lvl === targetDiff;
    });
    
    // Attempt live fetch from /api/v1/soal matching selectedCategory and backend layout
    try {
      // Map frontend category to live backend database subjects (TPS, Penalaran Matematika, Literasi Bahasa Indonesia, etc.)
      const mapelName = selectedCategory === 'tps' ? 'TPS' : selectedCategory === 'matematika' ? 'Penalaran Matematika' : 'Literasi Bahasa Indonesia';
      const headers: Record<string, string> = {};
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      let url = `/api/v1/soal?mapel=${encodeURIComponent(mapelName)}`;
      if (selectedDifficulty !== 'Semua') {
        const dbTingkat = selectedDifficulty === 'Susah' ? 'sulit' : selectedDifficulty.toLowerCase();
        url += `&tingkat=${encodeURIComponent(dbTingkat)}`;
      }
      const response = await fetch(url, {
        headers
      });
      if (response.ok) {
        const result = await response.json();
        const dataArr = result.data || result;
        if (Array.isArray(dataArr) && dataArr.length > 0) {
          const mappedQuestions = dataArr.map((q: any) => mapLiveToFrontendQuestion(q, selectedCategory));
          questionsToUse = mappedQuestions;
          console.log("Menggunakan soal live dari API v1: /api/v1/soal");
        }
      }
    } catch (err) {
      console.warn("Gagal fetch live /api/v1/soal, menggunakan data lokal:", err);
    }

    if (questionsToUse.length === 0) {
      alert("Kategori dengan tingkat kesulitan ini tidak memiliki soal aktif di bank soal Anda.");
      return;
    }

    // Try starting a live practice/tryout session on the backend
    try {
      const mapelName = selectedCategory === 'tps' ? 'TPS' : selectedCategory === 'matematika' ? 'Penalaran Matematika' : 'Literasi Bahasa Indonesia';
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      const startRes = await fetch('/api/v1/latihan/mulai', {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          mapel: mapelName, 
          jumlah: questionsToUse.length,
          tingkat: selectedDifficulty === 'Semua' ? undefined : (selectedDifficulty === 'Susah' ? 'sulit' : selectedDifficulty.toLowerCase())
        })
      });
      if (startRes.ok) {
        const startData = await startRes.json();
        const startPayload = startData.data || startData;
        const sessionId = startData.sessionId || startPayload.id || startPayload.sessionId;
        if (sessionId) {
          setActiveSessionId(sessionId);
          console.log("Successfully created live latihan/tryout session v1 on server:", sessionId);
          
          const rawQ = startData.questions || startPayload.questions || startPayload.soal || [];
          if (Array.isArray(rawQ) && rawQ.length > 0) {
            const mappedQuestions = rawQ.map((q: any) => mapLiveToFrontendQuestion(q, selectedCategory));
            questionsToUse = mappedQuestions;
          }
        }
      }
    } catch (err) {
      console.warn("Could not register live practice session on server, falling back:", err);
    }

    setCurrentQuestions(questionsToUse);
    setCurrentIdx(0);
    setSelectedAnswers({});
    setTimeLeft(questionsToUse.length * 150); // 2.5 minutes per question dynamically
    setStage('quiz');
    setIsTimerActive(true);
  };

  // Timer tick effect
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isTimerActive && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerActive) {
      setIsTimerActive(false);
      handleSubmitTryout();
    }
    return () => clearInterval(timer);
  }, [isTimerActive, timeLeft]);

  // Format timer text
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Select option handler
  const handleAnswerSelect = (optionKey: string) => {
    const activeQuestion = currentQuestions[currentIdx];
    setSelectedAnswers(prev => ({
      ...prev,
      [activeQuestion.id]: optionKey
    }));
  };

  // Calculate score & finish
  const handleSubmitTryout = async () => {
    setIsTimerActive(false);
    
    let correctCount = 0;
    currentQuestions.forEach(q => {
      const qType = q.type || 'single-choice';
      const ans = selectedAnswers[q.id];

      if (qType === 'single-choice') {
        if (ans === q.correctAnswer) {
          correctCount += 1;
        }
      } else if (qType === 'multi-select') {
        const userKeys = Array.isArray(ans) ? [...ans].sort().join(',') : '';
        const correctKeys = q.correctAnswer.split(',').map(s => s.trim()).sort().join(',');
        if (userKeys === correctKeys) {
          correctCount += 1;
        }
      } else if (qType === 'short-answer') {
        if (typeof ans === 'string' && ans.trim() === q.correctAnswer.trim()) {
          correctCount += 1;
        }
      } else if (qType === 'true-false') {
        let allCorrect = true;
        (q.statements || []).forEach(stmt => {
          const userVal = ans ? ans[stmt.id] : undefined;
          if (userVal !== stmt.correctAnswer) {
            allCorrect = false;
          }
        });
        if (allCorrect && q.statements && q.statements.length > 0) {
          correctCount += 1;
        }
      }
    });

    // Simulated UTBK scale score (mean 500, range 150 - 1000)
    const scoreVal = Math.round((correctCount / currentQuestions.length) * 600 + 400);

    const subtestName = selectedCategory === 'tps' ? 'TPS - Logika Kuantitatif' :
                        selectedCategory === 'matematika' ? 'Penalaran Matematika' :
                        'Literasi Bahasa Indonesia & Inggris';

    onAddHistory(subtestName, scoreVal);

    // Call live submit endpoint if session exists
    if (activeSessionId) {
      try {
        const payload = {
          jawabans: Object.keys(selectedAnswers).map(qId => ({
            soalId: qId,
            jawaban: selectedAnswers[qId]
          }))
        };
        const headers: Record<string, string> = { 'Content-Type': 'application/json' };
        if (authToken) {
          headers['Authorization'] = `Bearer ${authToken}`;
        }
        const submitResponse = await fetch(`/api/v1/latihan/${activeSessionId}/submit`, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload)
        });
        
        if (submitResponse.ok) {
          console.log("Successfully posted tryout answers to live API v1!");
          // Fetch complete verified session details to get correct keys and explanations!
          const detailRes = await fetch(`/api/v1/latihan/${activeSessionId}`, { headers });
          if (detailRes.ok) {
            const detailPayload = await detailRes.json();
            const detailData = detailPayload.data || detailPayload;
            
            let updatedQuestions = [];
            if (detailData.jawabans && Array.isArray(detailData.jawabans)) {
              updatedQuestions = detailData.jawabans.map((j: any) => ({
                id: j.soal?.id || j.soalId,
                subjectId: selectedCategory,
                subtopic: j.soal?.tingkat || "CBT Aligns",
                text: j.soal?.pertanyaan || j.soal?.text || "",
                options: j.soal?.opsi 
                  ? Object.entries(j.soal.opsi).map(([key, val]) => ({ key, text: String(val) }))
                  : (j.soal?.options || []),
                correctAnswer: j.kunciJawaban || j.soal?.correctAnswer || "A",
                explanation: j.soal?.pembahasan || j.soal?.explanation || "",
                type: 'single-choice',
                isCorrectRef: j.benar,
                userAnswerRef: j.jawabanUser
              }));
            } else if (detailData.questions && Array.isArray(detailData.questions)) {
              updatedQuestions = detailData.questions.map((q: any) => {
                const userAnswer = detailData.answers ? detailData.answers[q.id] : "";
                const isCorrect = userAnswer === q.correctAnswer;
                return {
                  id: q.id,
                  subjectId: selectedCategory,
                  subtopic: q.tingkat || q.subtopic || "CBT Aligns",
                  text: q.pertanyaan || q.text || "",
                  options: q.opsi 
                    ? Object.entries(q.opsi).map(([key, val]) => ({ key, text: String(val) }))
                    : (q.options || []),
                  correctAnswer: q.correctAnswer || "A",
                  explanation: q.explanation || q.pembahasan || "",
                  type: 'single-choice',
                  isCorrectRef: isCorrect,
                  userAnswerRef: userAnswer
                };
              });
            }

            if (updatedQuestions.length > 0) {
              setCurrentQuestions(updatedQuestions);
              // Set selected answers
              const freshAnswers: Record<string, any> = {};
              updatedQuestions.forEach((q: any) => {
                freshAnswers[q.id] = q.userAnswerRef;
              });
              setSelectedAnswers(freshAnswers);
              
              const backendRealScore = detailData.skor || detailData.score || scoreVal;
              onAddHistory(subtestName, backendRealScore);
              setStage('result');
              return;
            }
          }
        }
      } catch (err) {
        console.warn("Failed to post tryout results to backend:", err);
      }
    }

    setStage('result');
  };

  const getSubtestTitle = () => {
    if (selectedCategory === 'tps') return 'Tes Potensi Skolastik (TPS)';
    if (selectedCategory === 'matematika') return 'Penalaran Matematika';
    return 'Literasi Bahasa & Pemahaman';
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-cyan-400" /> Simulasi Tryout Mandiri (CBT Mode)
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Persiapan simulasi real-time. Melatih ketangkasan berpikir taktis di bawah batasan waktu ketat.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {stage === 'setup' && isAdmin && (
            <button
              type="button"
              onClick={() => setStage('admin')}
              className="px-4 py-2 rounded-xl bg-cyan-950 text-cyan-400 border border-cyan-800/40 hover:bg-cyan-900 transition-all font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shadow-lg shadow-cyan-900/15"
            >
              <ShieldCheck className="w-4 h-4" /> Mode Admin (Buat Soal)
            </button>
          )}

          {stage === 'quiz' && (
            <div className="flex items-center gap-2 bg-rose-950/40 border border-rose-500/20 px-4 py-2 rounded-xl text-rose-300 font-mono font-bold">
              <Clock className="w-4 h-4 text-rose-400 animate-pulse" />
              <span className="text-sm">{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        
        {/* SETUP SCREEN */}
        {stage === 'setup' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-slate-900/40 border border-sky-900/20 p-6 rounded-2xl space-y-6"
          >
            <div className="text-center max-w-lg mx-auto space-y-2">
              <span className="text-[10px] bg-cyan-950 text-cyan-400 border border-cyan-500/10 px-3 py-1 rounded-full font-extrabold uppercase tracking-widest leading-none">
                Sistem Penilaian IRT Rill
              </span>
              <h2 className="text-lg font-bold text-white">Pilih Sub-tes Pembelajaran</h2>
              <p className="text-xs text-slate-400">
                Pilih paket sub-tes UTBK-SNBT yang ingin kamu simulasikan siang ini.
              </p>
            </div>

            {/* Menu options grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
              {(['tps', 'matematika', 'literasi'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`p-5 rounded-xl border text-left transition-all gap-3 flex flex-col justify-between ${
                    selectedCategory === cat 
                      ? 'bg-cyan-950/40 border-cyan-400 shadow-md shadow-cyan-500/5' 
                      : 'bg-slate-900/30 border-sky-950/50 hover:border-sky-900/60'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest block mb-1">
                      {cat === 'tps' ? 'Tes Utama' : cat === 'matematika' ? 'PM' : 'Literasi'}
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      {cat === 'tps' ? 'Tes Potensi Skolastik' : 
                       cat === 'matematika' ? 'Penalaran Matematika' : 'Literasi Bahasa'}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-1 lines-clamp-2">
                      {cat === 'tps' ? 'Silogisme, analisis aljabar linear dasar, bilangan gambar.' : 
                       cat === 'matematika' ? 'Aritmatika sosial rill, statistika data kuadrat, peluang.' : 
                       'Pemahaman bacaan teks akademik Indonesia & Inggris.'}
                    </p>
                  </div>
                  
                  <span className="text-[10px] text-cyan-400 font-mono font-bold block mt-3 text-right">
                    {questionsList.filter(q => q.subjectId === cat).length} Soal | {Math.round((questionsList.filter(q => q.subjectId === cat).length * 150) / 60)} Menit
                  </span>
                </button>
              ))}
            </div>

            {/* Difficulty Selection */}
            <div className="max-w-md mx-auto bg-slate-950/60 p-4 rounded-2xl border border-sky-950/50 space-y-2.5">
              <span className="text-xs text-slate-300 font-bold block text-center uppercase tracking-wider">
                Tingkat Kesulitan (Tingkat Soal)
              </span>
              <div className="flex bg-slate-900/80 p-1 rounded-xl border border-sky-950/85 flex-row gap-1">
                {(['Semua', 'Mudah', 'Sedang', 'Susah'] as const).map(diff => (
                  <button
                    key={diff}
                    type="button"
                    onClick={() => setSelectedDifficulty(diff)}
                    className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${
                      selectedDifficulty === diff
                        ? 'bg-cyan-500 text-slate-950 font-black shadow-md shadow-cyan-500/10'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/40'
                    }`}
                  >
                    {diff}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center justify-center pt-4">
              <button
                onClick={startTryout}
                className="bg-cyan-500 hover:bg-cyan-600 font-extrabold text-xs text-slate-950 px-8 py-3.5 rounded-xl flex items-center gap-2 active:scale-95 transition-all shadow-lg shadow-cyan-500/10"
              >
                Mulai Simulasi Tryout Sekarang <ChevronRight className="w-4 h-4" />
              </button>
              <span className="text-[11px] text-slate-500 font-semibold mt-3">
                ⚠️ Timer akan otomatis berjalan sesaat setelah ujian dimulai.
              </span>
            </div>
          </motion.div>
        )}

        {/* ADMIN MANAGEMENT PANEL SCREEN */}
        {stage === 'admin' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="bg-slate-900/40 border border-sky-900/20 p-6 rounded-2xl space-y-6"
          >
            <div className="flex items-center justify-between border-b border-sky-950/40 pb-4">
              <button
                type="button"
                onClick={() => setStage('setup')}
                className="px-4 py-2 bg-slate-950 text-slate-400 border border-sky-950/60 rounded-xl font-bold text-xs flex items-center gap-2 hover:bg-slate-900 hover:text-white transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Simulasi
              </button>
              <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-cyan-400" /> PANEL ADMIN: BANK SOAL UTBK
              </h3>
            </div>

            {/* Grid of panels */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              
              {/* Add form */}
              <form onSubmit={handleAddCustomQuestion} className="lg:col-span-3 bg-slate-950 p-5 rounded-2xl border border-sky-950 space-y-4 text-left">
                <div className="border-b border-sky-950/50 pb-2 mb-2">
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Tambah Soal Baru</h4>
                  <p className="text-[11px] text-slate-500">Mendukung format ujian UTBK-SNBT resmi secara presisi.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Subject select */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase select-none">Mata Uji (Sub-tes)</label>
                    <select
                      value={adminSubject}
                      onChange={(e: any) => setAdminSubject(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-sky-950 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="tps">Tes Potensi Skolastik (TPS)</option>
                      <option value="matematika">Penalaran Matematika (PM)</option>
                      <option value="literasi">Literasi Bahasa</option>
                    </select>
                  </div>

                  {/* Question type select */}
                  <div className="space-y-1">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase select-none">Tipe Soal UTBK</label>
                    <select
                      value={adminType}
                      onChange={(e: any) => setAdminType(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-900 border border-sky-950 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="single-choice">Pilihan Ganda Sederhana</option>
                      <option value="multi-select">Pilihan Ganda Kompleks (Lebih dari 1 benar)</option>
                      <option value="true-false">Tabel Benar / Salah (True-False Statement)</option>
                      <option value="short-answer">Isian Singkat (Numeric Bulat)</option>
                    </select>
                  </div>
                </div>

                {/* Stimulus / Question text input */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold block uppercase select-none">Pertanyaan / Deskripsi Soal (Stimulus)</label>
                  <textarea
                    rows={3}
                    placeholder="Tuliskan stimulus teks, narasi kasus, atau deskripsi pertanyaan kuantitatif di sini..."
                    value={adminText}
                    onChange={(e) => setAdminText(e.target.value)}
                    required
                    className="w-full px-3 py-2 bg-slate-900 border border-sky-950 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 placeholder:text-slate-600 resize-y"
                  />
                </div>

                {/* Conditional inputs depending on question type */}
                {(adminType === 'single-choice' || adminType === 'multi-select') && (
                  <div className="space-y-3 p-3 bg-slate-900/60 rounded-xl border border-sky-950">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase block tracking-wider mb-2">Definisikan Opsi Jawaban (A s.d. E)</span>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-bold block">Opsi A</label>
                        <input type="text" placeholder="Isi teks Opsi A" value={optA} onChange={(e) => setOptA(e.target.value)} className="w-full px-3 py-2 bg-slate-1050 border border-sky-950 rounded-lg text-xs text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-bold block">Opsi B</label>
                        <input type="text" placeholder="Isi teks Opsi B" value={optB} onChange={(e) => setOptB(e.target.value)} className="w-full px-3 py-2 bg-slate-1050 border border-sky-950 rounded-lg text-xs text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-bold block">Opsi C</label>
                        <input type="text" placeholder="Isi teks Opsi C" value={optC} onChange={(e) => setOptC(e.target.value)} className="w-full px-3 py-2 bg-slate-1050 border border-sky-950 rounded-lg text-xs text-white" />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] text-slate-500 font-bold block">Opsi D</label>
                        <input type="text" placeholder="Isi teks Opsi D" value={optD} onChange={(e) => setOptD(e.target.value)} className="w-full px-3 py-2 bg-slate-1050 border border-sky-950 rounded-lg text-xs text-white" />
                      </div>
                      <div className="space-y-1 sm:col-span-2">
                        <label className="text-[9px] text-slate-500 font-bold block">Opsi E</label>
                        <input type="text" placeholder="Isi teks Opsi E" value={optE} onChange={(e) => setOptE(e.target.value)} className="w-full px-3 py-2 bg-slate-1050 border border-sky-950 rounded-lg text-xs text-white" />
                      </div>
                    </div>

                    {/* Choose correct letter */}
                    {adminType === 'single-choice' && (
                      <div className="space-y-1 pt-2">
                        <label className="text-[10px] text-slate-400 font-bold block uppercase">Kunci Jawaban Benar</label>
                        <div className="flex items-center gap-1.5">
                          {(['A', 'B', 'C', 'D', 'E'] as const).map((lettr) => (
                            <button
                              key={lettr}
                              type="button"
                              onClick={() => setAdminCorrectSingle(lettr)}
                              className={`flex-1 py-1 px-1.5 text-center text-xs font-bold rounded-lg border transition-all cursor-pointer ${
                                adminCorrectSingle === lettr 
                                  ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300' 
                                  : 'bg-slate-950 border-sky-950 text-slate-400'
                              }`}
                            >
                              {lettr}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Choose multiple letters */}
                    {adminType === 'multi-select' && (
                      <div className="space-y-1 pt-2">
                        <label className="text-[10px] text-slate-400 font-bold block uppercase">Semua Kunci Jawaban Benar (Pilih satu atau lebih)</label>
                        <div className="flex items-center gap-1.5">
                          {(['A', 'B', 'C', 'D', 'E'] as const).map((lettr) => {
                            const active = !!adminCorrectMulti[lettr];
                            return (
                              <button
                                key={lettr}
                                type="button"
                                onClick={() => setAdminCorrectMulti(prev => ({ ...prev, [lettr]: !prev[lettr] }))}
                                className={`flex-1 py-1 px-1.5 text-center text-[10px] font-bold rounded-lg border transition-all cursor-pointer ${
                                  active 
                                    ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300' 
                                    : 'bg-slate-950 border-sky-950 text-slate-400'
                                }`}
                              >
                                {lettr} {active && '✓'}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {adminType === 'short-answer' && (
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-sky-950 space-y-2">
                    <label className="text-[10px] text-slate-400 font-bold block uppercase">Kunci Isian Singkat (Format Angka Bulat)</label>
                    <input
                      type="text"
                      pattern="[0-9\-]*"
                      placeholder="Contoh: 80"
                      value={adminCorrectShort}
                      onChange={(e) => setAdminCorrectShort(e.target.value.replace(/[^0-9\-]/g, ''))}
                      className="w-full px-3 py-2 bg-slate-900 border border-sky-950 rounded-lg text-xs text-white"
                    />
                  </div>
                )}

                {adminType === 'true-false' && (
                  <div className="p-3 bg-slate-900/60 rounded-xl border border-sky-950 space-y-3">
                    <span className="text-[10px] text-cyan-400 font-bold uppercase block tracking-wider">Definisikan Pernyataan-Pernyataan Evaluasi</span>
                    <div className="space-y-2">
                      {tfStatements.map((stmt, sIdx) => (
                        <div key={stmt.id} className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder={`Pernyataan ke-${sIdx + 1}`}
                            value={stmt.text}
                            onChange={(e) => {
                              const updated = [...tfStatements];
                              updated[sIdx].text = e.target.value;
                              setTfStatements(updated);
                            }}
                            className="flex-1 px-2.5 py-1.5 bg-slate-950 border border-sky-950 rounded text-xs text-slate-100 placeholder:text-slate-600"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const updated = [...tfStatements];
                              updated[sIdx].correctAnswer = updated[sIdx].correctAnswer === 'Benar' ? 'Salah' : 'Benar';
                              setTfStatements(updated);
                            }}
                            className={`px-3 py-1.5 rounded text-[10px] font-bold uppercase border transition-all cursor-pointer ${
                              stmt.correctAnswer === 'Benar'
                                ? 'bg-emerald-950/45 border-emerald-500/20 text-emerald-400'
                                : 'bg-rose-950/45 border-rose-500/20 text-rose-400'
                            }`}
                          >
                            {stmt.correctAnswer}
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTfStatements([...tfStatements, { id: `st_${Date.now()}_${tfStatements.length}`, text: '', correctAnswer: 'Benar' }]);
                      }}
                      className="px-3 py-1 bg-slate-950 border border-sky-950 hover:bg-slate-900 text-[10px] font-bold text-slate-400 rounded flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Tambah Baris Pernyataan
                    </button>
                  </div>
                )}

                {/* Explanation textarea input */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-bold block uppercase select-none">Pembahasan Kunci Jawaban (Explanation)</label>
                  <textarea
                    rows={2}
                    placeholder="Pembahasan secara logis dan analitis kearifan lokal..."
                    value={adminExplanation}
                    onChange={(e) => setAdminExplanation(e.target.value)}
                    className="w-full px-3 py-2 bg-slate-900 border border-sky-950 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 placeholder:text-slate-600 resize-y"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-extrabold text-xs rounded-xl flex items-center justify-center gap-1.5 select-none transition-all duration-150 transform active:scale-95 cursor-pointer shadow-lg shadow-cyan-500/10"
                >
                  <Plus className="w-4 h-4" /> Tambah Soal ke Bank Data
                </button>
              </form>

              {/* Soal list pool */}
              <div className="lg:col-span-2 bg-[#0a0f1d]/50 p-4 rounded-2xl border border-sky-950 space-y-4 text-left">
                <div className="border-b border-sky-950/40 pb-2 flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">Bank Soal Aktif</h4>
                    <p className="text-[10px] text-slate-500">Jumlah: {questionsList.length} butir soal aktif.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm("Reset ulang seluruh bank soal kustom Anda kembali ke default bawaan sistem?")) {
                        localStorage.removeItem('utbkpro_custom_questions');
                        setQuestionsList(defaultStaticQuestions);
                      }
                    }}
                    className="p-1.5 bg-slate-950 border border-sky-950 hover:bg-slate-900 text-slate-400 hover:text-red-400 rounded-lg text-[9px] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    Reset Default
                  </button>
                </div>

                <div className="space-y-2.5 max-h-[580px] overflow-y-auto pr-1">
                  {questionsList.map((q) => {
                    const isCustom = q.id.startsWith('custom_');
                    return (
                      <div key={q.id} className="p-3 bg-slate-950 rounded-xl border border-sky-950/40 relative group text-left">
                        <div className="flex items-center justify-between gap-2 border-b border-sky-950/20 pb-1.5 mb-1.5 select-none">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${
                            q.subjectId === 'tps' ? 'bg-cyan-950 text-cyan-400' :
                            q.subjectId === 'matematika' ? 'bg-emerald-950 text-emerald-400' :
                            'bg-violet-950 text-violet-400'
                          }`}>
                            {q.subjectId.toUpperCase()}
                          </span>
                          <span className="text-[9px] text-slate-500 font-bold uppercase">{q.type || 'single-choice'}</span>
                        </div>
                        <p className="text-[11px] text-slate-350 line-clamp-3 leading-relaxed mb-2 font-medium">{q.text}</p>
                        
                        <div className="flex items-center justify-between border-t border-sky-950/15 pt-1.5 mt-1.5 font-mono">
                          <span className="text-[9px] text-[#00e1ff] font-bold truncate max-w-[140px]">
                            Kunci: {q.type === 'true-false' ? 'T/F Series' : q.correctAnswer}
                          </span>
                          {isCustom ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteQuestion(q.id)}
                              className="text-red-400 hover:text-red-500 text-[10px] font-bold flex items-center gap-1 group cursor-pointer"
                            >
                              <Trash2 className="w-3 h-3" /> Hapus
                            </button>
                          ) : (
                            <span className="text-[9px] text-slate-600 font-extrabold select-none">BAWAAN</span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          </motion.div>
        )}

        {/* ACTIVE CBT QUIZ SCREEN */}
        {stage === 'quiz' && currentQuestions.length > 0 && (() => {
          const activeQ = currentQuestions[currentIdx];
          const qType = activeQ.type || 'single-choice';
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
            >
            {/* Question column */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-slate-900/50 border border-sky-900/20 p-5 rounded-2xl relative">
                <div className="flex items-center justify-between border-b border-sky-950/50 pb-3 mb-4 select-none">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">
                    {getSubtestTitle()} — Soal No. {currentIdx + 1}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500 font-semibold border border-sky-950 px-2 py-0.5 rounded">
                    Beban: Medium SDS
                  </span>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed font-medium">
                  {currentQuestions[currentIdx].text}
                </p>
              </div>

              {/* Dynamic Option Input screens */}
              <div className="space-y-4">
                {qType === 'single-choice' && (
                  <div className="space-y-2.5">
                    {activeQ.options.map((opt) => {
                      const isSelected = selectedAnswers[activeQ.id] === opt.key;
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => handleAnswerSelect(opt.key)}
                          className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300' 
                              : 'bg-slate-900/40 border-sky-950/70 hover:border-sky-900/50 text-slate-300 hover:bg-slate-900/60'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                            isSelected ? 'bg-cyan-400 text-slate-950' : 'bg-slate-950 text-slate-400'
                          }`}>
                            {opt.key}
                          </span>
                          <span className="text-xs font-semibold leading-relaxed">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {qType === 'multi-select' && (
                  <div className="space-y-2.5">
                    <span className="text-[10px] text-cyan-400/90 font-black block tracking-wider uppercase mb-1">
                      PILIH SATU ATAU LEBIH JAWABAN YANG BENAR (PILIHAN GANDA KOMPLEKS):
                    </span>
                    {activeQ.options.map((opt) => {
                      const selectedList = (selectedAnswers[activeQ.id] as string[]) || [];
                      const isSelected = selectedList.includes(opt.key);
                      return (
                        <button
                          key={opt.key}
                          type="button"
                          onClick={() => {
                            let newList = [...selectedList];
                            if (newList.includes(opt.key)) {
                              newList = newList.filter(k => k !== opt.key);
                            } else {
                              newList.push(opt.key);
                            }
                            setSelectedAnswers(prev => ({
                              ...prev,
                              [activeQ.id]: newList
                            }));
                          }}
                          className={`w-full p-4 rounded-xl border text-left flex items-start gap-3 transition-all cursor-pointer ${
                            isSelected 
                              ? 'bg-cyan-500/10 border-cyan-400 text-cyan-300' 
                              : 'bg-slate-900/40 border-sky-950/70 hover:border-sky-900/50 text-slate-300 hover:bg-slate-900/60'
                          }`}
                        >
                          <div className={`w-5 h-5 rounded-md flex items-center justify-center text-xs font-semibold shrink-0 border transition-all ${
                            isSelected ? 'bg-cyan-400 border-cyan-400 text-slate-950' : 'bg-slate-950 border-sky-950 text-slate-400'
                          }`}>
                            {isSelected ? '✓' : opt.key}
                          </div>
                          <span className="text-xs font-semibold leading-relaxed">{opt.text}</span>
                        </button>
                      );
                    })}
                  </div>
                )}

                {qType === 'true-false' && (
                  <div className="space-y-4 bg-[#070d19]/40 p-4 border border-sky-950/80 rounded-xl">
                    <span className="text-[10px] text-cyan-400 font-extrabold tracking-wider block uppercase border-b border-sky-950/50 pb-2">
                      PILIH BENAR ATAU SALAH PADA SETIAP PERNYATAAN BERIKUT SECARA INDEPENDEN:
                    </span>
                    <div className="space-y-3 pt-1">
                      {activeQ.statements?.map((stmt) => {
                        const answers = selectedAnswers[activeQ.id] || {};
                        const userVal = answers[stmt.id];
                        return (
                          <div key={stmt.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2 border-b border-sky-950/20 last:border-0">
                            <span className="text-xs text-slate-300 font-medium leading-relaxed max-w-lg">{stmt.text}</span>
                            <div className="flex items-center gap-2 shrink-0 sm:w-48">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedAnswers(prev => ({
                                    ...prev,
                                    [activeQ.id]: {
                                      ...(prev[activeQ.id] || {}),
                                      [stmt.id]: 'Benar'
                                    }
                                  }));
                                }}
                                className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-black uppercase border transition-all cursor-pointer ${
                                  userVal === 'Benar'
                                    ? 'bg-emerald-500/10 border-emerald-400 text-emerald-400'
                                    : 'bg-slate-950 border-sky-950 text-slate-500 hover:text-slate-350'
                                }`}
                              >
                                Benar
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedAnswers(prev => ({
                                    ...prev,
                                    [activeQ.id]: {
                                      ...(prev[activeQ.id] || {}),
                                      [stmt.id]: 'Salah'
                                    }
                                  }));
                                }}
                                className={`flex-1 py-1 px-2.5 rounded-lg text-[10px] font-black uppercase border transition-all cursor-pointer ${
                                  userVal === 'Salah'
                                    ? 'bg-rose-500/10 border-rose-400 text-rose-400'
                                    : 'bg-slate-950 border-sky-950 text-slate-500 hover:text-slate-350'
                                }`}
                              >
                                Salah
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {qType === 'short-answer' && (
                  <div className="p-5 rounded-2xl bg-[#070d19]/60 border border-sky-950 space-y-3">
                    <div className="space-y-1">
                      <label className="text-[10px] text-slate-400 font-black tracking-wider uppercase block select-none mb-1">
                        Ketikkan Angka Bulat Jawaban Akhir Anda
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9\-]*"
                        placeholder="Masukkan hasil perhitungan angka bulat Anda..."
                        value={selectedAnswers[activeQ.id] || ''}
                        onChange={(e) => {
                          const numericVal = e.target.value.replace(/[^0-9\-]/g, '');
                          setSelectedAnswers(prev => ({
                            ...prev,
                            [activeQ.id]: numericVal
                          }));
                        }}
                        className="w-full px-4 py-3 bg-slate-950 border border-sky-900/35 focus:border-cyan-500/55 rounded-xl text-sm text-cyan-400 font-black focus:outline-none transition-all placeholder:text-slate-600 tracking-wider"
                      />
                    </div>
                    <div className="flex items-center gap-1.5 text-[10.5px] text-slate-500 font-semibold select-none">
                      <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse shrink-0" />
                      <span>Hanya ketikkan langsung nilai angka bulat negatif atau positif, e.g. "32" atau "-5".</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation bars footer */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => prev - 1)}
                  className="px-4 py-2 border border-sky-950/70 rounded-xl hover:bg-slate-900/40 font-semibold text-xs text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Soal Sebelumnya
                </button>

                {currentIdx < currentQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx(prev => prev + 1)}
                    className="px-5 py-2.5 bg-sky-950/50 text-cyan-400 font-bold text-xs rounded-xl hover:bg-cyan-950/30 transition-all flex items-center gap-1.5 border border-cyan-700/25"
                  >
                    Selanjutnya <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={handleSubmitTryout}
                    className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 font-extrabold text-xs text-slate-950 rounded-xl transition-all shadow-lg"
                  >
                    Kumpulkan Jawaban
                  </button>
                )}
              </div>
            </div>

            {/* Questions navigation sheet */}
            <div className="bg-slate-900/50 border border-sky-900/20 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">Navigasi Soal</h3>
              
              <div className="grid grid-cols-4 gap-2">
                {currentQuestions.map((q, qIndex) => {
                  const isAnswered = !!selectedAnswers[q.id];
                  const isActive = qIndex === currentIdx;
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(qIndex)}
                      className={`py-3.5 rounded-lg text-xs font-extrabold transition-all border ${
                        isActive 
                          ? 'border-cyan-400 bg-cyan-500/10 text-cyan-300' 
                          : isAnswered 
                            ? 'bg-sky-950/30 border-cyan-500/20 text-cyan-400'
                            : 'bg-slate-950 border-sky-950/80 text-slate-500'
                      }`}
                    >
                      {qIndex + 1}
                    </button>
                  );
                })}
              </div>

              <div className="border-t border-sky-950/50 pt-4 space-y-2 select-none">
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="w-2.5 h-2.5 rounded bg-cyan-400 inline-block" />
                  <span>Sedang dikerjakan / Aktif</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="w-2.5 h-2.5 rounded bg-sky-950 border border-cyan-500/20 inline-block" />
                  <span>Sudah terjawab</span>
                </div>
                <div className="flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="w-2.5 h-2.5 rounded bg-slate-950 border border-sky-950/80 inline-block" />
                  <span>Belum dijawab</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSubmitTryout}
                className="w-full mt-2 py-3 bg-red-950/30 hover:bg-red-900/20 text-red-400 hover:text-red-300 transition-all font-bold text-xs rounded-xl border border-red-900/25 cursor-pointer select-none"
              >
                Hentikan & Kumpulkan
              </button>
            </div>
          </motion.div>
          );
        })()}

        {/* RESULTS SCORING SCREEN */}
        {stage === 'result' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-slate-900/40 border border-sky-900/20 p-6 rounded-2xl space-y-6"
          >
            {/* Top Score presentation banner */}
            <div className="text-center max-w-lg mx-auto space-y-3">
              <Award className="w-12 h-12 text-cyan-400 mx-auto glow-glow" />
              <div className="space-y-1">
                <span className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-widest bg-emerald-950/40 border border-emerald-500/10 px-3 py-1 rounded-full">
                  Audit Skor Lulus
                </span>
                <h2 className="text-xl font-bold text-white">Sesi Tryout Selesai!</h2>
                <p className="text-xs text-slate-400">
                  Kalkulasi skor riil IRT simulasi sub-tes belajar telah selesai disusun.
                </p>
              </div>

              {/* Big Score tag */}
              <div className="bg-slate-950 rounded-2xl p-5 border border-sky-950">
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Estimasi Nilai UTBK</p>
                <h1 className="text-4xl font-extrabold text-cyan-400 font-mono mt-1 cyber-glow-cyan">
                  {Math.round((getCorrectAnswersCount() / currentQuestions.length) * 600 + 400)}
                </h1>
                <span className="text-[11px] text-emerald-400 font-bold block mt-2">
                  ✓ Berada diatas rata-rata Nasional!
                </span>
              </div>
            </div>

            {/* Answer details / key solutions lists */}
            <div className="space-y-4 max-w-2xl mx-auto pt-4">
              <h3 className="text-sm font-bold text-white border-b border-sky-950/50 pb-2">Analisis Butir Jawaban & Solusi Mandiri</h3>

              {currentQuestions.map((q, idx) => {
                const isCorrect = checkAnswerCorrectionStatus(q);
                const isBookmarked = bookmarkedIds.includes(q.id);
                return (
                  <div key={q.id} className="p-4 rounded-xl bg-slate-950/40 border border-sky-950/60 text-left space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-400 select-none">Soal #{idx + 1}</span>
                        <button
                          onClick={() => toggleBookmark(q)}
                          className="p-1 hover:bg-slate-900 rounded text-cyan-400 transition-colors cursor-pointer"
                          title="Simpan ke Notebook"
                        >
                          <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-cyan-400' : ''}`} />
                        </button>
                      </div>
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded border ${
                        isCorrect ? 'bg-emerald-950/50 text-emerald-400 border-emerald-500/15' : 'bg-red-950/50 text-red-400 border-red-500/15'
                      }`}>
                        {isCorrect ? 'Benar (+150 Nilai)' : 'Salah / Kosong'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-200 font-medium leading-relaxed">{q.text}</p>
                    
                    {/* Choices state indicators */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="p-2 border border-sky-950 bg-slate-950 rounded text-slate-400 font-semibold text-[11px]">
                        Jawabanmu: <span className={isCorrect ? "text-emerald-400 font-extrabold" : "text-rose-400 font-extrabold"}>
                          {formatUserAnswer(q)}
                        </span>
                      </div>
                      <div className="p-2 border border-sky-950 bg-slate-950 rounded text-slate-500 font-semibold text-[11px]">
                        Kunci Jawaban: <span className="text-cyan-400 font-extrabold">{formatCorrectAnswer(q)}</span>
                      </div>
                    </div>

                    {/* Step-by-step solutions layout */}
                    <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-lg text-[11px] leading-relaxed text-slate-300">
                      <span className="font-extrabold text-cyan-400 block mb-1">Pembahasan Pembelajaran:</span>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Restart tools */}
            <div className="flex items-center justify-center pt-2">
              <button
                onClick={() => setStage('setup')}
                className="bg-cyan-500 hover:bg-cyan-600 font-extrabold text-xs text-slate-950 px-6 py-3 rounded-xl flex items-center gap-2 active:scale-95 transition-all shadow-md shadow-cyan-500/10"
              >
                <RefreshCw className="w-4 h-4" /> Ulangi Tryout Lain
              </button>
            </div>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
