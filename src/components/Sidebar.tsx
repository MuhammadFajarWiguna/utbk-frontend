import React from 'react';
import { 
  LayoutDashboard, 
  BookOpen, 
  ClipboardList, 
  TrendingUp, 
  Sparkles, 
  Compass, 
  Calendar, 
  ChevronLeft, 
  ChevronRight,
  GraduationCap,
  ArchiveX,
  Zap,
  StickyNote,
  Database,
  Globe
} from 'lucide-react';
import { motion } from 'motion/react';
import { UtbkProLogoIcon, UtbkProLogoFull } from './Logo';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isCollapsed: boolean;
  setIsCollapsed: (collapsed: boolean) => void;
  currentUser?: any;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  isCollapsed, 
  setIsCollapsed,
  currentUser
}: SidebarProps) {
  
  const isAdmin = currentUser?.role?.toLowerCase() === 'admin' || 
                  currentUser?.email?.toLowerCase().includes('admin') || 
                  currentUser?.email?.toLowerCase() === 'abu@gmail.com' ||
                  currentUser?.email?.toLowerCase() === 'fazarwigunah@gmail.com' ||
                  localStorage.getItem('utbkpro_auth_token')?.includes('admin') || 
                  currentUser?.id === 'u_admin';

  const navItems = [
    { id: 'landing', label: 'Landing Page', icon: Globe },
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'materi', label: 'Materi Belajar', icon: BookOpen },
    { id: 'tryout', label: 'Tryout CBT', icon: ClipboardList },
    { id: 'latihan', label: 'Latihan Sub-Topik', icon: Zap },
    { id: 'banksalah', label: 'Bank Salah', icon: ArchiveX },
    { id: 'notebook', label: 'Notebook & Catatan', icon: StickyNote },
    { id: 'analisis', label: 'Skor & Analisis', icon: TrendingUp },
    { id: 'konsultasi', label: 'Konsultasi AI', icon: Sparkles },
    { id: 'jurusan', label: 'Pilih Jurusan', icon: Compass },
    { id: 'info', label: 'Info Pendaftaran', icon: Calendar },
    ...(isAdmin ? [{ id: 'admin', label: 'Kelola Soal (Admin)', icon: Database }] : []),
  ];

  const getDisplayName = (user: any) => {
    if (!user) return "Guest Siswa";
    return user.name || user.user_metadata?.full_name || user.email?.split('@')[0] || "Siswa UTBKPro";
  };

  return (
    <motion.div 
      animate={{ width: isCollapsed ? '72px' : '260px' }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="h-screen bg-[#060913] text-slate-100 flex flex-col justify-between border-r border-sky-950/45 shrink-0 relative select-none"
    >
      {/* Top Header Logo Banner */}
      <div>
        <div className={`p-4 border-b border-sky-950/40 flex items-center overflow-hidden h-16 ${isCollapsed ? 'justify-center' : 'px-5'}`}>
          {isCollapsed ? (
            <UtbkProLogoIcon size={32} />
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.2 }}
            >
              <UtbkProLogoFull size={30} layout="horizontal" theme="dark" />
            </motion.div>
          )}
        </div>

        {/* Navigation lists group */}
        <div className="p-3 space-y-1 mt-4">
          {!isCollapsed && (
            <div className="px-3 mb-2 text-[10px] text-slate-500 font-bold tracking-widest uppercase">
              Menu Utama
            </div>
          )}
          
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center p-2.5 rounded-xl transition-all duration-200 text-left group gap-3 relative cursor-pointer ${
                  isActive 
                    ? 'bg-cyan-500/10 text-cyan-400 font-bold border border-cyan-500/25' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-900/40 border border-transparent'
                }`}
                title={isCollapsed ? item.label : undefined}
              >
                <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-cyan-400' : 'text-slate-400 group-hover:text-slate-200'}`} />
                
                {!isCollapsed && (
                  <motion.span 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-xs font-semibold truncate"
                  >
                    {item.label}
                  </motion.span>
                )}
                
                {isActive && (
                  <motion.div 
                    layoutId="activeBar" 
                    className="absolute left-0 top-1/4 bottom-1/4 w-0.75 bg-cyan-400 rounded-r-md"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom control panel */}
      <div className="p-3 border-t border-sky-950/40 space-y-2">
        
        {/* Collapse toggle button */}
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)} 
          className="w-full flex items-center p-2 text-slate-400 hover:text-white hover:bg-slate-900/30 rounded-xl justify-start gap-3 transition-colors cursor-pointer"
        >
          {isCollapsed ? (
            <ChevronRight className="w-5 h-5 mx-auto text-slate-400" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5 text-slate-400" />
              <span className="text-xs font-semibold">Tutup Menu</span>
            </>
          )}
        </button>

        {/* User identification block */}
        <div className="flex items-center p-2 border-t border-sky-950/20 pt-3 gap-3">
          <div className="w-9 h-9 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 font-bold text-xs shrink-0 select-none uppercase">
            {currentUser ? getDisplayName(currentUser).substring(0, 2) : "S"}
          </div>
          {!isCollapsed && (
            <div className="flex flex-col text-left select-none overflow-hidden">
              <span className="text-xs font-bold text-white truncate leading-none">
                {currentUser ? getDisplayName(currentUser) : "Siswa UTBKPro"}
              </span>
              <span className="text-[10px] text-slate-500 truncate mt-1">
                {currentUser ? currentUser.email : "siswa@utbkpro.id"}
              </span>
            </div>
          )}
        </div>

      </div>
    </motion.div>
  );
}
