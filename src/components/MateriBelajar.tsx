import React, { useState } from 'react';
import { 
  BookOpen, 
  BookMarked,
  BrainCircuit, 
  HelpCircle, 
  Atom, 
  Lightbulb, 
  CheckCircle,
  Clock,
  ExternalLink,
  Search
} from 'lucide-react';
import { motion } from 'motion/react';

interface TopicSummary {
  title: string;
  points: string[];
  tips: string;
}

export default function MateriBelajar() {
  const [activeTab, setActiveTab] = useState<'tps' | 'literasi' | 'penalaran'>('tps');
  const [searchQuery, setSearchQuery] = useState('');

  const subjects = {
    tps: [
      {
        title: 'Penalaran Umum (PU)',
        description: 'Uji logika deduktif, induktif, serta interpretasi visual data grafik.',
        icon: BrainCircuit,
        topics: [
          {
            title: 'Penalaran Logis & Silogisme',
            points: [
              'Silogisme Klasik: Jika p → q dan q → r, maka p → r.',
              'Modus Ponens: Premis (1) p → q, Premis (2) p, Konklusi: q.',
              'Modus Tollens: Premis (1) p → q, Premis (2) ~q, Konklusi: ~p.',
              'Negasi Pernyataan Majemuk: ~(p ∧ q) sama dengan ~p ∨ ~q (Hukum De Morgan).'
            ],
            tips: 'Gunakan diagram Venn untuk membayangkan himpunan jika pernyataan silogisme terdengar rumit atau membingungkan.'
          },
          {
            title: 'Analitis Hubungan Gambar & Matriks',
            points: [
              'Deteksi rotasi bentuk geometri, dilatasi skalar, dan pengulangan pola warna.',
              'Operasi bilangan di dalam gambar: Cari kecocokan hubungan operasional (+, -, *, /) antara sudut-sudut gambar dengan nilai tengah.'
            ],
            tips: 'Selalu prioritaskan operasi perkalian/pembagian terlebih dahulu saat mencari rumus nilai di dalam bentuk geometri.'
          }
        ]
      },
      {
        title: 'Pengetahuan Kuantitatif (PK)',
        description: 'Matematika dasar yang mengukur kemampuan komputasi aritmatika aljabar.',
        icon: Atom,
        topics: [
          {
            title: 'Teori Himpunan & Sistem Persamaan',
            points: [
              'Irisan & Gabungan Himpunan: n(A ∪ B) = n(A) + n(B) - n(A ∩ B).',
              'Sistem Persamaan Linear Dua Variabel (SPLDV): Selesaikan dengan eliminasi, substitusi cepat, atau determinan matriks Cramer.'
            ],
            tips: 'Substitusikan langsung nilai di pilihan ganda jika soal menanyakan angka koordinat pemisah SPLDV untuk menghemat waktu.'
          },
          {
            title: 'Sudut, Segitiga, & Lingkaran Geometri',
            points: [
              'Luas Lingkaran = πr² dan Keliling = 2πr.',
              'Aturan Pythagoras pada segitiga siku-siku: a² + b² = c².',
              'Jumlah total sudut dalam segitiga selalu sama dengan 180 derajat.'
            ],
            tips: 'Hafalkan Triple Pythagoras krusial (3-4-5, 5-12-13, 8-15-17) untuk menyelesaikannya dalam hitungan detik.'
          }
        ]
      }
    ],
    literasi: [
      {
        title: 'Literasi Bahasa Indonesia',
        description: 'Menganalisis gagasan esensial, penarikan kesimpulan logis, dan opini penulis.',
        icon: BookOpen,
        topics: [
          {
            title: 'Gagasan Utama & Ide Pokok',
            points: [
              'Gagasan utama terletak pada kalimat utama paragraf (bisa deduktif di awal, atau induktif di akhir).',
              'Bedakan antara kalimat fakta (objektif, dapat dibuktikan) dan kalimat opini (subjektif, berisi saran/asumsi).'
            ],
            tips: 'Skimming cepat di bagian awal dan akhir paragraf untuk mendeteksi kesimpulan pembahasan penulis secara efisien.'
          },
          {
            title: 'Analisis Koherensi & Hubungan Kalimat',
            points: [
              'Konjungsi Penjumlahan: Dan, serta, tambahan.',
              'Konjungsi Pertentangan: Namun, tetapi, melainkan.',
              'Koherensi menguji kepaduan antar kalimat agar tulisan tidak rancu.'
            ],
            tips: 'Perhatikan kata ganti penunjuk seperti *hal ini*, *tersebut*, dan *ia* untuk melacak arus paragraf.'
          }
        ]
      },
      {
        title: 'Literasi Bahasa Inggris',
        description: 'Comprehending text context, identifying author tone, and vocabulary matching.',
        icon: BookMarked,
        topics: [
          {
            title: 'Text Main Ideas & Synthesizing',
            points: [
              'Locate the topic sentence in each paragraph to quickly understand the core theme.',
              'Synthesizing information: Combine ideas from multiple paragraphs to form a unified summary.'
            ],
            tips: 'Look for transition keywords like "However", "Consequently", and "In addition" to map out the essay map structure.'
          },
          {
            title: 'Author’s Attitude & Tone Detection',
            points: [
              'Determining whether the atmosphere is neutral, pessimistic, supportive, warning, or highly critical.',
              'Contextual vocabulary: Selecting secondary definitions of common verbs depending on technical fields.'
            ],
            tips: 'Highlight adjective modifiers and adverbs used in paragraphs; they reflect the author’s exact subjectivity.'
          }
        ]
      }
    ],
    penalaran: [
      {
        title: 'Penalaran Matematika (PM)',
        description: 'Aplikasi matematika kompleks terhadap pemecahan skenario kasus kehidupan nyata.',
        icon: BrainCircuit,
        topics: [
          {
            title: 'Aritmatika Sosial & Persentase',
            points: [
              'Perhitungan Bunga Majemuk: Mn = M0 (1 + i)^n.',
              'Rasio dan Proporsi Senilai vs Berbalik Nilai.',
              'Persentase Keuntungan = (Untung / Harga Beli) * 100%.'
            ],
            tips: 'Gunakan tabel perbandingan x dan y untuk melihat apakah sifatnya berbalik nilai.'
          },
          {
            title: 'Statistika Data & Probabilitas',
            points: [
              'Nilai Rataan (Mean): Jumlah data dibagi total frekuensi.',
              'Teori Peluang Dasar: P(A) = n(A) / n(S).',
              'Kombinasi (Urutan tidak penting): nCr = n! / (r! * (n - r)!).'
            ],
            tips: 'Jika soal peluang menanyakan kata "paling sedikit satu", gunakan trik komplemen: 1 - P(sama sekali tidak).'
          }
        ]
      }
    ]
  };

  const getActiveSubjects = () => {
    return subjects[activeTab];
  };

  return (
    <div className="space-y-6 text-left">
      {/* Search and Navigation Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-cyan-400" /> Pusat Materi Belajar UTBKPro
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Pelajari konsep fundamental, rumus praktis, dan trik eliminasi cepat buatan para ahli akademisi.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-sky-950/40">
          {(['tps', 'literasi', 'penalaran'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-xs rounded-lg font-bold transition-all uppercase tracking-wide ${
                activeTab === tab 
                  ? 'bg-cyan-500 text-slate-950 shadow-lg shadow-cyan-500/10' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab === 'tps' ? 'Tes Potensi Skolastik (TPS)' : 
               tab === 'literasi' ? 'Literasi Bahasa' : 'Penalaran MTK'}
            </button>
          ))}
        </div>
      </div>

      {/* Topics Content Structure */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {getActiveSubjects().map((subj, index) => (
          <div key={subj.title} className="bg-slate-900/60 p-5 rounded-2xl border border-sky-900/20 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 border-b border-sky-950/50 pb-3 mb-4">
                <div className="w-9 h-9 bg-cyan-500/10 rounded-lg flex items-center justify-center text-cyan-400 border border-cyan-500/20">
                  <subj.icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white">{subj.title}</h3>
                  <p className="text-xs text-slate-400">{subj.description}</p>
                </div>
              </div>

              {/* Topics detail list */}
              <div className="space-y-4">
                {subj.topics.map((topic, tIdx) => (
                  <div key={topic.title} className="bg-slate-950/40 p-4 rounded-xl border border-sky-950/60">
                    <h4 className="text-xs font-bold text-cyan-400 uppercase tracking-widest flex items-center gap-1.5">
                      <BookMarked className="w-3.5 h-3.5 text-cyan-400" /> {topic.title}
                    </h4>
                    
                    <ul className="mt-3.5 space-y-2 text-xs text-slate-300">
                      {topic.points.map((pt, ptIdx) => (
                        <li key={ptIdx} className="flex items-start gap-2 leading-relaxed">
                          <CheckCircle className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {/* Pro tips badge */}
                    <div className="mt-4 p-3 bg-cyan-950/30 border border-cyan-500/20 rounded-lg flex items-start gap-2 text-xs text-emerald-300">
                      <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-extrabold text-cyan-400">Tips Cepat: </span>
                        <span>{topic.tips}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Practice shortcut */}
            <div className="mt-5 pt-4 border-t border-sky-950/50 flex items-center justify-between text-xs">
              <span className="text-slate-500 flex items-center gap-1 select-none">
                <Clock className="w-3.5 h-3.5" /> Estimasi belajar: 45 Menit
              </span>
              <span className="text-cyan-400 font-bold hover:underline cursor-pointer flex items-center gap-1 select-none">
                Mulai Berlatih Soal Sub-tes <ExternalLink className="w-3 h-3" />
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Motivational Info Footer Banner */}
      <div className="bg-gradient-to-r from-sky-950/30 via-slate-950/50 to-emerald-950/25 p-5 rounded-2xl border border-cyan-500/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500/10 rounded-lg flex items-center justify-center text-cyan-400 border border-cyan-500/20">
            <Lightbulb className="w-5 h-5 text-cyan-400" />
          </div>
          <div>
            <span className="text-xs font-bold text-cyan-400">Tahukah Kamu?</span>
            <p className="text-xs text-slate-300 leading-relaxed mt-0.5">
              Skor UTBK dirumuskan menggunakan sistem penilaian **IRT (Item Response Theory)**. Soal sulit yang dijawab benar bernilai lebih tinggi!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
