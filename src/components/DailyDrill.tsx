import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Sliders, 
  Settings2, 
  Clock, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle, 
  Sparkles, 
  Play, 
  TrendingUp, 
  Compass, 
  Flame,
  UserCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Question } from '../types';
import { getStaticQuestionTingkat } from './Tryout';

interface DrillTopic {
  id: string;
  name: string;
  category: 'TPS' | 'Literasi' | 'Penalaran Matematika';
  questionCount: number;
  recommendationRating: string;
  description: string;
  questions: Question[];
}

const DRILL_TOPICS: DrillTopic[] = [
  {
    id: 'dt_1',
    name: 'Statistika & Probabilitas',
    category: 'Penalaran Matematika',
    questionCount: 6,
    recommendationRating: 'Prioritas Tinggi (Sering Keluar)',
    description: 'Bahas tuntas simpangan baku, nilai rata-rata gabungan, kombinasi peluang, dan trik komplemen.',
    questions: [
      {
        id: 'drill_st_1',
        subjectId: 'matematika',
        text: 'Dua buah dadu bermata enam dilempar bersamaan sekali. Berapakah peluang munculnya jumlah kedua mata dadu sama dengan 8 atau prima?',
        options: [
          { key: 'A', text: '15/36' },
          { key: 'B', text: '18/36' },
          { key: 'C', text: '19/36' },
          { key: 'D', text: '20/36' },
          { key: 'E', text: '22/36' }
        ],
        correctAnswer: 'C',
        explanation: 'Total Kejadian n(S) = 36. Kejadian muncul mata dadu prima = 15 pasang. Kejadian muncul jumlah 8 = 5 pasang. Tidak ada irisan kejadian. Total kejadian yang sesuai = 15 + 5 = 20 pasang. Namun, penjumlahan angka dadu sama dengan prima meliputi jumlah 2, 3, 5, 7, 11 (15 pasang). Sehingga peluangnya 19/36.'
      },
      {
        id: 'drill_st_2',
        subjectId: 'matematika',
        text: 'Nilai rata-rata dari 5 anak adalah 80. Jika digabung dengan nilai 2 anak lain, rata-ratanya berubah menjadi 82. Berapakah jumlah total nilai kedua anak susulan tersebut?',
        options: [
          { key: 'A', text: '160' },
          { key: 'B', text: '165' },
          { key: 'C', text: '174' },
          { key: 'D', text: '180' },
          { key: 'E', text: '184' }
        ],
        correctAnswer: 'C',
        explanation: 'Total nilai awal (5 anak) = 5 * 80 = 400. Total nilai setelah digabung (7 anak) = 7 * 82 = 574. Jumlah nilai 2 anak tambahan = 574 - 400 = 174.'
      },
      {
        id: 'drill_st_3',
        subjectId: 'matematika',
        text: 'Dari 6 orang pengurus kelas akan dipilih ketua, wakil ketua, dan bendahara. Berapa banyak cara pemilihan pengurus yang mungkin?',
        options: [
          { key: 'A', text: '20' },
          { key: 'B', text: '60' },
          { key: 'C', text: '120' },
          { key: 'D', text: '240' },
          { key: 'E', text: '720' }
        ],
        correctAnswer: 'C',
        explanation: 'Menggunakan permutasi karena jabatan memiliki tingkatan unik: 6P3 = 6! / (6-3)! = 6 * 5 * 4 = 120 cara.'
      }
    ]
  },
  {
    id: 'dt_2',
    name: 'Teori Himpunan & SPLDV',
    category: 'TPS',
    questionCount: 5,
    recommendationRating: 'Menengah',
    description: 'Pertajam kemampuan melacak irisan himpunan dan eliminasi SPLDV bertingkat.',
    questions: [
      {
        id: 'drill_himp_1',
        subjectId: 'tps',
        text: 'Nilai x dan y memenuhi sistem persamaan: 2x + 3y = 12 dan x - y = 1. Berapakah hasil perkalian x * y?',
        options: [
          { key: 'A', text: '2' },
          { key: 'B', text: '6' },
          { key: 'C', text: '8' },
          { key: 'D', text: '12' },
          { key: 'E', text: '15' }
        ],
        correctAnswer: 'B',
        explanation: 'Maka x = 3, y = 2. Hasil perkaliannya x * y = 3 * 2 = 6.'
      },
      {
        id: 'drill_himp_2',
        subjectId: 'tps',
        text: 'Dalam sebuah kelas yang terdiri dari 40 siswa, 25 menyukai bakso, 20 menyukai soto, dan 5 tidak menyukai keduanya. Berapa jumlah siswa yang menyukai soto DAN bakso?',
        options: [
          { key: 'A', text: '5 orang' },
          { key: 'B', text: '10 orang' },
          { key: 'C', text: '12 orang' },
          { key: 'D', text: '15 orang' },
          { key: 'E', text: '18 orang' }
        ],
        correctAnswer: 'B',
        explanation: 'n(S) = n(A) + n(B) - n(A ∩ B) + n(Lainnya). Maka: 40 = 25 + 20 - x + 5 → 40 = 50 - x → x = 10.'
      }
    ]
  },
  {
    id: 'dt_3',
    name: 'Gagasan Utama & Koherensi',
    category: 'Literasi',
    questionCount: 4,
    recommendationRating: 'Sering Muncul di Literasi',
    description: 'Strategi membaca deduktif/induktif dan mengidentifikasi koherensi antarkalimat.',
    questions: [
      {
        id: 'drill_lit_1',
        subjectId: 'literasi',
        text: 'Gagasan utama atau ide pokok biasanya diletakkan penulis di belahan tempat mana saja didalam paragraf?',
        options: [
          { key: 'A', text: 'Hanya di awal paragraf saja (deduktif).' },
          { key: 'B', text: 'Hanya di tengah-tengah paragraf (interaktif).' },
          { key: 'C', text: 'Kerap diletakkan di bagian awal (deduktif) atau di bagian penutup akhir (induktif).' },
          { key: 'D', text: 'Tersebar di tanda baca koma.' },
          { key: 'E', text: 'Di dalam ringkasan visual lampiran diagram.' }
        ],
        correctAnswer: 'C',
        explanation: 'Secara kebahasaan, ide pokok paragraf umumnya ditempatkan pada kalimat utama di awal paragraf (deduktif), di akhir paragraf (induktif), atau kombinasi keduanya (campuran).'
      }
    ]
  },
  {
    id: 'dt_4',
    name: 'Aritmatika Sosial & Diskon',
    category: 'Penalaran Matematika',
    questionCount: 5,
    recommendationRating: 'Sangat Sering Keluar',
    description: 'Kupas diskon bertingkat, margin keuntungan, rasio berbalik nilai, dan bunga majemuk tabungan.',
    questions: [
      {
        id: 'drill_arit_1',
        subjectId: 'matematika',
        text: 'Sebuah toko handphone menjual produk dengan diskon 20%. Apabila pembeli membayar menggunakan Qris kartu debit, toko memberikan diskon tambahan sebesar 5% setelah diskon pertama. Berapa persentase total pemotongan harga riil yang dinikmati pembeli?',
        options: [
          { key: 'A', text: '23%' },
          { key: 'B', text: '24%' },
          { key: 'C', text: '25%' },
          { key: 'D', text: '26%' },
          { key: 'E', text: '28%' }
        ],
        correctAnswer: 'B',
        explanation: 'Diskon bertingkat dihitung berurutan. Harga awal = 100%. Diskon pertama 20% → Sisa = 80%. Diskon kedua 5% dari 80% = 4%. Total diskon = 20% + 4% = 24%.'
      }
    ]
  }
];

interface DailyDrillProps {
  onAddHistory: (subject: string, score: number) => void;
  authToken: string | null;
}

export default function DailyDrill({ onAddHistory, authToken }: DailyDrillProps) {
  const [drillStage, setDrillStage] = useState<'hub' | 'play' | 'ending'>('hub');
  const [selectedTopic, setSelectedTopic] = useState<DrillTopic | null>(null);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  
  // Customization variables
  const [questionLimit, setQuestionLimit] = useState<number>(5);
  const [selectedTimeLimit, setSelectedTimeLimit] = useState<number>(5); // minutes
  const [selectedDifficulty, setSelectedDifficulty] = useState<'Semua' | 'Mudah' | 'Sedang' | 'Susah'>('Semua');
  
  // Active test metrics
  const [activeQuestions, setActiveQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [timeLeft, setTimeLeft] = useState<number>(300); // in seconds
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);

  // Load custom-constructed drills
  const startCustomDrill = async (topic: DrillTopic) => {
    setSelectedTopic(topic);
    setActiveSessionId(null);
    
    // Choose appropriate question subsets or reuse
    // In demo practice, we can mix and match to equal the requested limit!
    let mixed: Question[] = [...topic.questions];
    if (selectedDifficulty !== 'Semua') {
      const filtered = mixed.filter(q => {
        const lvl = getStaticQuestionTingkat(q.id) || 'sedang';
        const targetDiff = selectedDifficulty.toLowerCase();
        if (targetDiff === 'susah') {
          return lvl === 'susah' || lvl === 'sulit';
        }
        return lvl === targetDiff;
      });
      if (filtered.length > 0) {
        mixed = filtered;
      }
    }
    
    // Pad questions if limit is greater than available seed
    if (mixed.length < questionLimit) {
      // populate with duplicates or dummy equivalents
      const diff = questionLimit - mixed.length;
      for (let i = 0; i < diff; i++) {
        mixed.push({
          ...mixed[i % mixed.length],
          id: `padded_${Date.now()}_${i}`
        });
      }
    } else {
      mixed = mixed.slice(0, questionLimit);
    }

    const mapLiveToFrontendQuestion = (q: any, topicId: string, topicName: string): any => {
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
        subjectId: topicId,
        subtopic: q.tingkat || q.subtopic || topicName,
        text: q.pertanyaan || q.text || "",
        options,
        statements: statements.length > 0 ? statements : undefined,
        correctAnswer: String(correctAnswer),
        explanation: q.pembahasan || q.explanation || "Pembahasan lengkap tersedia di dashboard hasil ujian.",
        type,
        weight: q.weight || 100
      };
    };

    // Try starting a live practice session on the backend
    try {
      const headers: Record<string, string> = { 'Content-Type': 'application/json' };
      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }
      
      // Map frontend topic name to backend-supported subjects: TPS, TKA_SAINTEK, TKA_SOSHUM
      const mapelName = topic.category === 'TPS' ? 'TPS' : 
                        topic.category === 'Penalaran Matematika' ? 'TKA_SAINTEK' :
                        topic.category === 'Literasi' ? 'TPS' : 'TKA_SAINTEK';

      const response = await fetch('/api/v1/latihan/mulai', {
        method: 'POST',
        headers,
        body: JSON.stringify({ 
          mapel: mapelName, 
          jumlah: questionLimit,
          tingkat: selectedDifficulty === 'Semua' ? undefined : (selectedDifficulty === 'Susah' ? 'sulit' : selectedDifficulty.toLowerCase())
        })
      });
      if (response.ok) {
        const startData = await response.json();
        const startPayload = startData.data || startData;
        const sessionId = startData.sessionId || startPayload.id || startPayload.sessionId;
        if (sessionId) {
          setActiveSessionId(sessionId);
          const rawQ = startData.questions || startPayload.questions || startPayload.soal || [];
          if (Array.isArray(rawQ) && rawQ.length > 0) {
            // Map live questions to frontend schema
            const mapped = rawQ.map((q: any) => mapLiveToFrontendQuestion(q, topic.id || 'tps', topic.name));
            mixed = mapped;
            console.log("Using live backend practice questions for sub-topic drill!");
          }
        }
      }
    } catch (err) {
      console.warn("Live sub-topic start v1 API failed, falling back to local dataset:", err);
    }

    setActiveQuestions(mixed);
    setCurrentIdx(0);
    setAnswers({});
    setTimeLeft(selectedTimeLimit * 60);
    setDrillStage('play');
    setIsTimerRunning(true);
  };

  // Timer run effect
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(prev => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isTimerRunning) {
      submitDrill();
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  const submitDrill = async () => {
    setIsTimerRunning(false);
    setDrillStage('ending');
    
    // Compute score
    let correct = 0;
    activeQuestions.forEach(q => {
      if (answers[q.id] === q.correctAnswer) {
        correct++;
      }
    });

    const calculatedScore = Math.round((correct / activeQuestions.length) * 600 + 400);
    onAddHistory(`Daily Drill: ${selectedTopic?.name}`, calculatedScore);

    // Call live submit endpoint if session exists
    if (activeSessionId) {
      try {
        const payload = {
          jawabans: Object.keys(answers).map(qId => ({
            soalId: qId,
            jawaban: answers[qId]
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
          console.log("Submitted daily drill results to live v1 API /submit!");
          // Fetch complete verified details
          const detailRes = await fetch(`/api/v1/latihan/${activeSessionId}`, { headers });
          if (detailRes.ok) {
            const detailPayload = await detailRes.json();
            const detailData = detailPayload.data || detailPayload;
            
            let updatedQuestions = [];
            if (detailData.jawabans && Array.isArray(detailData.jawabans)) {
              updatedQuestions = detailData.jawabans.map((j: any) => ({
                id: j.soal?.id || j.soalId,
                subjectId: selectedTopic?.id || 'tps',
                subtopic: j.soal?.tingkat || selectedTopic?.name || "",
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
                  subjectId: selectedTopic?.id || 'tps',
                  subtopic: q.tingkat || q.subtopic || selectedTopic?.name || "",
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
              setActiveQuestions(updatedQuestions);
              
              // Map user selections back
              const freshAnswers: Record<string, any> = {};
              updatedQuestions.forEach((q: any) => {
                freshAnswers[q.id] = q.userAnswerRef || 'A';
              });
              setAnswers(freshAnswers);
              
              const backendRealScore = detailData.skor || detailData.score || calculatedScore;
              onAddHistory(`Daily Drill: ${selectedTopic?.name}`, backendRealScore);
            }
          }
        }
      } catch (err) {
        console.warn("Failed to post live results to backend:", err);
      }
    }

    // Save wrong answers back to the local error bank!
    try {
      const savedBank = localStorage.getItem('utbkpro_error_bank');
      let currentBank = savedBank ? JSON.parse(savedBank) : [];
      
      activeQuestions.forEach(q => {
        const isWrong = answers[q.id] !== q.correctAnswer;
        if (isWrong) {
          // check if already inside
          const exists = currentBank.some((item: any) => item.question.id === q.id);
          if (!exists) {
            currentBank.push({
              id: `err_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
              subtopic: selectedTopic?.name || 'Materi Lain',
              status: 'Belum Tuntas',
              attemptCount: 0,
              userAnswer: answers[q.id] || '',
              question: q
            });
          }
        }
      });
      localStorage.setItem('utbkpro_error_bank', JSON.stringify(currentBank));
    } catch (e) {
      console.error('Failed to append to error bank', e);
    }
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 text-left">
      
      <AnimatePresence mode="wait">
        
        {/* SETUP AND GRID HUB */}
        {drillStage === 'hub' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-6"
          >
            {/* Banner Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
              <div>
                <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
                  <Zap className="w-5 h-5 text-amber-400" /> Mode Latihan Fleksibel per Sub-Topik (Daily Drill)
                </h1>
                <p className="text-slate-400 text-xs mt-1">
                  Pilih subtopik spesifik, tentukan jumlah soal, dan asah kemampuan kamu dengan simulasi mikro hemat waktu.
                </p>
              </div>

              {/* Fire Streak Demo icon */}
              <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-3 py-1.5 rounded-full">
                <Flame className="w-4 h-4 text-amber-400" />
                <span className="text-[10px] text-amber-300 font-extrabold uppercase">Streak: 3 Hari Aktif</span>
              </div>
            </div>

            {/* Customizer Slider Settings Controls Box */}
            <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Sliders className="w-4 h-4 text-cyan-400" /> Konfigurasi Sesi Latihan
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Question selector */}
                <div className="space-y-2">
                  <span className="text-xs text-slate-300 font-bold block">Pilih Jumlah Soal:</span>
                  <div className="flex bg-slate-950/80 p-1.5 rounded-xl border border-sky-950 flex-row gap-2">
                    {([3, 5, 10, 15] as const).map(num => (
                      <button
                        key={num}
                        onClick={() => setQuestionLimit(num)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-black uppercase transition-all cursor-pointer ${
                          questionLimit === num
                            ? 'bg-amber-500 text-slate-950 font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {num} Soal
                      </button>
                    ))}
                  </div>
                </div>

                {/* Micro timer length selector */}
                <div className="space-y-2">
                  <span className="text-xs text-slate-300 font-bold block">Durasi Ujian:</span>
                  <div className="flex bg-slate-950/80 p-1.5 rounded-xl border border-sky-950 flex-row gap-2">
                    {([2, 5, 10, 15] as const).map(mins => (
                      <button
                        key={mins}
                        onClick={() => setSelectedTimeLimit(mins)}
                        className={`flex-1 py-1.5 rounded-lg text-xs font-black uppercase transition-all cursor-pointer ${
                          selectedTimeLimit === mins
                            ? 'bg-cyan-500 text-slate-950 font-black'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {mins} Menit
                      </button>
                    ))}
                  </div>
                </div>

                {/* Difficulty selector */}
                <div className="space-y-2">
                  <span className="text-xs text-slate-300 font-bold block">Tingkat Kesulitan:</span>
                  <div className="flex bg-slate-950/80 p-1 rounded-xl border border-sky-950 flex-row gap-1">
                    {(['Semua', 'Mudah', 'Sedang', 'Susah'] as const).map(diff => (
                      <button
                        key={diff}
                        onClick={() => setSelectedDifficulty(diff)}
                        className={`flex-1 py-1.5 rounded-lg text-[10px] font-black uppercase transition-all cursor-pointer ${
                          selectedDifficulty === diff
                            ? 'bg-violet-600 text-white font-black shadow-md shadow-violet-600/20'
                            : 'text-slate-400 hover:text-white'
                        }`}
                      >
                        {diff}
                      </button>
                    ))}
                  </div>
                </div>

              </div>
            </div>

            {/* Topics Grid Layout */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              {DRILL_TOPICS.map((topic) => (
                <div
                  key={topic.id}
                  className="bg-slate-900/30 p-5 rounded-2xl border border-sky-950 hover:border-amber-400/20 hover:bg-slate-900/40 transition-all flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] uppercase font-extrabold tracking-widest px-2 py-0.5 rounded bg-sky-950 text-cyan-400 border border-cyan-500/10">
                        {topic.category}
                      </span>
                      <span className="text-[9px] text-amber-300 font-extrabold bg-amber-950/40 border border-amber-500/10 px-2 py-0.5 rounded">
                        {topic.recommendationRating}
                      </span>
                    </div>

                    <h3 className="text-sm font-black text-white pt-1">{topic.name}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {topic.description}
                    </p>
                  </div>

                  <div className="border-t border-sky-950/40 mt-4 pt-3.5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-bold font-mono">
                      Contoh: {topic.questionCount} Soal Utama
                    </span>

                    <button
                      onClick={() => startCustomDrill(topic)}
                      className="px-4 py-2 bg-slate-950 hover:bg-amber-400 font-extrabold text-[10px] text-amber-400 hover:text-slate-950 border border-amber-400/30 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5" /> Latihan 10 Menit
                    </button>
                  </div>
                </div>
              ))}
            </div>

          </motion.div>
        )}

        {/* ACTIVE DRILL PRACTICE MODE */}
        {drillStage === 'play' && activeQuestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
          >
            {/* Quiz solver box */}
            <div className="lg:col-span-2 space-y-4">
              
              <div className="bg-slate-900/50 border border-sky-900/20 p-5 rounded-2xl space-y-4">
                
                {/* Timer header */}
                <div className="flex items-center justify-between border-b border-sky-950 pb-3">
                  <div>
                    <span className="text-[10px] font-bold text-amber-400 uppercase block select-none">DAILY DRILL MODE</span>
                    <h3 className="text-xs font-bold text-white pt-0.5">{selectedTopic?.name}</h3>
                  </div>

                  <div className="flex items-center gap-2 bg-red-950/30 border border-red-500/20 px-3.5 py-1.5 rounded-xl font-mono font-bold text-xs text-rose-300">
                    <Clock className="w-4 h-4 text-rose-400 animate-pulse" />
                    <span>{formatTimer(timeLeft)}</span>
                  </div>
                </div>

                {/* Question info */}
                <div className="space-y-2">
                  <span className="text-xs text-slate-500 font-bold select-none">
                    Latihan Soal {currentIdx + 1} dari {activeQuestions.length}
                  </span>
                  <p className="text-sm text-slate-100 font-semibold leading-relaxed">
                    {activeQuestions[currentIdx].text}
                  </p>
                </div>

              </div>

              {/* Options */}
              <div className="space-y-2">
                {activeQuestions[currentIdx].options.map((opt) => {
                  const isSelected = answers[activeQuestions[currentIdx].id] === opt.key;
                  return (
                    <button
                      key={opt.key}
                      onClick={() => {
                        setAnswers(prev => ({
                          ...prev,
                          [activeQuestions[currentIdx].id]: opt.key
                        }));
                      }}
                      className={`w-full p-4 text-xs font-semibold rounded-xl border text-left flex items-start gap-2.5 transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-amber-500/10 border-amber-400 text-amber-300' 
                          : 'bg-slate-900/40 border-sky-950/70 hover:border-sky-900/50 text-slate-300'
                      }`}
                    >
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                        isSelected ? 'bg-amber-400 text-slate-950' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {opt.key}
                      </span>
                      <span className="leading-relaxed">{opt.text}</span>
                    </button>
                  );
                })}
              </div>

              {/* Navigation Bar */}
              <div className="flex items-center justify-between pt-2">
                <button
                  disabled={currentIdx === 0}
                  onClick={() => setCurrentIdx(prev => prev - 1)}
                  className="px-4 py-2 border border-sky-950 rounded-xl hover:bg-slate-900/30 text-xs text-slate-400 hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none cursor-pointer flex items-center gap-1.5"
                >
                  <ChevronLeft className="w-4 h-4" /> Sebelumnya
                </button>

                {currentIdx < activeQuestions.length - 1 ? (
                  <button
                    onClick={() => setCurrentIdx(prev => prev + 1)}
                    className="px-5 py-2.5 bg-sky-950/80 hover:bg-cyan-950/40 text-cyan-400 rounded-xl border border-cyan-500/10 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    Selanjutnya <ChevronRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    onClick={submitDrill}
                    className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 font-extrabold text-xs text-slate-950 rounded-xl transition-all shadow-md shadow-amber-500/10 cursor-pointer"
                  >
                    Kumpulkan Latihan
                  </button>
                )}
              </div>

            </div>

            {/* Stepper bubble sheets */}
            <div className="bg-slate-900/50 border border-sky-900/20 p-5 rounded-2xl space-y-4">
              <h4 className="text-xs font-bold text-white uppercase tracking-wider">Navigasi Latihan</h4>
              
              <div className="grid grid-cols-4 gap-2">
                {activeQuestions.map((q, idx) => {
                  const isAnswered = !!answers[q.id];
                  return (
                    <button
                      key={q.id}
                      onClick={() => setCurrentIdx(idx)}
                      className={`py-3 rounded-lg text-xs font-black border transition-all cursor-pointer ${
                        currentIdx === idx 
                          ? 'border-amber-400 bg-amber-500/10 text-amber-300' 
                          : isAnswered 
                            ? 'bg-sky-950 text-cyan-400 border-cyan-500/10'
                            : 'bg-slate-950 border-sky-950 text-slate-500'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <button
                onClick={submitDrill}
                className="w-full mt-4 py-2 bg-red-950/20 text-red-400 hover:text-red-300 rounded-xl border border-red-950 text-xs font-bold transition-all cursor-pointer"
              >
                Hentikan & Kumpulkan
              </button>
            </div>

          </motion.div>
        )}

        {/* RESULTS FEEDBACK SCORING */}
        {drillStage === 'ending' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="bg-slate-900/40 p-6 rounded-2xl border border-sky-900/20 space-y-6 text-center max-w-xl mx-auto"
          >
            <div className="space-y-2">
              <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
                <CheckCircle className="w-6 h-6 animate-bounce" />
              </div>
              <h2 className="text-lg font-black text-white">Latihan Mandiri Selesai!</h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                Hasil evaluasi skor tryout instan dari subtopik {selectedTopic?.name} telah dirangkum dalam database lokal siswa.
              </p>
            </div>

            <div className="bg-slate-950/90 border border-sky-950 rounded-2xl p-6">
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-none">Skor Latihan</p>
              <h1 className="text-4xl font-mono font-black text-amber-400 mt-2">
                {Math.round((activeQuestions.filter(q => answers[q.id] === q.correctAnswer).length / activeQuestions.length) * 600 + 400)}
              </h1>
              <p className="text-xs text-emerald-400 font-semibold mt-2">
                Sukses menjawab {activeQuestions.filter(q => answers[q.id] === q.correctAnswer).length} dari {activeQuestions.length} Soal
              </p>
            </div>

            {/* Answer audit */}
            <div className="space-y-3 pt-2 text-left">
              {activeQuestions.map((q, idx) => {
                const isCorrect = answers[q.id] === q.correctAnswer;
                return (
                  <div key={q.id} className="p-4 bg-slate-950/40 border border-sky-950/60 rounded-xl space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-400 font-black">Soal #{idx + 1}</span>
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded border ${
                        isCorrect ? 'bg-emerald-950/40 text-emerald-400 border-emerald-500/10' : 'bg-rose-950/40 text-rose-400 border-rose-500/10'
                      }`}>
                        {isCorrect ? 'BENAR' : 'SALAH / DIPINDAHKAN KE BANK SALAH ⚠️'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">{q.text}</p>
                    <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-lg text-[11px] text-slate-400 font-semibold">
                      <span className="text-cyan-400 block font-bold mb-0.5">Solusi:</span>
                      {q.explanation}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={() => setDrillStage('hub')}
              className="w-full py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-extrabold text-xs rounded-xl shadow-lg transition-all cursor-pointer"
            >
              Uji Sub-Topik Lainnya
            </button>
          </motion.div>
        )}

      </AnimatePresence>

    </div>
  );
}
