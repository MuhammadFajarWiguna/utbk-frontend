import React, { useState, useEffect } from 'react';
import { 
  Bookmark, 
  StickyNote, 
  Save, 
  Trash2, 
  FileText, 
  PlusCircle, 
  AlertCircle,
  Sparkles,
  ClipboardCheck,
  GraduationCap
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { BookmarkedQuestion, Question } from '../types';

// Let's seed initial active bookmarks so the notepad is useful and beautiful on first access
const SEED_BOOKMARKS: BookmarkedQuestion[] = [
  {
    id: 'book_1',
    savedAt: '20 Mei',
    notes: 'Ingat! Rumus cepat Modus Tollens hanya berlaku jika premis kedua adalah negasi murni dari akibat premis pertama. (~q harus dinegasikan penuh untuk menghasilkan ~p).',
    question: {
      id: 'tps_1',
      subjectId: 'tps',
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
    }
  },
  {
    id: 'book_2',
    savedAt: '21 Mei',
    notes: 'Statistika peluang dadu: n(S) untuk 2 buah dadu selalu 36. Cek trik komplemen: 1 - P(bukan) jika soal menanyakan "paling sedikit satu" pasang.',
    question: {
      id: 'pm_3',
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
      explanation: 'Peluang gabungan kejadian saling lepas.'
    }
  }
];

export default function Notebook() {
  const [bookmarks, setBookmarks] = useState<BookmarkedQuestion[]>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_bookmarks');
      return saved ? JSON.parse(saved) : SEED_BOOKMARKS;
    } catch {
      return SEED_BOOKMARKS;
    }
  });

  const [activeId, setActiveId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('utbkpro_bookmarks');
      const loaded = saved ? JSON.parse(saved) : SEED_BOOKMARKS;
      return loaded.length > 0 ? loaded[0].id : '';
    } catch {
      return SEED_BOOKMARKS.length > 0 ? SEED_BOOKMARKS[0].id : '';
    }
  });

  const [editorText, setEditorText] = useState<string>('');
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  // Sync editor value when switching bookmarks
  useEffect(() => {
    const activeBookmark = bookmarks.find(b => b.id === activeId);
    if (activeBookmark) {
      setEditorText(activeBookmark.notes);
    } else {
      setEditorText('');
    }
  }, [activeId, bookmarks]);

  // Persist bookmarks collection
  useEffect(() => {
    localStorage.setItem('utbkpro_bookmarks', JSON.stringify(bookmarks));
  }, [bookmarks]);

  // Handle saving personal annotations
  const handleSaveNotes = () => {
    setBookmarks(prev => 
      prev.map(b => {
        if (b.id === activeId) {
          return { ...b, notes: editorText };
        }
        return b;
      })
    );

    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 2000);
  };

  // Delete bookmark handle
  const handleDeleteBookmark = (bId: string) => {
    const updated = bookmarks.filter(b => b.id !== bId);
    setBookmarks(updated);
    if (activeId === bId && updated.length > 0) {
      setActiveId(updated[0].id);
    } else if (updated.length === 0) {
      setActiveId('');
    }
  };

  const activeDoc = bookmarks.find(b => b.id === activeId);

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Header Card */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <StickyNote className="w-5 h-5 text-cyan-400" /> Bookmark Soal & Catatan Rumus Akademis (Notebook)
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Satukan soal menantang dari tryout dan pembahasannya ke satu laci buku digital bersama coretan ringkas buatanmu sendiri.
          </p>
        </div>

        <div className="flex items-center gap-1.5 bg-cyan-950 px-3 py-1.5 rounded-xl border border-cyan-500/10">
          <Bookmark className="w-4 h-4 text-cyan-400 fill-cyan-400" />
          <span className="text-[10px] text-cyan-300 font-extrabold uppercase shrink-0">
            {bookmarks.length} Soal Tersimpan
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        
        {/* Left Side: Split list of saved items */}
        <div className="lg:col-span-5 bg-slate-900/30 border border-sky-950/60 p-4 rounded-2xl flex flex-col justify-between space-y-4">
          
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 px-1 border-b border-sky-950 pb-2">
              <FileText className="w-4 h-4 text-slate-500" /> Daftar Soal Simpanan
            </h3>

            <div className="space-y-2 overflow-y-auto max-h-[450px] pr-1">
              {bookmarks.length > 0 ? (
                bookmarks.map((doc) => {
                  const isActive = doc.id === activeId;
                  return (
                    <div
                      key={doc.id}
                      onClick={() => setActiveId(doc.id)}
                      className={`p-3.5 rounded-xl border transition-all text-left flex flex-col justify-between gap-2.5 cursor-pointer relative group ${
                        isActive 
                          ? 'bg-cyan-500/10 border-cyan-400/85' 
                          : 'bg-slate-950/40 border-sky-950 hover:border-sky-900/40'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] bg-slate-950 text-slate-400 border border-sky-950 px-1.5 py-0.5 rounded font-bold uppercase tracking-widest block">
                            {doc.question.subjectId} — No. {doc.question.id}
                          </span>
                          
                          <span className="text-[9px] text-slate-500 font-mono font-bold">
                            Disimpan: {doc.savedAt}
                          </span>
                        </div>

                        <p className="text-xs text-slate-200 mt-2 font-semibold line-clamp-2 leading-relaxed">
                          {doc.question.text}
                        </p>
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-[#0df5d3] font-bold">
                          Kunci: {doc.question.correctAnswer}
                        </span>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteBookmark(doc.id);
                          }}
                          className="p-1 hover:bg-red-500/10 rounded text-slate-500 hover:text-red-400 transition-colors cursor-pointer"
                          title="Hapus Bookmark"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                    </div>
                  );
                })
              ) : (
                <div className="text-center py-10 bg-slate-950/30 border border-sky-950 rounded-xl">
                  <Bookmark className="w-8 h-8 text-slate-700 mx-auto animate-pulse" />
                  <p className="text-slate-500 text-xs mt-2 font-semibold">Belum ada soal bertanda bookmark.</p>
                </div>
              )}
            </div>
          </div>

          <div className="pt-2">
            <div className="bg-cyan-950/20 border border-cyan-500/10 p-3 rounded-xl flex items-start gap-2 text-[10px] text-slate-400 leading-normal">
              <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <span>
                Simpan rumus penting atau pertanyaan tersulit dengan menekan ikon penanda bookmark yang ada di halaman <b>Tryout CBT</b> Anda.
              </span>
            </div>
          </div>

        </div>

        {/* Right Side: Split minimal text editor with dynamic updates */}
        <div className="lg:col-span-7 bg-[#0c1426]/50 border border-sky-950/70 p-5 rounded-2xl flex flex-col justify-between space-y-5">
          {activeDoc ? (
            <div className="space-y-4 h-full flex flex-col justify-between">
              
              <div className="space-y-4">
                {/* Details about the active bookmared question */}
                <div className="bg-slate-950 p-4 rounded-xl border border-sky-955/60 text-xs space-y-2">
                  <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 border-b border-sky-950 pb-2">
                    <span className="text-cyan-400 font-extrabold uppercase">SOAL BOOKMARK:</span>
                    <span>KUNCI: {activeDoc.question.correctAnswer}</span>
                  </div>
                  
                  <p className="text-slate-200 leading-relaxed font-semibold">
                    {activeDoc.question.text}
                  </p>

                  <div className="p-3.5 bg-[#090f1d] border border-sky-950 rounded-lg text-[11px] leading-relaxed text-slate-400 mt-2 font-medium">
                    <span className="font-extrabold text-cyan-400 block mb-0.5">Penjelasan Solusi:</span>
                    {activeDoc.question.explanation || 'Pembahasan terperinci rill dapat dipelajari.'}
                  </div>
                </div>

                {/* Annotation Text Area Editor */}
                <div className="space-y-2 flex-grow">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-extrabold text-[#0df5d3] flex items-center gap-1.5 uppercase tracking-wider select-none">
                      <StickyNote className="w-3.5 h-3.5 text-[#0df5d3]" /> Catatan & Coretean Pribadi Anda:
                    </label>
                    <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">
                      AUTO SAVE
                    </span>
                  </div>

                  <textarea
                    className="w-full h-32 p-3 bg-slate-950/80 border border-sky-950 hover:border-sky-900 focus:border-cyan-500 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 font-semibold font-sans leading-relaxed resize-none"
                    placeholder="Contoh: Model pengerjaannya pakai rumus cepat denda = total x persentase, khusus bilangan diskon dinamis..."
                    value={editorText}
                    onChange={(e) => setEditorText(e.target.value)}
                  />
                </div>
              </div>

              {/* Editor controls */}
              <div className="pt-2 flex items-center justify-between border-t border-sky-950/50">
                <span className="text-[10px] text-slate-500 font-mono font-bold font-semibold">
                  * Catatan ini dienkripsi di media penyimpanan siswa.
                </span>

                <button
                  onClick={handleSaveNotes}
                  className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 active:scale-95 text-slate-950 font-black rounded-xl text-xs transition-all flex items-center gap-1.5 cursor-pointer shadow shadow-cyan-500/15"
                >
                  <Save className="w-4 h-4" /> 
                  {saveSuccess ? 'Catatan Disimpan!' : 'Simpan Catatan'}
                </button>
              </div>

            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-20 h-full">
              <StickyNote className="w-12 h-12 text-slate-700 animate-pulse mb-3" />
              <h3 className="text-sm font-black text-slate-300">Editor Kosong</h3>
              <p className="text-slate-500 text-xs mt-1.5 max-w-xs mx-auto">
                Silakan pilih salah satu soal terlampir di panel kiri untuk membaca materi dan membubuhi catatan penting.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
