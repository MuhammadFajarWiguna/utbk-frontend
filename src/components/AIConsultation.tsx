import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Sparkles, 
  HelpCircle, 
  BookOpen, 
  Compass, 
  Lightbulb,
  GraduationCap
} from 'lucide-react';
import { motion } from 'motion/react';
import { Message } from '../types';

export default function AIConsultation() {
  const [messages, setMessages] = useState<Message[]>([
    { 
      sender: 'ai', 
      text: 'Halo! Saya **UTBKPro-AI**, asisten belajar akademik berstandar tinggi. Siap membantumu menelaah konsep rumit di sub-tes TPS, Penalaran Matematika, hingga merancang strategi jitu lolos ke Perguruan Tinggi Negeri (PTN) impianmu.\n\nKamu bisa bertanya materi pelajaran, minta rumus pengerjaan cepat, atau berkonsultasi seputar ketatnya persaingan jurusan kuliah siang ini!',
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Recommended prompt suggestion cards
  const promptSuggestions = [
    { text: 'Berikan tips taktis lolos Fakultas Kedokteran UI', icon: GraduationCap },
    { text: 'Jelaskan rumus Item Response Theory (IRT) UTBK', icon: Lightbulb },
    { text: 'Berikan contoh soal silogisme penalaran logis', icon: BookOpen },
    { text: 'Bagaimana membagi waktu pengerjaan Matematika?', icon: Compass }
  ];

  // Scroll messages safely on new updates
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || isLoading) return;

    const userMsg: Message = {
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputMessage('');
    setIsLoading(true);

    try {
      // Connect to full-stack Gemini API endpoint
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend })
      });

      if (!response.ok) {
        throw new Error('API server response failed');
      }

      const data = await response.json();
      
      const aiMsg: Message = {
        sender: 'ai',
        text: data.text || 'Gagal memproses penjelasan materi. Sila tanyakan pertanyaan lainnya.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };

      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('Error connecting to Gemini API server:', error);
      
      const errMsg: Message = {
        sender: 'ai',
        text: 'Maaf, terdapat kendala koneksi dengan server AI kami saat ini. Sila ulangi pesan kembali beberapa saat lagi.',
        timestamp: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (phrase: string) => {
    handleSend(phrase);
  };

  // Convert markdown-like headers and lists to styled HTML nodes safely
  const formatMarkdown = (text: string) => {
    return text.split('\n').map((line, idx) => {
      let trimmed = line.trim();
      
      // Headers
      if (trimmed.startsWith('###')) {
        return <h4 key={idx} className="text-xs font-bold text-cyan-400 uppercase tracking-wider mt-3 mb-1">{trimmed.replace('###', '')}</h4>;
      }
      if (trimmed.startsWith('##')) {
        return <h3 key={idx} className="text-sm font-bold text-white mt-4 mb-1 border-b border-sky-950 pb-1">{trimmed.replace('##', '')}</h3>;
      }
      if (trimmed.startsWith('#')) {
        return <h2 key={idx} className="text-base font-extrabold text-cyan-300 mt-5 mb-2">{trimmed.replace('#', '')}</h2>;
      }

      // Check bullet list items
      if (trimmed.startsWith('*') || trimmed.startsWith('-')) {
        const cleaned = trimmed.replace(/^[\s*-]+/, '');
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-300 leading-relaxed mt-1">
            {parseBoldText(cleaned)}
          </li>
        );
      }

      // Numeric list items
      const numMatch = trimmed.match(/^(\d+)\.\s+(.*)/);
      if (numMatch) {
         return (
           <div key={idx} className="ml-4 text-xs text-slate-300 leading-relaxed mt-1 flex gap-1.5 items-start">
             <span className="font-bold text-cyan-400">{numMatch[1]}.</span>
             <span>{parseBoldText(numMatch[2])}</span>
           </div>
         );
      }

      return <p key={idx} className="text-xs leading-relaxed text-slate-300 mt-2">{parseBoldText(line)}</p>;
    });
  };

  // Helper function to extract stars and replace with bold nodes
  const parseBoldText = (txt: string) => {
    const regex = /\*\*(.*?)\*\*/g;
    const parts = [];
    let lastIndex = 0;
    let match;

    while ((match = regex.exec(txt)) !== null) {
      if (match.index > lastIndex) {
        parts.push(txt.substring(lastIndex, match.index));
      }
      parts.push(<strong key={match.index} className="text-cyan-300 font-extrabold">{match[1]}</strong>);
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < txt.length) {
      parts.push(txt.substring(lastIndex));
    }

    return parts.length > 0 ? parts : txt;
  };

  return (
    <div className="space-y-6 text-left">
      
      {/* Top Banner section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-5 rounded-2xl border border-sky-900/30">
        <div>
          <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-300 animate-pulse" /> Konsultasi Akademik AI Tutor
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Asisten cerdas Gemini 2.5 Flash yang siap menjawab solusi pengerjaan soal, rujukan rumus, dan strategi PTN.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        
        {/* Left Suggestions Side columns */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-slate-900/40 border border-sky-900/20 p-4 rounded-xl space-y-3">
            <h4 className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5 text-cyan-500" /> Topik Konsultasi Cepat:
            </h4>
            
            <div className="flex flex-col gap-2.5">
              {promptSuggestions.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(item.text)}
                  className="p-3 text-left rounded-lg bg-slate-950/50 hover:bg-slate-950 transition-all border border-sky-950 hover:border-cyan-500/20 flex gap-2 items-start"
                  disabled={isLoading}
                >
                  <item.icon className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <span className="text-[11px] text-slate-300 font-medium leading-normal">{item.text}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Chat panel area */}
        <div className="lg:col-span-3 bg-slate-900/40 border border-sky-900/20 p-5 rounded-2xl flex flex-col justify-between h-[480px]">
          
          {/* Scrollable conversation lists */}
          <div 
            ref={scrollRef} 
            className="flex-1 overflow-y-auto space-y-4 pr-2 pb-4 scroll-smooth"
          >
            {messages.map((msg, i) => (
              <div 
                key={i} 
                className={`flex gap-3 max-w-[85%] ${
                  msg.sender === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'
                }`}
              >
                {/* Visual avatars */}
                <div className={`w-8 h-8 rounded-lg shrink-0 flex items-center justify-center text-xs font-bold border ${
                  msg.sender === 'user' 
                    ? 'bg-sky-505/10 text-cyan-400 border-sky-505/20' 
                    : 'bg-cyan-500/10 text-cyan-300 border-cyan-500/30'
                }`}>
                  {msg.sender === 'user' ? 'S' : <Sparkles className="w-4 h-4 text-cyan-300" />}
                </div>

                <div className="space-y-1">
                  <div className={`p-4 rounded-2xl text-left border ${
                    msg.sender === 'user' 
                      ? 'bg-cyan-500/10 border-cyan-500/30 text-cyan-200 rounded-tr-none' 
                      : 'bg-slate-950/60 border-sky-950/80 text-slate-200 rounded-tl-none'
                  }`}>
                    {/* Format rich markdown output */}
                    {msg.sender === 'user' ? (
                      <p className="text-xs leading-relaxed">{msg.text}</p>
                    ) : (
                      <div className="space-y-1">
                        {formatMarkdown(msg.text)}
                      </div>
                    )}
                  </div>
                  <span className="text-[9px] text-slate-500 uppercase tracking-wider block px-1.5 pt-0.5">
                    {msg.timestamp}
                  </span>
                </div>
              </div>
            ))}

            {/* Simulated writing response loading tag */}
            {isLoading && (
              <div className="flex gap-3 max-w-sm mr-auto items-center">
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-cyan-300 animate-spin" />
                </div>
                <div className="p-3 bg-slate-950/50 border border-sky-950 text-xs text-slate-500 rounded-2xl rounded-tl-none flex items-center gap-1.5 select-none font-bold">
                  <span>Asisten sedang mengetik penjelasan</span>
                  <span className="flex gap-0.5 mt-0.5">
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-0" />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-150" />
                    <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-bounce delay-300" />
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Typing form footer inputs */}
          <form 
            onSubmit={(e) => { e.preventDefault(); handleSend(inputMessage); }}
            className="flex gap-2 pt-3 border-t border-sky-950/50"
          >
            <input
              type="text"
              className="flex-1 bg-slate-950/80 border border-sky-950 hover:border-sky-900 focus:border-cyan-500 text-xs px-4 py-3 rounded-xl focus:outline-none focus:ring-1 focus:ring-cyan-500 text-white placeholder-slate-500 font-semibold"
              placeholder="Ketik pertanyaan konsep UTBK atau konsultasi disini..."
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              disabled={isLoading}
            />
            <button
              type="submit"
              className="bg-cyan-500 hover:bg-cyan-600 active:scale-95 transition-all text-slate-950 px-5 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-25 disabled:pointer-events-none"
              disabled={!inputMessage.trim() || isLoading}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
