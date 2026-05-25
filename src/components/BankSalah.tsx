import React, { useState, useEffect } from 'react';
import { 
  ArchiveX, 
  RotateCcw, 
  CheckCircle2, 
  BookOpen, 
  AlertCircle, 
  HelpCircle,
  FolderDot,
  CheckCircle,
  Layers,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ErrorBankItem, Question } from '../types';

// Let's seed initial realistic wrong questions so the journal is populated nicely
const SEED_WRONG_QUESTIONS: ErrorBankItem[] = [
  {
    id: 'err_1',
    subtopic: 'Teori Himpunan & Sistem Persamaan',
    status: 'Belum Tuntas',
    attemptCount: 1,
    userAnswer: 'D',
    question: {
      id: 'tps_2',
      subjectId: 'tps',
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
    }
  },
  {
    id: 'err_2',
    subtopic: 'Aritmatika Sosial & Persentase',
    status: 'Belum Tuntas',
    attemptCount: 0,
    userAnswer: '',
    question: {
      id: 'pm_2',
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
      explanation: 'Diskon bertingkat dihitung berurutan. Harga awal = 100%. Diskon pertama 20% → Sisa harga = 80%. Diskon kedua 5% dari sisa harga → 5% * 80% = 4%. Total diskon = 20% + 4% = 24%.'
    }
  },
  {
    id: 'err_3',
    subtopic: 'Gagasan Utama & Ide Pokok',
    status: 'Belum Tuntas',
    attemptCount: 2,
    userAnswer: 'A',
    question: {
      id: 'lit_1',
      subjectId: 'literasi',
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
    }
  }
];

export default function BankSalah() {
  const [items, setItems] = useState<ErrorBankItem[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_error_bank');
      return saved ? JSON.parse(saved) : SEED_WRONG_QUESTIONS;
    } catch {
      return SEED_WRONG_QUESTIONS;
    }
  });

  const [selectedSubtopic, setSelectedSubtopic] = useState<string>('ALL');
  const [selectedStatus, setSelectedStatus] = useState<'Belum Tuntas' | 'Tuntas' | 'Semua'>('Belum Tuntas');
  
  // Track solving state inside the component
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, 'A' | 'B' | 'C' | 'D' | 'E'>>({});
  const [showExplanationId, setShowExplanationId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, { correct: boolean; msg: string }>>({});

  useEffect(() => {
    localStorage.setItem('utbkpro_error_bank', JSON.stringify(items));
  }, [items]);

  // Extract unique subtopics
  const subtopics = Array.from(new Set(items.map(item => item.subtopic)));

  // Try again retry logic
  const handleSolveAttempt = (itemId: string, itemQuestion: Question) => {
    const userAnswer = selectedAnswers[itemId];
    if (!userAnswer) return;

    const isCorrect = userAnswer === itemQuestion.correctAnswer;
    
    setFeedback(prev => ({
      ...prev,
      [itemId]: {
        correct: isCorrect,
        msg: isCorrect 
          ? 'Luar biasa! Jawaban kamu sekarang Benar. Soal dipindahkan ke folder Tuntas!' 
          : 'Yah, jawaban kamu masih belum tepat. Pelajari lagi penjelasannya!'
      }
    }));

    // Update attempts & status
    setItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            attemptCount: item.attemptCount + 1,
            userAnswer: userAnswer,
            status: isCorrect ? 'Tuntas' : 'Belum Tuntas'
          };
        }
        return item;
      })
    );

    if (isCorrect) {
      setShowExplanationId(itemId);
    }
  };

  // Reset solver so they can try again if they want
  const handleResetAttempt = (itemId: string) => {
    setItems(prevItems => 
      prevItems.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            status: 'Belum Tuntas',
            userAnswer: ''
          };
        }
        return item;
      })
    );
    setSelectedAnswers(prev => {
      const cloned = { ...prev };
      delete cloned[itemId];
      return cloned;
    });
    setFeedback(prev => {
      const cloned = { ...prev };
      delete cloned[itemId];
      return cloned;
    });
    setShowExplanationId(null);
  };

  // Filter items based on subtopic and tuntas status
  const filteredItems = items.filter(item => {
    const matchesSubtopic = selectedSubtopic === 'ALL' || item.subtopic === selectedSubtopic;
    const matchesStatus = 
      selectedStatus === 'Semua' || 
      item.status === selectedStatus;
    return matchesSubtopic && matchesStatus;
  });

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <ArchiveX className="w-5 h-5 text-rose-400" /> Bank Salah & Jurnal Evaluasi Mandiri
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Evaluasi kelemahan secara terarah. Setiap jawaban salah yang kamu kerjakan di simulasi otomatis berkumpul di sini untuk dilesaikan ulang.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 rounded-xl border border-sky-950/80">
          <span className="text-[10px] text-slate-400 font-bold uppercase">Total Kendala</span>
          <span className="text-xs text-rose-400 font-mono font-black border-l border-sky-950 pl-2">
            {items.filter(i => i.status === 'Belum Tuntas').length} Belum Selesai
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Side: Sidebar-Filtering */}
        <div className="lg:col-span-1 bg-slate-900/30 border border-sky-950/60 p-4 rounded-2xl space-y-4">
          
          {/* Status folder selectors */}
          <div className="space-y-1">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block mb-1 px-1">Status Jawaban</span>
            <div className="flex flex-col gap-1">
              {(['Belum Tuntas', 'Tuntas', 'Semua'] as const).map(status => {
                const count = status === 'Semua' 
                  ? items.length 
                  : items.filter(i => i.status === status).length;
                
                const isActive = selectedStatus === status;

                return (
                  <button
                    key={status}
                    onClick={() => {
                      setSelectedStatus(status);
                      setSelectedSubtopic('ALL'); // Reset subtopic on status change to avoid empty filters
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all flex justify-between items-center cursor-pointer ${
                      isActive 
                        ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20' 
                        : 'text-slate-400 hover:text-white hover:bg-slate-950/40'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <FolderDot className={`w-3.5 h-3.5 ${isActive ? 'text-rose-400' : 'text-slate-500'}`} />
                      {status}
                    </span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                      isActive ? 'bg-rose-950/80 text-rose-300' : 'bg-slate-950 text-slate-500'
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Subtopic Filter lists */}
          <div className="space-y-1 pt-2 border-t border-sky-950/45">
            <span className="text-[10px] text-slate-500 font-bold tracking-wider uppercase block mb-1 px-1">Sub-Materi Soal</span>
            <div className="flex flex-col gap-1">
              <button
                onClick={() => setSelectedSubtopic('ALL')}
                className={`w-full text-left px-3 py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
                  selectedSubtopic === 'ALL'
                    ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25'
                    : 'text-slate-400 hover:text-white hover:bg-slate-950/45'
                }`}
              >
                📋 Semua Sub-topik
              </button>

              {subtopics.map(sub => {
                const count = items.filter(item => item.subtopic === sub && (selectedStatus === 'Semua' || item.status === selectedStatus)).length;
                if (count === 0 && selectedStatus !== 'Semua') return null; // hide if empty in current status context
                
                return (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubtopic(sub)}
                    className={`w-full text-left px-3 py-2 rounded-xl transition-all flex justify-between items-center gap-2 cursor-pointer ${
                      selectedSubtopic === sub
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/25 font-black'
                        : 'text-slate-400 hover:text-white hover:bg-slate-950/45 text-xs font-medium'
                    }`}
                  >
                    <span className="truncate text-xs">{sub}</span>
                    <span className="text-[9px] bg-slate-950 text-slate-500 font-bold px-1.5 py-0.5 rounded-full z-10 shrink-0">
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </div>

        {/* Right Side: List layout of wrong questions */}
        <div className="lg:col-span-3 space-y-4">
          
          <AnimatePresence mode="popLayout">
            {filteredItems.length > 0 ? (
              filteredItems.map((item) => {
                const isTuntas = item.status === 'Tuntas';
                const hasFeedback = feedback[item.id];
                const activeSelection = selectedAnswers[item.id] || item.userAnswer;

                return (
                  <motion.div
                    key={item.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className={`p-5 rounded-2xl border transition-all ${
                      isTuntas 
                        ? 'bg-emerald-950/10 border-emerald-500/20' 
                        : 'bg-slate-900/30 border-sky-950/60'
                    }`}
                  >
                    
                    {/* Header info */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-sky-950 pb-3 mb-4">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-extrabold uppercase tracking-widest px-2.5 py-0.5 rounded bg-sky-950/80 text-cyan-400 border border-cyan-500/10">
                          {item.question.subjectId.toUpperCase()}
                        </span>
                        <span className="text-xs text-slate-400 font-bold">
                          {item.subtopic}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-slate-500 font-bold">
                          Dicoba: {item.attemptCount}x
                        </span>
                        <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded flex items-center gap-1.5 ${
                          isTuntas 
                            ? 'bg-emerald-900/30 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-rose-900/30 text-rose-400 border border-rose-500/20'
                        }`}>
                          {isTuntas ? (
                            <>
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" /> Tuntas
                            </>
                          ) : (
                            <>
                              <AlertCircle className="w-3 h-3 text-rose-400" /> Belum Tuntas
                            </>
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Question text */}
                    <p className="text-xs md:text-sm text-slate-200 leading-relaxed font-semibold mb-4">
                      {item.question.text}
                    </p>

                    {/* Options list selection */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {item.question.options.map((opt) => {
                        const isSelected = activeSelection === opt.key;
                        const isCorrectKey = opt.key === item.question.correctAnswer;
                        
                        let optionStyle = 'bg-slate-950/50 border-sky-950/80 hover:border-sky-900 text-slate-400';
                        if (isSelected) {
                          optionStyle = isTuntas 
                            ? 'bg-emerald-500/10 border-emerald-400 text-emerald-300 font-extrabold'
                            : 'bg-rose-500/10 border-rose-400 text-rose-300 font-extrabold';
                        } else if (isTuntas && isCorrectKey) {
                          // Highlight correct key if already answered correctly
                          optionStyle = 'bg-emerald-500/5 border-emerald-500/30 text-emerald-300 font-bold';
                        }

                        return (
                          <button
                            key={opt.key}
                            disabled={isTuntas}
                            onClick={() => setSelectedAnswers(prev => ({ ...prev, [item.id]: opt.key }))}
                            className={`p-3 rounded-xl border text-left flex items-start gap-2.5 text-xs transition-all ${optionStyle} ${
                              isTuntas ? '' : 'cursor-pointer'
                            }`}
                          >
                            <span className={`w-5 h-5 rounded-full flex items-center justify-center font-bold text-[10px] shrink-0 ${
                              isSelected 
                                ? isTuntas ? 'bg-emerald-400 text-slate-950' : 'bg-rose-400 text-slate-950'
                                : 'bg-slate-950 border border-sky-950 text-slate-500'
                            }`}>
                              {opt.key}
                            </span>
                            <span className="leading-relaxed font-semibold">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Feedback and Results messaging */}
                    {hasFeedback && (
                      <div className={`mt-4 p-3 rounded-xl text-xs border ${
                        hasFeedback.correct 
                          ? 'bg-emerald-950/40 border-emerald-500/20 text-emerald-400' 
                          : 'bg-rose-950/40 border-rose-500/10 text-rose-400'
                      }`}>
                        {hasFeedback.msg}
                      </div>
                    )}

                    {/* Show explanation details */}
                    {(isTuntas || showExplanationId === item.id) && (
                      <div className="mt-4 p-4 bg-cyan-950/20 border border-cyan-500/10 rounded-xl text-xs text-slate-300 leading-relaxed font-semibold space-y-1">
                        <span className="font-extrabold text-cyan-400 uppercase tracking-wider block">Pembahasan Evaluasi:</span>
                        <p>{item.question.explanation}</p>
                      </div>
                    )}

                    {/* Actions panel */}
                    <div className="mt-4 pt-3 border-t border-sky-950/50 flex items-center justify-end gap-2">
                      {isTuntas ? (
                        <button
                          onClick={() => handleResetAttempt(item.id)}
                          className="px-4 py-2 bg-slate-950 hover:bg-slate-900 border border-sky-950 text-slate-400 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-slate-500" /> Selesaikan Lagi
                        </button>
                      ) : (
                        <button
                          disabled={!selectedAnswers[item.id]}
                          onClick={() => handleSolveAttempt(item.id, item.question)}
                          className="px-5 py-2.5 bg-rose-500 hover:bg-rose-600 disabled:opacity-40 text-slate-950 font-extrabold rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Jawab Ulang
                        </button>
                      )}
                    </div>

                  </motion.div>
                );
              })
            ) : (
              <div className="text-center py-16 bg-slate-900/10 border border-sky-950/60 rounded-2xl">
                <ArchiveX className="w-12 h-12 text-slate-600 mx-auto" />
                <h3 className="text-slate-300 mt-3 text-sm font-black">Jurnal Kosong</h3>
                <p className="text-slate-500 text-xs mt-1 max-w-sm mx-auto">
                  Keren sekali! Semua soal kendala sudah diselesaikan dengan benar, atau kamu belum memiliki catatan salah dari simulasi.
                </p>
                <div className="mt-4">
                  <span className="text-[10px] bg-slate-950 text-cyan-400 border border-sky-950 px-3 py-1.5 rounded-full font-mono font-bold uppercase select-none">
                    STATUS: 100% BEBAS EROR 🚀
                  </span>
                </div>
              </div>
            )}
          </AnimatePresence>

        </div>

      </div>

    </div>
  );
}
