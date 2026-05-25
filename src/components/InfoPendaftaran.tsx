import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Calendar, 
  Clock, 
  UserCheck, 
  CheckCircle, 
  AlertTriangle,
  ExternalLink,
  BookOpen,
  Compass
} from 'lucide-react';

export default function InfoPendaftaran() {
  const [livePaths, setLivePaths] = useState<any[]>([]);
  
  useEffect(() => {
    fetch('/api/v1/info/jalur')
      .then(res => res.json())
      .then(data => {
        if (data && data.success && Array.isArray(data.data)) {
          setLivePaths(data.data);
        }
      })
      .catch(err => console.warn('Gagal membaca jalur live dari backend', err));
  }, []);
  
  // Registration actual schedules list
  const timelineSteps = [
    {
      id: 1,
      title: 'Pembuatan Akun SNPMB',
      date: 'Januari - Februari 2026',
      desc: 'Wajib bagi semua calon peserta UTBK-SNBT. Pastikan email aktif & NISN sesuai Dapodik.'
    },
    {
      id: 2,
      title: 'Pendaftaran UTBK-SNBT',
      date: 'Maret - April 2026',
      desc: 'Memilih program studi PTN dambaan, mengunggah portofolio (khusus Seni/Olahraga), & memilih lokasi Pusat UTBK.'
    },
    {
      id: 3,
      title: 'Pelaksanaan Ujian',
      date: 'Mei 2026 (Gelombang I & II)',
      desc: 'Ujian dilaksanakan menggunakan komputer (CBT) di Pusat UTBK yang telah kamu pilih.'
    },
    {
      id: 4,
      title: 'Pengumuman Kelulusan',
      date: 'Juni 2026',
      desc: 'Pengumuman resmi kelulusan serta unduh sertifikat skor nilai UTBK resmi.'
    }
  ];

  // Requirements checklist
  const requirements = [
    'Memiliki Akun SNPMB Siswa yang sudah permanen.',
    'Siswa SMA/MA/SMK Kelas 12 tahun berjalan (2026) atau Lulusan Paket C tahun berjalan dengan umur maksimal 22 tahun.',
    'Lulusan SMA/MA/SMK/Sederajat dua tahun sebelumnya (2024 & 2025) atau lulusan Paket C dua tahun sebelumnya dengan umur maksimal 22 tahun.',
    'Membayar biaya pendaftaran UTBK sebesar Rp200.000 (kecuali penerima subsidi KIP-Kuliah bebas biaya).',
    'Menyiapkan portfolio rill bagi peminat prodi Seni dan Olahraga.'
  ];

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Header info */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Calendar className="w-5 h-5 text-cyan-400" /> Informasi Alur Pendaftaran & Jadwal Utama
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Panduan lengkap mengenai tata cara pendaftaran, syarat berkas akun, dan kalender kegiatan UTBK-SNBT rill.
          </p>
        </div>
      </div>

      {/* Live Pathways Badges from /api/v1/info/jalur */}
      {livePaths.length > 0 && (
        <div className="p-4 bg-[#0a101f] border border-sky-950/60 rounded-2xl">
          <span className="text-[10px] text-cyan-400 font-extrabold uppercase tracking-widest block mb-2.5 flex items-center gap-1.5 font-sans">
            <Compass className="w-4.5 h-4.5 text-cyan-400" /> Jalur Pendaftaran Aktif Sistem Seleksi Nasional PTN:
          </span>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {livePaths.map((pathItem: any) => (
              <div key={pathItem.id || pathItem.slug} className="p-3 bg-slate-950/40 rounded-xl border border-sky-950 hover:border-cyan-500/20 transition-all select-none">
                <span className="text-xs font-black text-white block select-text">{pathItem.name || pathItem.nama}</span>
                <span className="text-[10px] text-slate-400 leading-normal block mt-1 select-text">{pathItem.description || pathItem.deskripsi}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* Left column: Timeline Stepper */}
        <div className="lg:col-span-2 bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 select-none border-b border-sky-950 pb-2">
            <Clock className="w-4 h-4 text-cyan-400" strokeWidth={2.5} /> Kronologi Jadwal Resmi SNPMB
          </h3>
          
          <div className="relative border-l border-sky-950 ml-3 pl-6 space-y-4 pt-2">
            {timelineSteps.map((step) => (
              <div key={step.id} className="relative">
                {/* Circular indicator ball */}
                <span className="absolute -left-[31px] top-0 w-4 h-4 rounded-full bg-slate-950 border-2 border-cyan-400 flex items-center justify-center text-[9px] font-bold text-cyan-400 shadow shadow-cyan-500/10" />
                
                <div className="space-y-1">
                  <span className="text-[10px] text-cyan-300 font-extrabold tracking-wider bg-cyan-950/40 border border-cyan-500/10 px-2 py-0.5 rounded">
                    {step.date}
                  </span>
                  <h4 className="text-xs font-black text-white pt-1">{step.title}</h4>
                  <p className="text-xs text-slate-400 leading-relaxed pt-0.5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column: Requirements box */}
        <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 select-none border-b border-sky-950 pb-2">
            <FileText className="w-4 h-4 text-cyan-400" /> Syarat & Dokumen Calon Peserta
          </h3>

          <ul className="space-y-3">
            {requirements.map((req, index) => (
              <li key={index} className="flex gap-2.5 items-start text-xs text-slate-300 leading-relaxed">
                <CheckCircle className="w-4 h-4 text-cyan-500 shrink-0 mt-0.5" />
                <span>{req}</span>
              </li>
            ))}
          </ul>

          <div className="p-3 bg-cyan-950/20 border border-cyan-500/10 rounded-xl space-y-2">
            <span className="text-[10px] font-bold text-cyan-400 uppercase tracking-widest block">⚠️ Informasi Penting KIP-Kuliah:</span>
            <p className="text-[10px] text-slate-400 leading-relaxed select-none">
              Siswa pendaftar KIP-Kuliah wajib melunasi sinkronisasi akun portofolio di website KIP-K Kemendikbudristek terlebih dahulu sebelum memfinalisasi kartu pendaftaran UTBK-SNBT agar gratis biaya ujian.
            </p>
          </div>
        </div>

      </div>

      {/* Dress codes and center guidelines */}
      <div className="bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl space-y-4">
        <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 select-none">
          <UserCheck className="w-4 h-4 text-cyan-400" /> Panduan Hari Pengujian UTBK (Exam Day Guidelines)
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          
          <div className="p-4 bg-slate-950/50 rounded-xl border border-sky-955/60 space-y-1.5">
            <span className="text-xs font-extrabold text-cyan-400 block">✓ Dokumen Wajib Dibawa Ke Pusat Ujian:</span>
            <ul className="list-disc ml-4 space-y-1 text-slate-300">
              <li>Kartu Peserta UTBK-SNBT resmi 2026 (Wajib dicetak jelas).</li>
              <li>Surat Keterangan Lulus (SKL) / Surat Keterangan Siswa Aktif kelas 12 yang dibubuhi pasfoto berwarna terbaru dan dibasahi cap stempel sekolah.</li>
              <li>Sertifikasi identitas resmi: KTP / Kartu Pelajar / SIM.</li>
            </ul>
          </div>

          <div className="p-4 bg-slate-950/50 rounded-xl border border-sky-955/60 space-y-1.5">
            <span className="text-xs font-extrabold text-cyan-400 block">✓ Pakaian Peserta (Dress Code):</span>
            <ul className="list-disc ml-4 space-y-1 text-slate-300">
              <li>Mengenakan kemeja formal berkerah rapi (tidak diperbolehkan kaos oblong).</li>
              <li>Menggunakan celana panjang bahan kain tebal / rok sopan panjang.</li>
              <li>Mengenakan sepatu tertutup rapi (dilarang keras menggunakan sandal jenis apapun).</li>
              <li>Peserta berambut panjang wajib mengikatnya agar daun telinga terlihat jelas demi pencegahan kecurangan audio.</li>
            </ul>
          </div>

        </div>
      </div>

    </div>
  );
}
