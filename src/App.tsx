/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Calendar, MapPin, Clock, Music, Volume2, VolumeX, Heart, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';

const SLIDES = [
  { id: 'ganpati', type: 'ganpati' },
  { id: 'names', type: 'names' },
  { id: 'details', type: 'details' },
  { id: 'venue', type: 'venue' },
  { id: 'outro', type: 'outro' },
];

const Mandala = ({ className = "" }: { className?: string }) => (
  <svg 
    viewBox="0 0 100 100" 
    className={`w-full h-full opacity-10 pointer-events-none ${className}`}
    fill="currentColor"
  >
    <path d="M50 0C48.6 0 47.3 .5 46.3 1.5L41.3 6.5C40.3 7.5 40 9 40.5 10.3C41 11.6 42.1 12.5 43.5 12.8L49 13.5V19.5L43.5 18.8C42.1 18.5 40.8 17.6 40.3 16.3C39.8 15 40.1 13.5 41.1 12.5L34.1 5.5L25.6 14L21.4 9.8L28.5 2.7C29.5 1.7 31 .5 32.5 .5H50M50 0V6.5L56.5 0H50Z" />
    <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2 4" />
    <circle cx="50" cy="50" r="35" fill="none" stroke="currentColor" strokeWidth="0.2" />
    {[...Array(12)].map((_, i) => (
      <g key={i} transform={`rotate(${i * 30} 50 50)`}>
        <path d="M50 15 L52 25 L50 30 L48 25 Z" opacity="0.5" />
        <circle cx="50" cy="18" r="1.5" />
      </g>
    ))}
    {[...Array(24)].map((_, i) => (
      <rect key={i} x="49.5" y="5" width="1" height="3" transform={`rotate(${i * 15} 50 50)`} opacity="0.3" />
    ))}
  </svg>
);

const Petal = ({ delay, left }: { delay: number; left: number; key?: any }) => (
  <motion.div
    initial={{ y: -20, x: 0, rotate: 0, opacity: 0 }}
    animate={{ 
      y: ['0vh', '110vh'],
      x: [0, Math.random() * 50 - 25, 0],
      rotate: [0, 360],
      opacity: [1, 1, 0]
    }}
    transition={{ 
      duration: 10 + Math.random() * 5, 
      delay: delay,
      repeat: Infinity,
      ease: "linear"
    }}
    className="absolute top-0 z-0 pointer-events-none"
    style={{ left: `${left}%` }}
  >
    <div className="w-4 h-4 rounded-full bg-gold/20 blur-[1px]" />
  </motion.div>
);

export default function App() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [audioStatus, setAudioStatus] = useState<'idle' | 'loading' | 'playing' | 'error' | 'blocked'>('idle');
  const audioRef = useRef<HTMLAudioElement>(null);

  const weddingDate = useMemo(() => new Date('2026-04-30T12:30:00'), []);

  useEffect(() => {
    const calculateTimeLeft = () => {
      const now = new Date();
      const difference = weddingDate.getTime() - now.getTime();

      if (difference > 0) {
        setTimeLeft({
          days: Math.floor(difference / (1000 * 60 * 60 * 24)),
          hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
          minutes: Math.floor((difference / 1000 / 60) % 60),
          seconds: Math.floor((difference / 1000) % 60)
        });
      } else {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    calculateTimeLeft();
    const timer = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(timer);
  }, [weddingDate]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % SLIDES.length);
  }, []);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + SLIDES.length) % SLIDES.length);
  }, []);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = setTimeout(nextSlide, 7000);
    return () => clearTimeout(timer);
  }, [currentSlide, isPlaying, nextSlide]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handlePlay = () => setAudioStatus('playing');
    const handlePause = () => setAudioStatus('idle');
    const handleError = () => setAudioStatus('error');
    const handleWaiting = () => setAudioStatus('loading');

    audio.addEventListener('play', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('error', handleError);
    audio.addEventListener('waiting', handleWaiting);

    return () => {
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('error', handleError);
      audio.removeEventListener('waiting', handleWaiting);
    };
  }, []);

  useEffect(() => {
    if (audioRef.current && hasStarted) {
      audioRef.current.volume = 0.8;
      if (isPlaying && !isMuted) {
        // Use a simpler approach for wider compatibility
        const playPromise = audioRef.current.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => setAudioStatus('playing'))
            .catch(e => {
              if (e.name !== 'AbortError') {
                console.error("Audio playback error:", e);
                setAudioStatus('error');
              }
            });
        }
      } else {
        audioRef.current.pause();
      }
    }
  }, [isPlaying, isMuted, hasStarted]);

  const startInvitation = () => {
    setHasStarted(true);
    setIsPlaying(true);
    
    // Explicitly prime the audio context on user interaction
    if (audioRef.current) {
      setAudioStatus('loading');
      const audio = audioRef.current;
      audio.load(); // Force reset and load
      
      const attemptPlay = () => {
        audio.play()
          .then(() => setAudioStatus('playing'))
          .catch(e => {
            console.error("Manual playback failed:", e);
            setAudioStatus('blocked');
          });
      };
      
      // Attempt immediate play
      attemptPlay();
      
      // Fallback: slight delay for certain mobile browsers
      setTimeout(attemptPlay, 100);
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);

  const petals = useMemo(() => 
    [...Array(15)].map((_, i) => ({
      id: i,
      delay: Math.random() * 10,
      left: Math.random() * 100
    })), []);

  return (
    <div className="relative h-[100dvh] w-full bg-paper overflow-hidden cursor-default">
      {/* Audio Element - Simplified for maximum compatibility */}
      <audio 
        ref={audioRef}
        loop
        preload="auto"
        playsInline
        muted={isMuted}
        src="https://raw.githubusercontent.com/shubhamsigdar/Wedding-Invitation/main/public/audio/manwa-laage.mp3"
        className="hidden"
      />

      {!hasStarted ? (
        <div className="flex flex-col items-center justify-center min-h-[100dvh] bg-paper p-4 md:p-8 text-center relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-10">
            {/* Removed Mandala for simplicity */}
          </div>
          
          {/* Classic Envelope Landing */}
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative mb-12 z-10 cursor-pointer group"
            onClick={startInvitation}
          >
            {/* Envelope Body */}
            <div className="relative w-72 h-48 md:w-96 md:h-64 bg-[#fdfaf5] border border-gold/20 shadow-[0_20px_50px_rgba(197,160,89,0.15)] overflow-hidden">
              {/* Fold Lines */}
              <svg viewBox="0 0 100 66.6" className="absolute inset-0 w-full h-full fill-none stroke-gold/10 stroke-[0.3]">
                <path d="M0 0 L50 33.3 L100 0" />
                <path d="M0 66.6 L40 40" />
                <path d="M100 66.6 L60 40" />
              </svg>

              {/* Inset Border */}
              <div className="absolute inset-3 border border-gold/5" />

              {/* Elegant Gold Foil Seal - Matching Template Design */}
              <div className="absolute inset-0 flex items-center justify-center">
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  className="w-20 h-20 md:w-28 md:h-28 flex items-center justify-center relative shadow-[0_10px_30px_rgba(197,160,89,0.2)]"
                >
                  {/* Gold Foil Disk */}
                  <div className="absolute inset-0 bg-[#c5a059] rounded-full border-2 border-[#b08d48] shadow-inner" />
                  
                  {/* Decorative Inset Ring */}
                  <div className="absolute inset-2 border border-white/10 rounded-full" />
                  <div className="absolute inset-3 border border-white/5 rounded-full" />
                  
                  {/* S & G Monogram */}
                  <div className="relative z-10 text-center">
                    <span className="font-serif text-2xl md:text-3xl text-ink font-bold italic tracking-tighter drop-shadow-sm block">
                      S & G
                    </span>
                  </div>
                  
                  {/* Subtle Foil Shimmer Overlay */}
                  <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-transparent via-white/20 to-transparent pointer-events-none" />
                  
                  {/* Elegant Inset Border */}
                  <div className="absolute inset-0 rounded-full border-[1px] border-black/5" />
                </motion.div>
              </div>
            </div>

            {/* Floating Sparkles around envelope */}
            <div className="absolute -top-6 -right-6 text-gold animate-pulse">
              <Sparkles className="w-8 h-8" />
            </div>
          </motion.div>
          
          <motion.div
             initial={{ opacity: 0 }}
             animate={{ opacity: 1 }}
             transition={{ delay: 0.5 }}
             className="z-10"
          >
            <span className="text-gold uppercase tracking-[0.4em] text-[10px] font-bold mb-4 block">Save The Date</span>
            <h1 className="font-serif text-4xl md:text-5xl mb-4 text-ink italic leading-tight">
              Siddhivinayak & Gayatri
            </h1>
            <p className="text-muted tracking-[0.2em] uppercase text-xs font-semibold">
              Engagement Invitation
            </p>
          </motion.div>
        </div>
      ) : (
        <div className="editorial-frame">
          {/* Decorative Corners */}
          <div className="absolute top-4 left-4 border-t border-l border-gold w-10 h-10 opacity-60 z-20" />
          <div className="absolute top-4 right-4 border-t border-r border-gold w-10 h-10 opacity-60 z-20" />
          <div className="absolute bottom-4 left-4 border-b border-l border-gold w-10 h-10 opacity-60 z-20" />
          <div className="absolute bottom-4 right-4 border-b border-r border-gold w-10 h-10 opacity-60 z-20" />

        {/* Watermark */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
          <span className="font-serif text-[20vw] text-gold/5 leading-none select-none italic">Sidhivinayak & Gayatri</span>
        </div>

        {/* Background Particles */}
        {petals.map(p => <Petal key={p.id} delay={p.delay} left={p.left} />)}

        {/* Main Experience Navigation Zones */}
        <div className="absolute inset-0 z-30 flex">
          <div className="w-1/3 h-full cursor-w-resize" onClick={prevSlide} />
          <div className="w-1/3 h-full cursor-pointer" onClick={togglePlay} />
          <div className="w-1/3 h-full cursor-e-resize" onClick={nextSlide} />
        </div>

        {/* Progress Bar Container */}
        <div className="absolute top-[20px] md:top-[60px] left-[20px] md:left-[60px] right-[20px] md:right-[60px] h-[1px] bg-gold-muted z-50 flex gap-0">
          {SLIDES.map((_, i) => (
            <div key={i} className="flex-1 h-full relative overflow-hidden">
              <motion.div 
                key={`${i}-${currentSlide === i}`}
                initial={{ width: 0 }}
                animate={{ width: i < currentSlide ? "100%" : (i === currentSlide && isPlaying ? "100%" : "0%") }}
                transition={{ 
                  duration: i === currentSlide ? 7 : 0.4, 
                  ease: i === currentSlide ? "linear" : "easeOut" 
                }}
                className="h-full bg-gold"
              />
            </div>
          ))}
        </div>

        {/* Content Container */}
        <div className="relative z-40 h-full w-full flex flex-col justify-between py-12 text-center overflow-hidden pointer-events-none">
          <header className="opacity-0">
            {/* Keeping spacing but hiding redundant text */}
          </header>

          <main className="flex-grow flex items-center justify-center min-h-0">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentSlide}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="w-full pointer-events-none"
              >
                {SLIDES[currentSlide].type === 'ganpati' && (
                  <div className="relative h-full w-full flex flex-col items-center justify-center p-4">
                    <motion.div
                       initial={{ opacity: 0, scale: 0.95 }}
                       animate={{ opacity: 1, scale: 1 }}
                       transition={{ duration: 1.5, ease: [0.16, 1, 0.3, 1] }}
                       className="relative w-full max-w-sm flex flex-col items-center"
                    >
                      <div className="relative w-56 h-64 md:w-80 md:h-[400px] overflow-hidden mb-6">
                        <img 
                          src="https://www.image2url.com/r2/default/images/1776439256973-ead6e2e8-9347-4c1f-b3c9-a63590f3181e.jpeg"
                          className="w-full h-full object-contain drop-shadow-[0_10px_30px_rgba(197,160,89,0.3)]"
                          referrerPolicy="no-referrer"
                          alt="Ganpati Bappa"
                        />
                      </div>
                      <motion.div 
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.8 }}
                        className="text-center space-y-4 px-4"
                      >
                        <p className="font-devanagari text-xl md:text-2xl text-gold leading-relaxed tracking-wide">
                          वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।
                        </p>
                        <p className="font-devanagari text-xl md:text-2xl text-gold leading-relaxed tracking-wide">
                          निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥
                        </p>
                      </motion.div>
                    </motion.div>
                  </div>
                )}

                {SLIDES[currentSlide].type === 'names' && (
                  <div className="relative h-full w-full flex flex-col items-center justify-center p-8">
                    <motion.div 
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="text-center space-y-12"
                    >
                      <div className="space-y-4">
                        <h2 className="font-serif italic text-3xl md:text-9xl text-ink leading-tight drop-shadow-sm px-2">Siddhivinayak</h2>
                        <p className="font-serif italic text-gold text-xs md:text-lg tracking-widest px-4">S/o Shri. Darshan Denge & Reshma Denge</p>
                      </div>
                      
                      <div className="font-serif italic text-2xl md:text-7xl text-gold">&</div>

                      <div className="space-y-4">
                        <h2 className="font-serif italic text-3xl md:text-9xl text-ink leading-tight drop-shadow-sm px-2">Gayatri</h2>
                        <p className="font-serif italic text-gold text-xs md:text-lg tracking-widest px-4">D/o Shri. Khandappa Harke & Alaknanda Harke</p>
                      </div>
                    </motion.div>
                  </div>
                )}


                {SLIDES[currentSlide].type === 'details' && (
                  <div className="max-w-5xl mx-auto w-full px-4">
                    <div className="space-y-12">
                      <div className="space-y-2">
                        <span className="text-gold uppercase tracking-[0.4em] text-[10px] font-bold">The Countdown</span>
                        <h2 className="font-serif text-3xl md:text-5xl italic text-ink">Thursday, 30th April 2026</h2>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 border-y border-gold-muted py-8 md:py-12 gap-4 md:gap-0">
                        <div className="md:border-r border-gold-muted space-y-1">
                          <p className="font-serif text-4xl md:text-7xl text-ink">{timeLeft.days}</p>
                          <span className="text-muted uppercase tracking-widest text-[8px] md:text-[9px] font-bold">Days</span>
                        </div>
                        <div className="border-gold-muted space-y-1 md:border-r">
                          <p className="font-serif text-4xl md:text-7xl text-ink">{timeLeft.hours}</p>
                          <span className="text-muted uppercase tracking-widest text-[8px] md:text-[9px] font-bold">Hours</span>
                        </div>
                        <div className="md:border-r border-gold-muted space-y-1 border-t md:border-t-0 pt-4 md:pt-0">
                          <p className="font-serif text-4xl md:text-7xl text-ink">{timeLeft.minutes}</p>
                          <span className="text-muted uppercase tracking-widest text-[8px] md:text-[9px] font-bold">Minutes</span>
                        </div>
                        <div className="space-y-1 border-t md:border-t-0 pt-4 md:pt-0">
                          <p className="font-serif text-4xl md:text-7xl text-gold animate-pulse">{timeLeft.seconds}</p>
                          <span className="text-muted uppercase tracking-widest text-[8px] md:text-[9px] font-bold">Seconds</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-center gap-4">
                        <Clock className="w-4 h-4 text-gold/60" />
                        <p className="font-serif text-lg md:text-xl italic text-muted">Starting at 12:30 PM Onwards</p>
                      </div>
                    </div>
                  </div>
                )}

                {SLIDES[currentSlide].type === 'venue' && (
                  <div className="space-y-4 md:space-y-8 px-4">
                    <span className="text-muted uppercase tracking-widest text-[8px] md:text-[9px] font-bold">Location</span>
                    <div className="space-y-2">
                      <h2 className="font-serif text-2xl md:text-5xl text-ink">Shubhmangal Hall</h2>
                      <p className="text-gold uppercase tracking-[0.2em] md:tracking-[0.3em] text-[10px] md:text-xs font-bold">Basavakalyan</p>
                    </div>
                    <button 
                       className="text-[8px] md:text-[9px] tracking-[0.2em] md:tracking-[0.3em] uppercase text-ink font-bold p-2 md:p-3 px-6 md:px-8 border border-gold-muted hover:bg-gold-muted/10 transition-all z-50 pointer-events-auto mt-2"
                       onClick={(e) => {
                         e.stopPropagation();
                         window.open('https://maps.app.goo.gl/ohztLn1xXjdyksrW6', '_blank');
                       }}
                    >
                      Explore Location
                    </button>
                  </div>
                )}

                {SLIDES[currentSlide].type === 'outro' && (
                  <div className="space-y-6 md:space-y-12 px-4">
                    <h2 className="font-serif text-2xl md:text-5xl text-muted italic">
                      Please join us for lunch following the ceremony
                    </h2>
                    <div className="flex items-center justify-center gap-4 md:gap-6">
                      <div className="h-px w-6 md:w-10 bg-gold/30" />
                      <span className="text-gold font-serif text-lg md:text-xl">Together With Their Families</span>
                      <div className="h-px w-6 md:w-10 bg-gold/30" />
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="z-50 flex justify-between items-center px-4 pb-4 md:pb-12 pointer-events-auto">
            <div className="flex gap-2 md:gap-4">
              <button onClick={prevSlide} className="p-2 text-ink/40 hover:text-ink transition-colors"><ChevronLeft className="w-5 h-5 md:w-6 md:h-6" /></button>
              <button onClick={nextSlide} className="p-2 text-ink/40 hover:text-ink transition-colors"><ChevronRight className="w-5 h-5 md:w-6 md:h-6" /></button>
            </div>
            
            <div className="flex gap-2 md:gap-4 items-center">
              {isPlaying && !isMuted && audioStatus === 'playing' && (
                <div className="flex items-center gap-1 h-4 px-1 md:px-2">
                  {[...Array(4)].map((_, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: ["40%", "100%", "40%"] }}
                      transition={{ duration: 0.5 + i * 0.1, repeat: Infinity, ease: "easeInOut" }}
                      className="w-0.5 md:w-1 bg-gold"
                    />
                  ))}
                </div>
              )}
              {audioStatus === 'blocked' && (
                <button 
                  onClick={() => audioRef.current?.play()} 
                  className="text-[8px] md:text-[9px] bg-gold/10 text-gold px-2 py-1 rounded animate-pulse"
                >
                  Play Music
                </button>
              )}
              <button onClick={toggleMute} className="text-[9px] md:text-[10px] tracking-widest text-muted hover:text-ink uppercase font-bold flex items-center gap-1 md:gap-2">
                {isMuted ? <VolumeX className="w-3 h-3 md:w-4 md:h-4" /> : <Volume2 className="w-3 h-3 md:w-4 md:h-4" />}
                <span className="hidden xs:inline">{isMuted ? "Muted" : "Sound"}</span>
              </button>
              <button onClick={togglePlay} className="px-3 md:px-6 py-1.5 md:py-2 border border-ink text-ink text-[9px] md:text-[10px] tracking-widest uppercase font-bold hover:bg-ink hover:text-paper transition-all">
                {isPlaying ? "Pause" : "Play"}
              </button>
            </div>
          </footer>
        </div>
      </div>

      )}

      {/* Floating Sparkles Overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0 }}
            animate={{ 
              opacity: [0, 1, 0],
              scale: [0, 1, 0],
              x: Math.random() * 100 + "%",
              y: Math.random() * 100 + "%"
            }}
            transition={{ 
              duration: 2 + Math.random() * 3,
              repeat: Infinity,
              delay: Math.random() * 5
            }}
            className="absolute w-1 h-1 bg-gold rounded-full"
          />
        ))}
      </div>

      {/* Audio Element removed from here and moved to top of JSX */}
    </div>
  );
}
