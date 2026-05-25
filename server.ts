import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { createClient } from "@supabase/supabase-js";

dotenv.config();

// SQL Schema for manual migration setup inside the Supabase Console:
/*
-- 1. Tryout History Table
CREATE TABLE IF NOT EXISTS tryout_history (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  subject_name TEXT,
  total_questions INTEGER,
  score INTEGER,
  timestamp TEXT,
  status TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Bookmarks Table
CREATE TABLE IF NOT EXISTS bookmarks (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  notes TEXT,
  question JSONB,
  saved_at TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Error Bank Table
CREATE TABLE IF NOT EXISTS error_bank (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL,
  subtopic TEXT,
  status TEXT,
  attempt_count INTEGER,
  user_answer TEXT,
  question JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
*/

// Local databases for fallback mode when Supabase credentials are not specified
const localUsers: any[] = [
  { id: "u_demo", email: "siswa@utbkpro.com", password: "password123", name: "Siswa UTBKPro Premium", role: "user" },
  { id: "u_admin", email: "admin@utbkpro.com", password: "admin123", name: "Administrator UTBKPro", role: "admin" },
  { id: "u_abu", email: "abu@gmail.com", password: "abu123", name: "Abu Admin", role: "admin" }
];
const localSessions = new Map<string, any>();
const localHistoryDB = new Map<string, any[]>();
const localBookmarksDB = new Map<string, any[]>();
const localErrorBankDB = new Map<string, any[]>();

// In-Memory Database for Soal (Questions) and Latihan v1 matching UTBK Platform API
const questionsDB: any[] = [
  {
    id: "4fca07ab-be3d-4bea-9d6b-1536592c171c",
    mapel: "TKA_SAINTEK",
    tingkat: "mudah",
    pertanyaan: "[SEED] Manakah yang termasuk bilangan prima di bawah 10?",
    text: "[SEED] Manakah yang termasuk bilangan prima di bawah 10?",
    tipe: "MULTIPLE_CHOICE",
    type: "multi-select",
    opsi: { A: "1", B: "2", C: "4", D: "5", E: "7" },
    options: [
      { key: "A", text: "1" },
      { key: "B", text: "2" },
      { key: "C", text: "4" },
      { key: "D", text: "5" },
      { key: "E", text: "7" }
    ],
    jawaban: ["B", "D", "E"],
    correctAnswer: "B,D,E",
    pembahasan: "Bilangan prima di bawah 10 adalah 2, 5, dan 7.",
    explanation: "Bilangan prima di bawah 10 adalah 2, 5, dan 7."
  },
  {
    id: "2a881173-97a7-401c-9a9f-a6d64b3c2cbe",
    mapel: "TPS",
    tingkat: "sedang",
    pertanyaan: "[SEED] Tentukan benar atau salah pernyataan berikut tentang sistem tata surya.",
    text: "[SEED] Tentukan benar atau salah pernyataan berikut tentang sistem tata surya.",
    tipe: "TRUE_FALSE",
    type: "true-false",
    opsi: [
      "Matahari adalah bintang",
      "Bulan adalah planet",
      "Bumi mengelilingi Matahari",
      "Mars memiliki dua bulan"
    ],
    statements: [
      { id: "2a881173-97a7-401c-9a9f-a6d64b3c2cbe_s0", text: "Matahari adalah bintang", correctAnswer: "Benar" },
      { id: "2a881173-97a7-401c-9a9f-a6d64b3c2cbe_s1", text: "Bulan adalah planet", correctAnswer: "Salah" },
      { id: "2a881173-97a7-401c-9a9f-a6d64b3c2cbe_s2", text: "Bumi mengelilingi Matahari", correctAnswer: "Benar" },
      { id: "2a881173-97a7-401c-9a9f-a6d64b3c2cbe_s3", text: "Mars memiliki dua bulan", correctAnswer: "Benar" }
    ],
    jawaban: { "0": "Benar", "1": "Salah", "2": "Benar", "3": "Benar" },
    correctAnswer: "Benar,Salah,Benar,Benar",
    pembahasan: "Matahari adalah bintang (Benar), Bulan adalah planet (Salah), Bumi mengelilingi Matahari (Benar), Mars memiliki dua satelit alami Phobos & Deimos (Benar).",
    explanation: "Matahari adalah bintang (Benar), Bulan adalah planet (Salah), Bumi mengelilingi Matahari (Benar), Mars memiliki dua satelit alami Phobos & Deimos (Benar)."
  },
  {
    id: "598fc812-9643-4fa0-9bde-c5cd1ad50da1",
    mapel: "TKA_SAINTEK",
    tingkat: "mudah",
    pertanyaan: "[SEED] Berapa hasil dari 15 x 4 - 20?",
    text: "[SEED] Berapa hasil dari 15 x 4 - 20?",
    tipe: "SHORT_ANSWER",
    type: "short-answer",
    opsi: null,
    options: [],
    jawaban: "40",
    correctAnswer: "40",
    pembahasan: "Langkah-langkah pengerjaan: 15 dikalikan 4 menghasilkan 60. Kemudian dikurangi dengan 20, yang menghasilkan akhir 40.",
    explanation: "Langkah-langkah pengerjaan: 15 dikalikan 4 menghasilkan 60. Kemudian dikurangi dengan 20, yang menghasilkan akhir 40."
  },
  {
    id: "e1a7a867-6989-4b6f-9019-e234ac56a38b",
    mapel: "TPS",
    tingkat: "mudah",
    pertanyaan: "[SEED] Manakah yang merupakan ibu kota Indonesia?",
    text: "[SEED] Manakah yang merupakan ibu kota Indonesia?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: { A: "Surabaya", B: "Bandung", C: "Jakarta", D: "Medan", E: "Makassar" },
    options: [
      { key: "A", text: "Surabaya" },
      { key: "B", text: "Bandung" },
      { key: "C", text: "Jakarta" },
      { key: "D", text: "Medan" },
      { key: "E", text: "Makassar" }
    ],
    jawaban: "C",
    correctAnswer: "C",
    pembahasan: "Ibu kota Indonesia adalah Jakarta sesuai dengan ketetapan undang-undang terkait.",
    explanation: "Ibu kota Indonesia adalah Jakarta sesuai dengan ketetapan undang-undang terkait."
  },
  {
    id: "121bae9f-9923-474a-b036-b0f08da7ba11",
    mapel: "TPS",
    tingkat: "mudah",
    pertanyaan: "siapa nama presiden indonesia",
    text: "siapa nama presiden indonesia",
    tipe: "TRUE_FALSE",
    type: "true-false",
    opsi: ["jokowi", "prabowo"],
    statements: [
      { id: "121bae9f-9923-474a-b036-b0f08da7ba11_s0", text: "jokowi", correctAnswer: "Salah" },
      { id: "121bae9f-9923-474a-b036-b0f08da7ba11_s1", text: "prabowo", correctAnswer: "Benar" }
    ],
    jawaban: { "0": "Salah", "1": "Benar" },
    correctAnswer: "Salah,Benar",
    pembahasan: "Presiden Indonesia saat ini adalah Prabowo Subianto.",
    explanation: "Presiden Indonesia saat ini adalah Prabowo Subianto."
  },
  {
    id: "soal_1",
    mapel: "TPS",
    tingkat: "Sedang",
    pertanyaan: "Jika Fazar rajin belajar, maka ia lulus UTBK. Jika Fazar lulus UTBK, maka ia ditraktir makan steak. Diketahui malam ini Fazar tidak ditraktir makan steak. Apa kesimpulan yang paling tepat secara logis?",
    text: "Jika Fazar rajin belajar, maka ia lulus UTBK. Jika Fazar lulus UTBK, maka ia ditraktir makan steak. Diketahui malam ini Fazar tidak ditraktir makan steak. Apa kesimpulan yang paling tepat secara logis?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "Fazar lulus UTBK namun tidak makan steak.",
      B: "Fazar rajin belajar.",
      C: "Fazar tidak rajin belajar.",
      D: "Fazar rajin belajar namun tidak lulus UTBK.",
      E: "Tidak dapat ditarik kesimpulan yang pasti."
    },
    options: [
      { key: "A", text: "Fazar lulus UTBK namun tidak makan steak." },
      { key: "B", text: "Fazar rajin belajar." },
      { key: "C", text: "Fazar tidak rajin belajar." },
      { key: "D", text: "Fazar rajin belajar namun tidak lulus UTBK." },
      { key: "E", text: "Tidak dapat ditarik kesimpulan yang pasti." }
    ],
    jawaban: "C",
    correctAnswer: "C",
    pembahasan: "Menggunakan aturan Modus Tollens: p → q, q → r disederhanakan menjadi p → r. Diketahui penyangkalan akibat r (~r: tidak ditraktir makan steak), maka kesimpulannya juga negasi sebab p (~p: Fazar tidak rajin belajar).",
    explanation: "Menggunakan aturan Modus Tollens: p → q, q → r disederhanakan menjadi p → r. Diketahui penyangkalan akibat r (~r: tidak ditraktir makan steak), maka kesimpulannya juga negasi sebab p (~p: Fazar tidak rajin belajar)."
  },
  {
    id: "soal_mudah_tps_1",
    mapel: "TPS",
    tingkat: "Mudah",
    pertanyaan: "Jika hari ini hujan, maka Fazar membawa payung. Hari ini Fazar tidak membawa payung. Apa kesimpulan yang paling tepat?",
    text: "Jika hari ini hujan, maka Fazar membawa payung. Hari ini Fazar tidak membawa payung. Apa kesimpulan yang paling tepat?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "Hari ini hujan deras.",
      B: "Hari ini tidak hujan.",
      C: "Fazar lupa membawa payung.",
      D: "Hari ini mendung tetapi tidak hujan.",
      E: "Fazar berteduh di halte."
    },
    options: [
      { key: "A", text: "Hari ini hujan deras." },
      { key: "B", text: "Hari ini tidak hujan." },
      { key: "C", text: "Fazar lupa membawa payung." },
      { key: "D", text: "Hari ini mendung tetapi tidak hujan." },
      { key: "E", text: "Fazar berteduh di halte." }
    ],
    jawaban: "B",
    correctAnswer: "B",
    pembahasan: "Berdasarkan Modus Tollens, p → q dan ~q disimpulkan ~p (Hari ini tidak hujan).",
    explanation: "Berdasarkan Modus Tollens, p → q dan ~q disimpulkan ~p (Hari ini tidak hujan)."
  },
  {
    id: "soal_mudah_tps_2",
    mapel: "TPS",
    tingkat: "Mudah",
    pertanyaan: "Tentukan angka berikutnya dari pola barisan berikut: 2, 4, 8, 16, ...",
    text: "Tentukan angka berikutnya dari pola barisan berikut: 2, 4, 8, 16, ...",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "20",
      B: "24",
      C: "32",
      D: "40",
      E: "48"
    },
    options: [
      { key: "A", text: "20" },
      { key: "B", text: "24" },
      { key: "C", text: "32" },
      { key: "D", text: "40" },
      { key: "E", text: "48" }
    ],
    jawaban: "C",
    correctAnswer: "C",
    pembahasan: "Polanya adalah setiap suku dikalikan dengan 2 secara berurutan. Angka berikutnya setelah 16 adalah 16 * 2 = 32.",
    explanation: "Polanya adalah setiap suku dikalikan dengan 2 secara berurutan. Angka berikutnya setelah 16 adalah 16 * 2 = 32."
  },
  {
    id: "soal_2",
    mapel: "Penalaran Matematika",
    tingkat: "Sedang",
    pertanyaan: "Nilai x dan y memenuhi sistem persamaan linear: 2x + 3y = 12 dan x - y = 1. Berapakah hasil perkalian x * y?",
    text: "Nilai x dan y memenuhi sistem persamaan linear: 2x + 3y = 12 dan x - y = 1. Berapakah hasil perkalian x * y?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "2",
      B: "6",
      C: "8",
      D: "12",
      E: "15"
    },
    options: [
      { key: "A", text: "2" },
      { key: "B", text: "6" },
      { key: "C", text: "8" },
      { key: "D", text: "12" },
      { key: "E", text: "15" }
    ],
    jawaban: "B",
    correctAnswer: "B",
    pembahasan: "Dari persamaan kedua, x = y + 1. Substitusikan ke persamaan pertama: 2(y + 1) + 3y = 12 → 5y = 10 → y = 2. Maka x = 3. Hasil dari x * y adalah 3 * 2 = 6.",
    explanation: "Dari persamaan kedua, x = y + 1. Substitusikan ke persamaan pertama: 2(y + 1) + 3y = 12 → 5y = 10 → y = 2. Maka x = 3. Hasil dari x * y adalah 3 * 2 = 6."
  },
  {
    id: "soal_mudah_pm_1",
    mapel: "Penalaran Matematika",
    tingkat: "Mudah",
    pertanyaan: "Fazar membeli sebuah buku seharga Rp100.000 dengan diskon sebesar 15%. Berapakah jumlah uang yang harus dibayarkan oleh Fazar?",
    text: "Fazar membeli sebuah buku seharga Rp100.000 dengan diskon sebesar 15%. Berapakah jumlah uang yang harus dibayarkan oleh Fazar?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "Rp15.000",
      B: "Rp75.000",
      C: "Rp80.000",
      D: "Rp85.000",
      E: "Rp90.000"
    },
    options: [
      { key: "A", text: "Rp15.000" },
      { key: "B", text: "Rp75.000" },
      { key: "C", text: "Rp80.000" },
      { key: "D", text: "Rp85.000" },
      { key: "E", text: "Rp90.000" }
    ],
    jawaban: "D",
    correctAnswer: "D",
    pembahasan: "Nilai diskon = 15% * Rp100.000 = Rp15.000. Jumlah uang yang dibayarkan = Rp100.000 - Rp15.000 = Rp85.000.",
    explanation: "Nilai diskon = 15% * Rp100.000 = Rp15.000. Jumlah uang yang dibayarkan = Rp100.000 - Rp15.000 = Rp85.000."
  },
  {
    id: "soal_mudah_pm_2",
    mapel: "Penalaran Matematika",
    tingkat: "Mudah",
    pertanyaan: "Sebuah mobil menempuh jarak 120 km dengan kecepatan rata-rata 60 km/jam. Berapa jam waktu yang dibutuhkan untuk perjalanan tersebut?",
    text: "Sebuah mobil menempuh jarak 120 km dengan kecepatan rata-rata 60 km/jam. Berapa jam waktu yang dibutuhkan untuk perjalanan tersebut?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "1,5 jam",
      B: "2 jam",
      C: "2,5 jam",
      D: "3 jam",
      E: "4 jam"
    },
    options: [
      { key: "A", text: "1,5 jam" },
      { key: "B", text: "2 jam" },
      { key: "C", text: "2,5 jam" },
      { key: "D", text: "3 jam" },
      { key: "E", text: "4 jam" }
    ],
    jawaban: "B",
    correctAnswer: "B",
    pembahasan: "Waktu tempuh dihitung dengan membagi jarak dengan kecepatan: t = s / v. t = 120 / 60 = 2 jam.",
    explanation: "Waktu tempuh dihitung dengan membagi jarak dengan kecepatan: t = s / v. t = 120 / 60 = 2 jam."
  },
  {
    id: "soal_3",
    mapel: "TPS",
    tingkat: "Sulit",
    pertanyaan: "Sebuah wadah berisi bola merah dan bola biru dengan rasio jumlah 3:5. Jika ditambahkan 4 bola merah ke dalam wadah, rasionya menjadi 1:1. Berapakah total jumlah seluruh bola mula-mula?",
    text: "Sebuah wadah berisi bola merah dan bola biru dengan rasio jumlah 3:5. Jika ditambahkan 4 bola merah ke dalam wadah, rasionya menjadi 1:1. Berapakah total jumlah seluruh bola mula-mula?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "8 bola",
      B: "12 bola",
      C: "16 bola",
      D: "20 bola",
      E: "24 bola"
    },
    options: [
      { key: "A", text: "8 bola" },
      { key: "B", text: "12 bola" },
      { key: "C", text: "16 bola" },
      { key: "D", text: "20 bola" },
      { key: "E", text: "24 bola" }
    ],
    jawaban: "C",
    correctAnswer: "C",
    pembahasan: "Misalkan jumlah merah = 3a dan biru = 5a. Persamaan: (3a + 4) / 5a = 1/1 → 3a + 4 = 5a → 2a = 4 → a = 2. Jumlah bola awal = 3a + 5a = 8a = 16 bola.",
    explanation: "Misalkan jumlah merah = 3a dan biru = 5a. Persamaan: (3a + 4) / 5a = 1/1 → 3a + 4 = 5a → 2a = 4 → a = 2. Jumlah bola awal = 3a + 5a = 8a = 16 bola."
  },
  {
    id: "soal_4",
    mapel: "Literasi Bahasa Indonesia",
    tingkat: "Mudah",
    pertanyaan: "Semua mahasiswa PTN wajib mengikuti mata kuliah dasar. Beberapa orang yang mengikuti mata kuliah dasar adalah anggota organisasi pecinta alam. Simpulan yang tepat adalah...",
    text: "Semua mahasiswa PTN wajib mengikuti mata kuliah dasar. Beberapa orang yang mengikuti mata kuliah dasar adalah anggota organisasi pecinta alam. Simpulan yang tepat adalah...",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "Semua mahasiswa PTN adalah pecinta alam.",
      B: "Semua pecinta alam adalah mahasiswa PTN.",
      C: "Beberapa mahasiswa PTN mengikuti organisasi pecinta alam.",
      D: "Tidak ada mahasiswa PTN yang mengikuti pecinta alam.",
      E: "Semua mahasiswa PTN wajib bergabung ke pecinta alam."
    },
    options: [
      { key: "A", text: "Semua mahasiswa PTN adalah pecinta alam." },
      { key: "B", text: "Semua pecinta alam adalah mahasiswa PTN." },
      { key: "C", text: "Beberapa mahasiswa PTN mengikuti organisasi pecinta alam." },
      { key: "D", text: "Tidak ada mahasiswa PTN yang mengikuti pecinta alam." },
      { key: "E", text: "Semua mahasiswa PTN wajib bergabung ke pecinta alam." }
    ],
    jawaban: "C",
    correctAnswer: "C",
    pembahasan: "Karena seluruh mahasiswa PTN wajib mengikuti MK dasar, dan sebagian peserta MK dasar adalah anggota pecinta alam, konklusi logisnya sebagian mahasiswa PTN adalah anggota pecinta alam.",
    explanation: "Karena seluruh mahasiswa PTN wajib mengikuti MK dasar, dan sebagian peserta MK dasar adalah anggota pecinta alam, konklusi logisnya sebagian mahasiswa PTN adalah anggota pecinta alam."
  },
  {
    id: "soal_mudah_lit_2",
    mapel: "Literasi Bahasa Indonesia",
    tingkat: "Mudah",
    pertanyaan: "Carilah sinonim kata 'efisien' yang paling tepat sesuai dengan penggunaannya pada kalimat efektif!",
    text: "Carilah sinonim kata 'efisien' yang paling tepat sesuai dengan penggunaannya pada kalimat efektif!",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "Berdaya guna",
      B: "Berlebihan",
      C: "Tergesa-gesa",
      D: "Boros",
      E: "Berulang-ulang"
    },
    options: [
      { key: "A", text: "Berdaya guna" },
      { key: "B", text: "Berlebihan" },
      { key: "C", text: "Tergesa-gesa" },
      { key: "D", text: "Boros" },
      { key: "E", text: "Berulang-ulang" }
    ],
    jawaban: "A",
    correctAnswer: "A",
    pembahasan: "Kata 'efisien' dalam KBBI memiliki arti tepat atau sesuai untuk mengerjakan sesuatu (berdaya guna / hemat tenaga, biaya, dan waktu).",
    explanation: "Kata 'efisien' dalam KBBI memiliki arti tepat atau sesuai untuk mengerjakan sesuatu (berdaya guna / hemat tenaga, biaya, dan waktu)."
  },
  {
    id: "soal_5",
    mapel: "Literasi Bahasa Inggris",
    tingkat: "Medium",
    pertanyaan: "In standard academic writing, the transition phrase 'in light of the data' is closest in meaning to which of the following options?",
    text: "In standard academic writing, the transition phrase 'in light of the data' is closest in meaning to which of the following options?",
    tipe: "SINGLE_CHOICE",
    type: "single-choice",
    opsi: {
      A: "In direct opposition to the facts presented.",
      B: "Considering or taking information into account.",
      C: "Before any information was collected.",
      D: "To speculate without empirical support.",
      E: "Changing the topic of study completely."
    },
    options: [
      { key: "A", text: "In direct opposition to the facts presented." },
      { key: "B", text: "Considering or taking information into account." },
      { key: "C", text: "Before any information was collected." },
      { key: "D", text: "To speculate without empirical support." },
      { key: "E", text: "Changing the topic of study completely." }
    ],
    jawaban: "B",
    correctAnswer: "B",
    pembahasan: "The idiom 'in light of' means taking something into consideration or consideration of facts/events/data that have been presented.",
    explanation: "The idiom 'in light of' means taking something into consideration or consideration of facts/events/data that have been presented."
  }
];

const latihanSessions = new Map<string, any>();

// Pre-seed some default data for u_demo
localHistoryDB.set("u_demo", [
  { id: 'h_1', subjectName: 'TPS Skolastik', totalQuestions: 3, score: 550, timestamp: '15 Mei', status: 'Completed' },
  { id: 'h_2', subjectName: 'Penalaran Matematika', totalQuestions: 3, score: 620, timestamp: '18 Mei', status: 'Completed' }
]);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Initialize Supabase Client lazily to prevent startup crash
  let supabase: ReturnType<typeof createClient> | null = null;
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

  if (supabaseUrl && supabaseAnonKey && supabaseUrl !== "MY_SUPABASE_URL" && supabaseAnonKey !== "MY_SUPABASE_ANON_KEY") {
    try {
      supabase = createClient(supabaseUrl, supabaseAnonKey);
      console.log("Supabase Client successfully initialized on the server.");
    } catch (err) {
      console.error("Failed to initialize Supabase:", err);
    }
  } else {
    console.warn("SUPABASE_URL or SUPABASE_ANON_KEY is missing/empty. Operating in Simulated Local Mode.");
  }

  // Initialize Gemini client safely
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    console.log("Gemini SDK successfully initialized on the server.");
  } else {
    console.warn("GEMINI_API_KEY is not defined in the environment. Falling back to sandbox explanations.");
  }

  // === AUTHENTICATION APIS ===

  // 1. Auth Status Check
  app.get("/api/auth/status", (req, res) => {
    const authHeader = req.headers.authorization;
    let currentUser = null;
    const isSupabase = !!supabase;

    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      if (localSessions.has(token)) {
        currentUser = localSessions.get(token);
      }
    }

    res.json({
      isSupabaseConnected: isSupabase,
      user: currentUser,
      configNeeded: !isSupabase,
      supabaseUrl: isSupabase ? supabaseUrl : null
    });
  });

  // 2. Auth Register
  app.post("/api/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email dan password wajib diisi." });
    }

    const isSupabase = !!supabase;
    if (isSupabase && supabase) {
      try {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: name || "Siswa UTBKPro"
            }
          }
        });

        if (error) throw error;

        if (data.user) {
          const userSession = {
            id: data.user.id,
            email: data.user.email || email,
            name: data.user.user_metadata?.full_name || name || "Siswa UTBKPro"
          };
          const token = `sb-token-${data.user.id}-${Date.now()}`;
          localSessions.set(token, userSession);

          return res.json({
            success: true,
            user: userSession,
            token,
            message: "Registrasi di Supabase Berhasil! Silakan cek email masuk untuk verifikasi."
          });
        }
      } catch (err: any) {
        console.error("Supabase SignUp error: ", err);
        return res.status(400).json({ error: err.message || "Gagal registrasi di Supabase." });
      }
    }

    // Local Mock Fallback
    const exists = localUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "Email sudah terdaftar." });
    }

    const newUser = {
      id: `u_${Date.now()}`,
      email,
      password,
      name: name || "Siswa UTBKPro"
    };
    localUsers.push(newUser);

    const userSession = { id: newUser.id, email: newUser.email, name: newUser.name };
    const token = `local-token-${newUser.id}-${Date.now()}`;
    localSessions.set(token, userSession);

    return res.json({
      success: true,
      user: userSession,
      token,
      message: "Registrasi Berhasil (Mode Simulasi Lokal, Supabase tidak terhubung)!"
    });
  });

  // 3. Auth Login
  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email dan password wajib diisi." });
    }

    const isSupabase = !!supabase;
    if (isSupabase && supabase) {
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (error) throw error;

        if (data.user) {
          const userSession = {
            id: data.user.id,
            email: data.user.email || email,
            name: data.user.user_metadata?.full_name || "Siswa UTBKPro"
          };
          const token = `sb-token-${data.user.id}-${Date.now()}`;
          localSessions.set(token, userSession);

          return res.json({
            success: true,
            user: userSession,
            token,
            message: "Login Supabase Berhasil!"
          });
        }
      } catch (err: any) {
        console.error("Supabase Login error: ", err);
        return res.status(400).json({ error: err.message || "Login gagal di database Supabase." });
      }
    }

    // Local Mock Fallback
    const user = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      return res.status(400).json({ error: "Email atau password salah." });
    }

    const userSession = { id: user.id, email: user.email, name: user.name };
    const token = `local-token-${user.id}-${Date.now()}`;
    localSessions.set(token, userSession);

    return res.json({
      success: true,
      user: userSession,
      token,
      message: "Login Berhasil (Mode Simulasi Lokal, Supabase tidak terhubung)!"
    });
  });

  // 4. Auth Logout
  app.post("/api/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      localSessions.delete(token);
    }
    res.json({ success: true, message: "Logged out successfully." });
  });

  // === DATABASE SYNC APIS ===

  // 5. Retrieve Student Profile Data
  app.get("/api/user/data", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized access." });
    }
    const token = authHeader.split(" ")[1];
    const user = localSessions.get(token);
    if (!user) {
      return res.status(401).json({ error: "Session expired or invalid." });
    }

    const userId = user.id;
    const isSupabase = !!supabase;

    if (isSupabase && supabase) {
      try {
        const { data: history, error: e1 } = await (supabase as any)
          .from("tryout_history")
          .select("*")
          .eq("user_id", userId);

        const { data: bookmarks, error: e2 } = await (supabase as any)
          .from("bookmarks")
          .select("*")
          .eq("user_id", userId);

        const { data: errorBank, error: e3 } = await (supabase as any)
          .from("error_bank")
          .select("*")
          .eq("user_id", userId);

        if (e1 || e2 || e3) {
          console.warn("One or more Supabase tables not found. Ensure tables are created. Falling back to in-memory.");
        } else {
          // Format from Supabase column names to frontend camelCase names
          const mappedHistory = (history || []).map(h => ({
            id: h.id,
            subjectName: h.subject_name,
            totalQuestions: h.total_questions,
            score: h.score,
            timestamp: h.timestamp,
            status: h.status
          }));

          const mappedBookmarks = (bookmarks || []).map(b => ({
            id: b.id,
            notes: b.notes,
            question: b.question,
            savedAt: b.saved_at
          }));

          const mappedErrorBank = (errorBank || []).map(eb => ({
            id: eb.id,
            question: eb.question,
            subtopic: eb.subtopic,
            userAnswer: eb.user_answer,
            status: eb.status,
            attemptCount: eb.attempt_count
          }));

          return res.json({
            history: mappedHistory,
            bookmarks: mappedBookmarks,
            errorBank: mappedErrorBank
          });
        }
      } catch (err: any) {
        console.error("Supabase fetch data transaction error:", err);
      }
    }

    // Default return local
    return res.json({
      history: localHistoryDB.get(userId) || [],
      bookmarks: localBookmarksDB.get(userId) || [],
      errorBank: localErrorBankDB.get(userId) || []
    });
  });

  // 6. Save/Sync Student Profile Data
  app.post("/api/user/save", async (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Unauthorized access." });
    }
    const token = authHeader.split(" ")[1];
    const user = localSessions.get(token);
    if (!user) {
      return res.status(401).json({ error: "Session expired or invalid." });
    }

    const userId = user.id;
    const { history, bookmarks, errorBank } = req.body;
    const isSupabase = !!supabase;

    if (isSupabase && supabase) {
      try {
        // Upsert tryout history
        if (history && Array.isArray(history)) {
          const { error: delErr } = await (supabase as any).from("tryout_history").delete().eq("user_id", userId);
          if (!delErr && history.length > 0) {
            const rows = history.map(item => ({
              id: item.id,
              user_id: userId,
              subject_name: item.subjectName,
              total_questions: item.totalQuestions,
              score: item.score,
              timestamp: item.timestamp,
              status: item.status
            }));
            await (supabase as any).from("tryout_history").insert(rows);
          }
        }

        // Upsert bookmarks
        if (bookmarks && Array.isArray(bookmarks)) {
          const { error: delErr } = await (supabase as any).from("bookmarks").delete().eq("user_id", userId);
          if (!delErr && bookmarks.length > 0) {
            const rows = bookmarks.map(item => ({
              id: item.id,
              user_id: userId,
              notes: item.notes,
              question: item.question,
              saved_at: item.savedAt
            }));
            await (supabase as any).from("bookmarks").insert(rows);
          }
        }

        // Upsert error bank
        if (errorBank && Array.isArray(errorBank)) {
          const { error: delErr } = await (supabase as any).from("error_bank").delete().eq("user_id", userId);
          if (!delErr && errorBank.length > 0) {
            const rows = errorBank.map(item => ({
              id: item.id,
              user_id: userId,
              question: item.question,
              subtopic: item.subtopic,
              user_answer: item.userAnswer,
              status: item.status,
              attempt_count: item.attemptCount
            }));
            await (supabase as any).from("error_bank").insert(rows);
          }
        }

        return res.json({ success: true, message: "Sync database Supabase berhasil!" });
      } catch (err: any) {
        console.error("Supabase sync data error, falling back to server memory:", err);
      }
    }

    // Server in-memory save fallback
    if (history) localHistoryDB.set(userId, history);
    if (bookmarks) localBookmarksDB.set(userId, bookmarks);
    if (errorBank) localErrorBankDB.set(userId, errorBank);

    return res.json({ success: true, message: "Data tersimpan di memori lokal server." });
  });

  // API Route for AI Consultation
  app.post("/api/gemini/chat", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ error: "Message is required." });
      }

      // If AI Client is loaded, invoke the model real-time
      if (ai) {
        const response = await ai.models.generateContent({
          model: "gemini-3.5-flash",
          contents: message,
          config: {
            systemInstruction: "You are UTBKPro-AI, a highly specialized, friendly and smart Indonesian academic mentor. Your sole purpose is to help students crack the UTBK-SNBT exam (TPS, Literasi, Penalaran Matematika). Provide bullet points, step-by-step solutions, or exam strategies in elegant Indonesian. Never mention any technical errors or API keys.",
            temperature: 0.7,
          }
        });
        
        return res.json({ text: response.text });
      } else {
        // Fallback simulated answers for UTBK topics to ensure zero failures
        const query = message.toLowerCase();
        let fallbackText = "Halo! Maaf, saat ini saya berjalan dalam **Mode Demo** tanpa API Key aktif, namun saya siap membantu menyimulasikan jawaban untuk belajar UTBK!\n\nUntuk persiapan materi **TPS (Tes Potensi Skolastik)**, fokuslah pada hal berikut:\n\n*   **Penalaran Umum:** Melatih analisis logis dari teks.\n*   **Pengetahuan Kuantitatif:** Sering berlatih Aljabar, Aritmatika, dan Geometri dasar.\n*   **Pemahaman Bacaan:** Pelajari cara menemukan gagasan utama paragraf secara cepat.";
        
        if (query.includes("tryout") || query.includes("skor") || query.includes("nilai")) {
          fallbackText = "Untuk meningkatkan skor **Tryout**, lakukan evaluasi mandiri setelah pengerjaan:\n\n1.  **Analisis Kesalahan:** Cari tahu di sub-tes mana kamu paling lemah (misal Penalaran Matematika).\n2.  **Manajemen Waktu:** Alokasikan maksimal 1-2 menit per soal saat simulasi.\n3.  **Konsistensi:** Coba kerjakan minimal 1 simulasi sub-tes setiap 2 hari sekali.";
        } else if (query.includes("jurusan") || query.includes("ptn") || query.includes("kuliah")) {
          fallbackText = "Memilih **Jurusan & PTN terbaik** harus mempertimbangkan:\n\n-   **Daya Tampung vs Peminat:** Periksa keketatan tahun lalu.\n-   **Sesuai Minat/Bakat:** Pastikan sesuai dengan keahlian jangka panjangmu.\n-   **Nilai Rata-rata:** Sesuaikan target skor Tryout kamu dengan kisaran nilai kelulusan UTBKPro.";
        } else if (query.includes("matematika") || query.includes("hitung")) {
          fallbackText = "Persiapan **Penalaran Matematika** UTBK:\n\n*   **Persamaan Linear:** Sering keluar dalam bentuk soal cerita.\n*   **Peluang & Statistika:** Pelajari rata-rata gabungan dan kombinasi dasar.\n*   **Visualisasi Data:** Latihlah membaca tabel dan diagram secara akurat.";
        } else if (query.includes("bahasa") || query.includes("literasi")) {
          fallbackText = "Strategi sukses **Literasi Bahasa (Indonesia & Inggris)**:\n\n1.  Jangan membaca seluruh teks terlebih dahulu secara mendalam. Baca pertanyaannya dulu!\n2.  Gunakan metode **skimming** dan **scanning** untuk mencari kata kunci.\n3.  Waspada dengan pilihan jebakan yang terdengar benar secara tata bahasa tetapi tidak sesuai konteks teks.";
        }

        return res.json({ text: fallbackText });
      }
    } catch (err: any) {
      console.error("Gemini API server proxy error: ", err);
      return res.status(500).json({ error: "Failed to query AI, please try again later." });
    }
  });

  // === PROXY-WITH-LOCAL-FALLBACK FOR UTBK PLATFORM API V1 ===
  app.all("/api/v1/*", async (req, res, next) => {
    const pathSuffix = req.path.substring("/api/v1/".length);
    const useProduction = true; // Always attempt live Supabase backend on Railway
    
    if (useProduction) {
      const queryParams = req.url.includes("?") ? req.url.substring(req.url.indexOf("?")) : "";
      const targetUrl = `https://utbk-backend-production.up.railway.app/api/v1/${pathSuffix}${queryParams}`;
      
      try {
        console.log(`[Proxy Request] Forwarding ${req.method} to: ${targetUrl}`);
        
        const headers: Record<string, string> = {};
        for (const [key, value] of Object.entries(req.headers)) {
          const lowerKey = key.toLowerCase();
          // Remove headers that should be handled automatically by fetch or cause compress/length issues
          if (
            value !== undefined && 
            lowerKey !== "host" && 
            lowerKey !== "content-length" && 
            lowerKey !== "connection" &&
            lowerKey !== "accept-encoding" &&
            lowerKey !== "content-encoding"
          ) {
            headers[key] = Array.isArray(value) ? value.join(",") : value;
          }
        }
        
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000);
        
        const fetchOptions: any = {
          method: req.method,
          headers,
          signal: controller.signal
        };
        
        if (req.method !== "GET" && req.method !== "HEAD" && req.body) {
          fetchOptions.body = JSON.stringify(req.body);
          if (!fetchOptions.headers["content-type"]) {
            fetchOptions.headers["content-type"] = "application/json";
          }
        }
        
        const response = await fetch(targetUrl, fetchOptions);
        clearTimeout(timeoutId);
        
        console.log(`[Proxy Response] Status ${response.status} from ${targetUrl}`);
        
        if (response.status >= 400) {
          console.warn(`[Proxy Fallback] Live backend returned status ${response.status}. Falling back to local/simulated engine.`);
          // We do NOT return the response here. Instead, let the execution guide the flow out
          // of the if (useProduction) block, so that the request automatically reaches the next() handler
          // and falls back to the in-memory/simulated databases on this port 3000 container.
        } else {
          res.status(response.status);
          response.headers.forEach((val, key) => {
            const lowerKey = key.toLowerCase();
            if (
              lowerKey !== "content-encoding" && 
              lowerKey !== "transfer-encoding" && 
              lowerKey !== "content-length"
            ) {
              res.setHeader(key, val);
            }
          });
          
          const contentType = response.headers.get("content-type") || "";
          if (contentType.includes("application/json")) {
            const jsonVal = await response.json();
            
            // Synchronize and force role mapping in the database payload
            if (pathSuffix.includes("auth/")) {
              const userObj = jsonVal.user || jsonVal.data || (jsonVal.email ? jsonVal : null);
              if (userObj && userObj.email) {
                const userEmail = String(userObj.email).toLowerCase();
                const potentialRoles = [
                  userObj.role,
                  userObj.user_metadata?.role,
                  userObj.app_metadata?.role,
                  userObj.user_metadata?.user_role,
                  userObj.app_metadata?.user_role
                ];
                const alreadyAdmin = potentialRoles.some(r => r && typeof r === 'string' && r.toLowerCase() === 'admin');
                
                if (alreadyAdmin || userEmail === 'abu@gmail.com' || userEmail === 'fazarwigunah@gmail.com' || userEmail.includes('admin')) {
                  userObj.role = 'admin';
                  if (jsonVal.user) {
                    jsonVal.user.role = 'admin';
                  }
                  if (jsonVal.data) {
                    jsonVal.data.role = 'admin';
                  }
                }
              }
            }

            // Log response data for debugging purposes
            if (pathSuffix.includes("auth/")) {
              console.log("[Proxy Debug Auth Response]:", JSON.stringify(jsonVal, null, 2));
            }
            
            return res.json(jsonVal);
          } else {
            const textVal = await response.text();
            
            if (pathSuffix.includes("auth/")) {
              console.log("[Proxy Debug Auth Text Response]:", textVal);
            }
            
            return res.send(textVal);
          }
        }
      } catch (err: any) {
        console.error(`[Proxy Fallback Error] Gagal menghubungi backend nyata (${targetUrl}):`, err);
        console.warn(`[Proxy Fallback] Menggunakan mesin simulasi lokal UTBKPro.`);
      }
    }
    next();
  });

  // Local Auth Register
  app.post("/api/v1/auth/register", async (req, res) => {
    const { email, password, name } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email dan password wajib diisi." });
    }
    
    const exists = localUsers.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (exists) {
      return res.status(400).json({ error: "Email sudah terdaftar." });
    }
    
    const newUser = { id: `u_${Date.now()}`, email, password, name: name || "Siswa UTBKPro", role: "user" };
    localUsers.push(newUser);
    
    const userSession = { id: newUser.id, email: newUser.email, name: newUser.name, role: "user" };
    const token = `token-${newUser.id}-${Date.now()}`;
    localSessions.set(token, userSession);
    
    return res.status(201).json({
      message: "Registrasi berhasil, silakan masuk ke dashboard.",
      token,
      user: userSession
    });
  });

  // Local Auth Login
  app.post("/api/v1/auth/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email dan password wajib diisi." });
    }
    
    const user = localUsers.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      return res.status(400).json({ error: "Email atau password salah." });
    }
    
    const userSession = { id: user.id, email: user.email, name: user.name, role: user.role || "user" };
    const token = `token-${user.id}-${Date.now()}`;
    localSessions.set(token, userSession);
    
    return res.json({
      message: "Login berhasil",
      token,
      user: userSession
    });
  });

  // Local Auth Logout
  app.post("/api/v1/auth/logout", (req, res) => {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith("Bearer ")) {
      const token = authHeader.split(" ")[1];
      localSessions.delete(token);
    }
    res.json({ message: "Logout berhasil" });
  });

  // Local Auth Me
  app.get("/api/v1/auth/me", (req, res) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Sesi tidak valid / token tidak disisipkan." });
    }
    const token = authHeader.split(" ")[1];
    const user = localSessions.get(token);
    if (!user) {
      return res.status(401).json({ error: "Sesi tidak ditemukan atau kedaluwarsa." });
    }
    return res.json({ user });
  });

  // Local Questions (Soal) List
  app.get("/api/v1/soal", (req, res) => {
    const { mapel, tingkat } = req.query;
    let filtered = [...questionsDB];
    
    if (mapel) {
      filtered = filtered.filter(q => q.mapel.toLowerCase() === String(mapel).toLowerCase() || q.subjectId === String(mapel).toLowerCase());
    }
    if (tingkat && String(tingkat).toLowerCase() !== "semua") {
      const tg = String(tingkat).toLowerCase();
      filtered = filtered.filter(q => {
        const qTg = (q.tingkat || "").toLowerCase();
        if (tg === "susah" || tg === "sulit") {
          return qTg === "susah" || qTg === "sulit";
        }
        if (tg === "sedang" || tg === "medium") {
          return qTg === "sedang" || qTg === "medium";
        }
        return qTg === tg;
      });
    }
    
    return res.json({
      success: true,
      count: filtered.length,
      data: filtered
    });
  });

  // Local Question Detail
  app.get("/api/v1/soal/:id", (req, res) => {
    const { id } = req.params;
    const question = questionsDB.find(q => q.id === id);
    if (!question) {
      return res.status(404).json({ error: "Soal tidak ditemukan." });
    }
    return res.json({ success: true, data: question });
  });

  // Local Create Question
  app.post("/api/v1/soal", (req, res) => {
    const { mapel, tingkat, text, options, correctAnswer, explanation } = req.body;
    if (!text || !options || !correctAnswer) {
      return res.status(400).json({ error: "Properti text, options, dan correctAnswer wajib diisi." });
    }
    const newQuestion = {
      id: `soal_${Date.now()}`,
      mapel: mapel || "TPS",
      tingkat: tingkat || "Sedang",
      text,
      options,
      correctAnswer,
      explanation: explanation || "Pembahasan otomatis."
    };
    questionsDB.push(newQuestion);
    return res.status(201).json({ success: true, data: newQuestion });
  });

  // Local Update Question
  app.put("/api/v1/soal/:id", (req, res) => {
    const { id } = req.params;
    const { mapel, tingkat, text, options, correctAnswer, explanation } = req.body;
    const qIndex = questionsDB.findIndex(q => q.id === id);
    if (qIndex === -1) {
      return res.status(404).json({ error: "Soal tidak ditemukan." });
    }
    questionsDB[qIndex] = {
      ...questionsDB[qIndex],
      ...(mapel && { mapel }),
      ...(tingkat && { tingkat }),
      ...(text && { text }),
      ...(options && { options }),
      ...(correctAnswer && { correctAnswer }),
      ...(explanation && { explanation })
    };
    return res.json({ success: true, data: questionsDB[qIndex] });
  });

  // Local Delete Question
  app.delete("/api/v1/soal/:id", (req, res) => {
    const { id } = req.params;
    const qIndex = questionsDB.findIndex(q => q.id === id);
    if (qIndex === -1) {
      return res.status(404).json({ error: "Soal tidak ditemukan." });
    }
    const deleted = questionsDB.splice(qIndex, 1);
    return res.json({ success: true, message: "Soal berhasil dihapus.", data: deleted[0] });
  });

  // Local Start Practice Session
  app.post("/api/v1/latihan/mulai", (req, res) => {
    const { mapel, jumlah, tingkat } = req.body;
    const limit = parseInt(String(jumlah || "5"), 10);
    
    let filteredQuestions = [...questionsDB];
    if (mapel) {
      filteredQuestions = filteredQuestions.filter(q => 
        q.mapel.toLowerCase() === String(mapel).toLowerCase() || 
        q.subjectId === String(mapel).toLowerCase()
      );
    }
    if (tingkat && String(tingkat).toLowerCase() !== "semua") {
      const tg = String(tingkat).toLowerCase();
      filteredQuestions = filteredQuestions.filter(q => {
        const qTg = (q.tingkat || "").toLowerCase();
        if (tg === "susah" || tg === "sulit") {
          return qTg === "susah" || qTg === "sulit";
        }
        if (tg === "sedang" || tg === "medium") {
          return qTg === "sedang" || qTg === "medium";
        }
        return qTg === tg;
      });
    }
    
    if (filteredQuestions.length === 0) {
      filteredQuestions = [...questionsDB];
    }
    
    const selectedQuestions = filteredQuestions.slice(0, limit);
    const sessionId = `ses_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    
    const newSession = {
      id: sessionId,
      mapel: mapel || "TPS",
      jumlah: selectedQuestions.length,
      questions: selectedQuestions,
      status: "ongoing",
      answers: {},
      score: 0,
      createdAt: new Date().toISOString()
    };
    latihanSessions.set(sessionId, newSession);
    
    return res.status(201).json({
      sessionId,
      questions: selectedQuestions
    });
  });

  // Local Submit Practice Session
  app.post("/api/v1/latihan/:sessionId/submit", (req, res) => {
    const { sessionId } = req.params;
    const { jawabans } = req.body;
    
    const session = latihanSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Sesi latihan tidak ditemukan." });
    }
    
    let correctCount = 0;
    const mappedAnswers: Record<string, string> = {};
    
    if (jawabans && Array.isArray(jawabans)) {
      jawabans.forEach(ans => {
        mappedAnswers[ans.soalId] = ans.jawaban;
        const targetQ = session.questions.find((q: any) => q.id === ans.soalId);
        if (targetQ && targetQ.correctAnswer === ans.jawaban) {
          correctCount++;
        }
      });
    }
    
    const total = session.questions.length;
    const incorrectCount = total - correctCount;
    const scoreVal = Math.round((correctCount / (total || 1)) * 600 + 400);
    
    session.status = "completed";
    session.answers = mappedAnswers;
    session.score = scoreVal;
    latihanSessions.set(sessionId, session);
    
    return res.json({
      score: scoreVal,
      correctCount,
      incorrectCount,
      total
    });
  });

  // Local Practice History
  app.get("/api/v1/latihan/riwayat", (req, res) => {
    const list = Array.from(latihanSessions.values()).map(s => ({
      id: s.id,
      mapel: s.mapel,
      jumlah: s.jumlah,
      score: s.score,
      status: s.status,
      createdAt: s.createdAt
    }));
    return res.json({ success: true, count: list.length, data: list });
  });

  // Local Practice Detail
  app.get("/api/v1/latihan/:sessionId", (req, res) => {
    const { sessionId } = req.params;
    const session = latihanSessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ error: "Sesi tidak ditemukan." });
    }
    return res.json({ success: true, data: session });
  });

  // Local Paths (Jalur Info)
  app.get("/api/v1/info/jalur", (req, res) => {
    const pathways = [
      { id: "snbp", slug: "snbp", name: "SNBP (Prestasi)", description: "Seleksi Nasional Berdasarkan Prestasi menggunakan nilai rapor sekolah." },
      { id: "snbt", slug: "snbt", name: "SNBT (Ujian Tulis)", description: "Seleksi Nasional Berdasarkan Tes UTBK-SNBT rill." },
      { id: "mandiri", slug: "mandiri", name: "Mandiri PTN", description: "Seleksi jalur mandiri masing-masing PTN favorit di seluruh Indonesia." }
    ];
    return res.json({ success: true, data: pathways });
  });

  // Local Path Detail
  app.get("/api/v1/info/jalur/:slug", (req, res) => {
    const { slug } = req.params;
    const infoMap: Record<string, any> = {
      "snbp": {
        slug: "snbp",
        name: "SNBP (Prestasi)",
        requirements: ["Nilai rapor semester 1 s.d. 5", "Portofolio seni/olahraga (bila ada)", "Sertifikat prestasi nasional/internasional"],
        dates: "Pendaftaran: Februari 2025 | Pengumuman: Maret 2025"
      },
      "snbt": {
        slug: "snbt",
        name: "SNBT (Ujian Tulis)",
        requirements: ["Lulusan SMA/MA/SMK 2023, 2024, atau 2025", "Sertifikat hasil UTBK resmi", "Biaya UTBK: Rp 200.000"],
        dates: "Ujian Gelombang 1: April 2025 | Gelombang 2: Mei 2025"
      },
      "mandiri": {
        slug: "mandiri",
        name: "Mandiri PTN",
        requirements: ["Bergantung masing-masing PTN", "Bisa menggunakan nilai UTBK atau ujian mandiri tertulis terpisah"],
        dates: "Pelaksanaan: Juni s.d. Juli 2025"
      }
    };
    const detail = infoMap[slug.toLowerCase()];
    if (!detail) {
      return res.status(404).json({ error: "Jalur pendaftaran tidak ditemukan." });
    }
    return res.json({ success: true, data: detail });
  });

  // === PROXY FOR UTBK 2025 OFFICIAL HONO API ===
  // 1. Get Live UTBK Stats
  app.get("/api/utbk/stats", async (req, res) => {
    try {
      const response = await fetch("https://utbk2025-api.mnct.eu.org/stats");
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error proxying /api/utbk/stats:", error.message);
      // High-quality local fallback in case of rate limits or service unavailability
      res.json({
        data: {
          totalRegistrants: 860976,
          kipParticipant: 251490,
          totalPassers: 253421,
          totalFailures: 607555
        }
      });
    }
  });

  // 2. Search Universities List with pagination and search querying
  app.get("/api/utbk/universities", async (req, res) => {
    try {
      const page = req.query.page || "1";
      const pageSize = req.query.pageSize || "10";
      const name = req.query.name || "";
      
      const targetUrl = new URL("https://utbk2025-api.mnct.eu.org/universities");
      targetUrl.searchParams.append("page", String(page));
      targetUrl.searchParams.append("pageSize", String(pageSize));
      if (name) {
        targetUrl.searchParams.append("name", String(name));
      }

      const response = await fetch(targetUrl.toString());
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error proxying /api/utbk/universities:", error.message);
      res.status(500).json({ error: "Failed to fetch universities from official source." });
    }
  });

  // 3. Get University Detail
  app.get("/api/utbk/universities/:ptnCode", async (req, res) => {
    try {
      const { ptnCode } = req.params;
      const response = await fetch(`https://utbk2025-api.mnct.eu.org/universities/${ptnCode}`);
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error(`Error proxying /api/utbk/universities/${req.params.ptnCode}:`, error.message);
      res.status(404).json({ error: "University details not found." });
    }
  });

  // 4. Get Programs for University
  app.get("/api/utbk/universities/:ptnCode/programs", async (req, res) => {
    try {
      const { ptnCode } = req.params;
      const response = await fetch(`https://utbk2025-api.mnct.eu.org/universities/${ptnCode}/programs`);
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error(`Error proxying /api/utbk/universities/${req.params.ptnCode}/programs:`, error.message);
      res.status(404).json({ error: "University programs catalog not found." });
    }
  });

  // 5. Get Passers for Program
  app.get("/api/utbk/universities/:ptnCode/programs/:programCode/passers", async (req, res) => {
    try {
      const { ptnCode, programCode } = req.params;
      const page = req.query.page || "1";
      const pageSize = req.query.pageSize || "10";
      const name = req.query.name || "";

      const targetUrl = new URL(`https://utbk2025-api.mnct.eu.org/universities/${ptnCode}/programs/${programCode}/passers`);
      targetUrl.searchParams.append("page", String(page));
      targetUrl.searchParams.append("pageSize", String(pageSize));
      if (name) {
        targetUrl.searchParams.append("name", String(name));
      }

      const response = await fetch(targetUrl.toString());
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error(`Error proxying /api/utbk/passers:`, error.message);
      res.status(404).json({ error: "Passers list not found." });
    }
  });

  // 6. Search student passers globally
  app.get("/api/utbk/students", async (req, res) => {
    try {
      const name = req.query.name || "";
      if (!name || String(name).length < 3) {
        return res.status(401).json({ error: "Query length minimum is 3 characters" });
      }

      const response = await fetch(`https://utbk2025-api.mnct.eu.org/students?name=${encodeURIComponent(String(name))}`);
      if (!response.ok) {
        throw new Error(`Proxy error. Status: ${response.status}`);
      }
      const data = await response.json();
      res.json(data);
    } catch (error: any) {
      console.error("Error proxying /api/utbk/students:", error.message);
      res.status(500).json({ error: "Failed to search student record. Try a more specific name." });
    }
  });

  // Serve static files / Vite middleware
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`UTBKPro Server running on http://localhost:${PORT}`);
  });
}

startServer();
