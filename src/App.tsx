import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, MapPin, Calendar, Clock, X, Heart } from "lucide-react";
import { WEDDING, SCRIPT_URL, weddingWeekday, readGuestFromLocation } from "./wedding";

/**
 * Premium White & Green Wedding Invitation Theme
 * Names: Vihara & Chamoth
 * Background: White
 * Accents: Green
 */

const backgroundMusic = "/fani_ellie-goulding-love-me-like-you-do-mp3.mp3";


const flowerCornerImage = "/silver_orchid_corner.png";
const flowerArchImage = "/silver_orchid_arch.png";
const brideGroomImage = "/a/a.jpeg";
const venueImage = "/a/c.jpeg";
const galleryImages = [
  { src: "/a/f.jpeg", alt: "Vihara and Chamoth under the trees", position: "center 35%" },
  { src: "/a/d.jpeg", alt: "Vihara and Chamoth close together", position: "center 25%" },
  { src: "/a/e.jpeg", alt: "Vihara and Chamoth walking down the steps", position: "center 60%" },
  { src: "/a/b.jpeg", alt: "Chamoth lifting Vihara", position: "center 55%" },
];

type InviteImageProps = React.ComponentProps<"img"> & {
  eager?: boolean;
};

function InviteImage({ eager = false, loading, decoding, ...props }: InviteImageProps) {
  return (
    <img
      loading={loading ?? (eager ? "eager" : "lazy")}
      decoding={decoding ?? "async"}
      {...props}
    />
  );
}

function MandalaFrame({ minimal = false }: { minimal?: boolean }) {
  return (
    <div className="mandala-frame pointer-events-none fixed inset-0 z-[12] overflow-hidden" aria-hidden="true">
    </div>
  );
}

function FloatingPetals({ disabled = false, vibrant = false }: { disabled?: boolean; vibrant?: boolean }) {
  const [isLowPowerMode, setIsLowPowerMode] = useState(false);
  const [petals, setPetals] = useState<Array<{
    id: number;
    x: number;
    size: number;
    rotation: number;
    duration: number;
    delay: number;
    color: string;
    drift: number;
  }>>([]);

  useEffect(() => {
    if (disabled) {
      setPetals([]);
      return;
    }

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = window.innerWidth < 768;
    setIsLowPowerMode(reduceMotion || isMobile);

    if (reduceMotion) {
      setPetals([]);
      return;
    }

    const silverColors = ["#FFFFFF", "#F1F7F3", "#DCEBE1", "#ECDBA6"];
    const vibrantColors = ["#FFFFFF", "#F1F7F3", "#B9D7C4", "#8DBDA0", "#DFC276", "#ECDBA6"];
    const colors = vibrant ? vibrantColors : silverColors;

    const petalCount = isMobile ? (vibrant ? 15 : 10) : (vibrant ? 25 : 18);
    const newPetals = Array.from({ length: petalCount }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: Math.random() * 7 + 7,
      rotation: Math.random() * 360,
      duration: Math.random() * 11 + 16,
      delay: Math.random() * 20,
      color: colors[Math.floor(Math.random() * colors.length)],
      drift: Math.random() * 24 - 12,
    }));

    setPetals(newPetals);
  }, [disabled, vibrant]);

  if (disabled) {
    return null;
  }

  return (
    <div className={`pointer-events-none fixed inset-0 overflow-hidden z-40 ${isLowPowerMode ? "opacity-70" : ""}`}>
      {petals.map((petal) => (
        <motion.div
          key={petal.id}
          className="absolute drop-shadow-[0_2px_6px_rgba(29,68,48,0.25)]"
          style={{ color: petal.color }}
          initial={{
            x: `${petal.x}vw`,
            y: "-10vh",
            rotate: petal.rotation,
            opacity: 0,
          }}
          animate={{
            y: "110vh",
            x: `${petal.x + petal.drift}vw`,
            rotate: petal.rotation + (isLowPowerMode ? 360 : 720),
            opacity: [0, 0.9, 0.8, 0],
          }}
          transition={{
            duration: isLowPowerMode ? petal.duration * 1.2 : petal.duration,
            repeat: Infinity,
            delay: petal.delay,
            ease: "linear",
          }}
        >
          <svg
            width={petal.size}
            height={petal.size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className="drop-shadow-sm"
          >
            <path d="M12,2C12,2 10,6 10,10C10,14 12,22 12,22C12,22 14,14 14,10C14,6 12,2 12,2Z" />
          </svg>
        </motion.div>
      ))}
    </div>
  );
}

function CountdownTimer() {
  const targetDate = WEDDING.date.getTime();
  const [timeLeft, setTimeLeft] = useState(targetDate - Date.now());

  React.useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(targetDate - Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  const days = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
  const hours = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((timeLeft % (1000 * 60)) / 1000);

  if (timeLeft <= 0) {
    return (
      <p className="mt-10 md:mt-16 font-playball text-[28px] md:text-5xl text-theme-700 relative z-20">
        Happily ever after has begun
      </p>
    );
  }

  const stats = [
    { label: "Days", value: days },
    { label: "Hours", value: hours },
    { label: "Minutes", value: minutes },
    { label: "Seconds", value: seconds },
  ];

  return (
    <div className="flex flex-wrap gap-2 sm:gap-4 md:gap-8 justify-center w-full max-w-4xl mx-auto mt-8 md:mt-16 z-20 px-2">
      {stats.map((stat, i) => (
        <motion.div
          key={stat.label}
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: i * 0.15, type: "spring", stiffness: 80 }}
          className="relative group"
        >
          {/* Ornamental Frame container */}
          <div className="relative w-[4.5rem] h-[6.5rem] sm:w-20 sm:h-28 md:w-32 md:h-44 bg-white rounded-t-full shadow-[0_15px_35px_-10px_rgba(0,0,0,0.08)] border border-theme-100/60 flex flex-col items-center justify-center overflow-hidden transition-transform duration-700 group-hover:-translate-y-3">
            <div className="absolute top-0 right-0 opacity-[0.03] paper-grain w-full h-full pointer-events-none" />
            <div className="absolute inset-1.5 sm:inset-2 md:inset-3 border-[0.5px] border-gold-300/60 rounded-t-full pointer-events-none" />

            {/* The Number */}
            <span className="text-[25px] sm:text-3xl md:text-5xl font-playball text-theme-800 leading-none relative z-10 drop-shadow-sm mt-3 sm:mt-4 md:mt-6 transition-transform duration-500 group-hover:scale-110">
              {Math.max(0, stat.value).toString().padStart(2, '0')}
            </span>

            {/* The Label */}
            <div className="w-full flex justify-center mt-2 sm:mt-3 md:mt-6 mb-1 sm:mb-2 relative z-10">
              <span className="text-[5px] sm:text-[6px] md:text-[8px] uppercase tracking-[0.2em] sm:tracking-[0.3em] md:tracking-[0.4em] text-stone-500 font-bold px-2 sm:px-3 py-1 sm:py-1.5 bg-stone-50 rounded-full border border-theme-100/50 shadow-sm whitespace-nowrap">
                {stat.label}
              </span>
            </div>

            {/* Bottom decoration */}
            <div className="absolute bottom-2 sm:bottom-3 md:bottom-4 left-1/2 -translate-x-1/2 w-[3px] h-[3px] sm:w-1 sm:h-1 md:w-1.5 md:h-1.5 rotate-45 bg-gold-400" />
          </div>
        </motion.div>
      ))}
    </div>
  );
}

export default function WeddingInvitation() {
  const [isOpened, setIsOpened] = useState(false);
  const [isLowPerformanceMode, setIsLowPerformanceMode] = useState(false);
  const audioRef = React.useRef<HTMLAudioElement | null>(null);

  // Guest details from URL: /{guestName}?p={prefix}
  const [guest] = useState(() => readGuestFromLocation());
  const guestDisplayName = guest?.displayName ?? "";
  const [activePhoto, setActivePhoto] = useState<number | null>(null);

  // Form State
  const defaultName = guest?.name ?? "";
  const [rsvpData, setRsvpData] = useState({ name: defaultName, phone: "", attendance: "1" });
  const [wishData, setWishData] = useState({ name: defaultName, message: "" });
  const [submitting, setSubmitting] = useState<null | "rsvp" | "wish">(null);
  const [rsvpStatus, setRsvpStatus] = useState<null | "success" | "error">(null);
  const [wishStatus, setWishStatus] = useState<null | "success" | "error">(null);

  // Field names below must match the sheet headers in Code.ts
  const sendToSheet = async (formName: "rsvp" | "wish", fields: Record<string, string>) => {
    if (!SCRIPT_URL) {
      console.error("SCRIPT_URL is not configured (set VITE_SCRIPT_URL or edit src/wedding.ts).");
      throw new Error("Form endpoint not configured");
    }
    const body = new URLSearchParams({ formName, "Invited As": guestDisplayName, ...fields });
    // no-cors: Apps Script redirects block reading the response, but the row is still written.
    await fetch(SCRIPT_URL, { method: "POST", mode: "no-cors", body });
  };

  const handleRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting("rsvp");
    setRsvpStatus(null);
    const attending = rsvpData.attendance !== "0";
    try {
      await sendToSheet("rsvp", {
        Name: rsvpData.name.trim(),
        Phone: rsvpData.phone.trim(),
        Attendance: attending ? "Attending" : "Not Attending",
        Guests: attending ? rsvpData.attendance : "0",
      });
      setRsvpStatus("success");
      setRsvpData({ name: defaultName, phone: "", attendance: "1" });
    } catch (error) {
      console.error("RSVP submission error:", error);
      setRsvpStatus("error");
    } finally {
      setSubmitting(null);
    }
  };

  const handleWish = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting("wish");
    setWishStatus(null);
    try {
      await sendToSheet("wish", { Name: wishData.name.trim(), Wish: wishData.message.trim() });
      setWishStatus("success");
      setWishData({ name: defaultName, message: "" });
    } catch (error) {
      console.error("Wish submission error:", error);
      setWishStatus("error");
    } finally {
      setSubmitting(null);
    }
  };

  useEffect(() => {
    if (activePhoto === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActivePhoto(null);
      if (e.key === "ArrowRight") setActivePhoto((i) => (i === null ? i : (i + 1) % galleryImages.length));
      if (e.key === "ArrowLeft") setActivePhoto((i) => (i === null ? i : (i - 1 + galleryImages.length) % galleryImages.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activePhoto]);


  const openInvitation = () => {
    setIsOpened(true);
    if (audioRef.current) {
      audioRef.current.play().catch(e => console.log("Audio play failed", e));
    }
  };

  useEffect(() => {
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & {
      connection?: {
        saveData?: boolean;
        effectiveType?: string;
        addEventListener?: (type: string, listener: () => void) => void;
        removeEventListener?: (type: string, listener: () => void) => void;
      };
    }).connection;
    const getDeviceMemory = () => (navigator as Navigator & { deviceMemory?: number }).deviceMemory;

    const updatePerformanceMode = () => {
      const constrainedNetwork = Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? "");
      const lowMemory = typeof getDeviceMemory() === "number" && getDeviceMemory()! <= 4;
      const smallScreen = window.innerWidth < 768;
      setIsLowPerformanceMode(motionMedia.matches || constrainedNetwork || lowMemory || smallScreen);
    };

    updatePerformanceMode();
    motionMedia.addEventListener("change", updatePerformanceMode);
    window.addEventListener("resize", updatePerformanceMode);
    connection?.addEventListener?.("change", updatePerformanceMode);

    return () => {
      motionMedia.removeEventListener("change", updatePerformanceMode);
      window.removeEventListener("resize", updatePerformanceMode);
      connection?.removeEventListener?.("change", updatePerformanceMode);
    };
  }, []);

  return (
    <main
      className={`h-[100dvh] w-full bg-[#FFFFFF] transition-all duration-1000 ${isOpened ? "overflow-y-auto overflow-x-hidden smooth-mobile-scroll" : "overflow-hidden flex items-center justify-center"
        } relative font-montserrat scroll-smooth`}
    >
      <audio ref={audioRef} src={backgroundMusic} loop />
      <MandalaFrame minimal={isLowPerformanceMode} />
      <FloatingPetals disabled={isLowPerformanceMode} />

      <AnimatePresence mode="wait">
        {!isOpened ? (
          <motion.div
            key="video-intro"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: 1.05,
              transition: { duration: 1, ease: "easeInOut" }
            }}
            className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-white overflow-hidden"
          >
            {/* Colorful Animated Background Flares */}
            <div className="absolute inset-0 bg-gradient-to-br from-white via-white to-white" />

            <motion.div
              animate={{
                scale: [1, 1.2, 1],
                opacity: [0.15, 0.25, 0.15],
                x: [-20, 20, -20],
                y: [-20, 20, -20]
              }}
              transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
              className="absolute -top-[10%] -left-[10%] w-[60%] aspect-square bg-gradient-to-br from-white/30 to-gold-100/20 blur-[120px] rounded-full"
            />
            <motion.div
              animate={{
                scale: [1.2, 1, 1.2],
                opacity: [0.1, 0.2, 0.1],
                x: [20, -20, 20],
                y: [20, -20, 20]
              }}
              transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
              className="absolute -bottom-[15%] -right-[15%] w-[70%] aspect-square bg-gradient-to-tl from-gold-100/30 to-white/30 blur-[140px] rounded-full"
            />

            <FloatingPetals disabled={isLowPerformanceMode} vibrant={true} />

            <div className="absolute inset-0 opacity-10 paper-grain pointer-events-none" />

            {/* Background Video Strip for Mobile / Full for Desktop */}
            <div className="absolute inset-0 flex items-center justify-center overflow-hidden">
              <div className="relative w-full h-[35vh] md:h-full group">
                <video
                  autoPlay
                  muted
                  playsInline
                  onEnded={openInvitation}
                  className="w-full h-full object-cover shadow-[0_25px_60px_-15px_rgba(0,0,0,0.2)] mix-blend-multiply"
                  src="/Use_the_uploaded_202604161807.mp4"
                />
                {/* Colorful Frame for the strip */}
                <div className="absolute inset-0 border-y-2 border-white/40 md:hidden" />
                <div className="absolute inset-0 bg-gradient-to-b from-white/20 via-transparent to-white/20 md:hidden" />
              </div>
            </div>

            {/* Soft colorful overlay */}
            <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/20" />

            {/* Interaction Button with colorful glow */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 1 }}
              className="relative z-[101] mt-auto mb-16 md:mb-24"
            >
              <div className="absolute -inset-3 md:-inset-4 bg-gradient-to-r from-theme-100 via-gold-100 to-theme-100 blur-2xl opacity-40 animate-pulse" />
              <motion.button
                whileHover={{ scale: 1.05, backgroundColor: "rgba(255, 255, 255, 1)" }}
                whileTap={{ scale: 0.95 }}
                onClick={openInvitation}
                className="group relative flex flex-col items-center gap-2 md:gap-4 bg-white/95 backdrop-blur-md border border-gold-300/70 md:border-white/60 px-8 py-3.5 md:px-14 md:py-6 rounded-full text-stone-800 shadow-[0_12px_30px_-10px_rgba(29,68,48,0.25)] md:shadow-[0_20px_40px_-10px_rgba(0,0,0,0.12)] transition-all duration-500 hover:shadow-gold-200/30"
              >
                {/* Thin inner gold ring (mobile) */}
                <span className="md:hidden absolute inset-[3px] rounded-full border border-gold-200/80 pointer-events-none" />
                <span className="font-cinzel text-[12px] md:text-[15px] tracking-[0.4em] md:tracking-[0.6em] pl-[0.4em] md:pl-[0.6em] uppercase font-bold bg-gradient-to-r from-theme-700 to-theme-900 bg-clip-text text-transparent whitespace-nowrap">
                  Open Invitation
                </span>
                <div className="w-8 md:w-10 h-px md:h-[1.5px] bg-gradient-to-r from-gold-300 via-gold-400 to-gold-300 group-hover:w-20 transition-all duration-500" />
                <span className="text-[8px] md:text-[10px] uppercase tracking-[0.35em] md:tracking-[0.4em] pl-[0.35em] md:pl-[0.4em] font-bold text-gold-500 md:text-stone-400 animate-pulse">
                  Tap to Reveal
                </span>
              </motion.button>
            </motion.div>

            {/* Monogram with color accent */}
            <div className="absolute top-12 left-1/2 -translate-x-1/2 z-10 pointer-events-none">
              <p className="font-cinzel text-[11px] tracking-[0.8em] font-bold uppercase flex flex-col items-center gap-3">
                <span className="bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 bg-clip-text text-transparent">{WEDDING.brideName[0]} & {WEDDING.groomName[0]}</span>
                <span className="h-px w-8 bg-gradient-to-r from-transparent via-stone-300 to-transparent" />
              </p>
              {guestDisplayName && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 1 }}
                  className="mt-5 flex flex-col items-center text-center w-[80vw] max-w-md"
                >
                  <span className="text-[8px] md:text-[9px] uppercase tracking-[0.5em] text-stone-400 font-bold">Specially invited</span>
                  <span className="font-playball text-[26px] md:text-4xl text-theme-800 leading-tight mt-1 drop-shadow-sm">{guestDisplayName}</span>
                </motion.div>
              )}
            </div>

            {/* Corner flowers */}
            <div className="absolute top-0 left-0 w-44 h-44 pointer-events-none overflow-hidden z-20">
              <img src={flowerCornerImage} className="w-full h-full object-contain -rotate-90" alt="" />
            </div>
            <div className="absolute top-0 right-0 w-44 h-44 pointer-events-none overflow-hidden z-20">
              <img src={flowerCornerImage} className="w-full h-full object-contain" alt="" />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="website-stage"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="website-shell relative z-20 w-full"
          >
            {/* Sticky Return Button */}
            <motion.button
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              onClick={() => setIsOpened(false)}
              className="fixed top-6 right-6 z-50 bg-white/90 backdrop-blur-md p-3 rounded-full shadow-xl border-2 border-theme-400/40 text-theme-800 hover:bg-theme-50 transition-all hover:scale-110"
            >
              <div className="flex flex-col items-center">
                <div className="text-[8px] uppercase tracking-widest font-bold">Close</div>
              </div>
            </motion.button>

            {/* Hero Section */}
            <section 
              className="min-h-[100dvh] w-full flex items-center justify-center p-4 md:p-12 relative overflow-hidden bg-center bg-cover"
              style={{ backgroundImage: "url('/ChatGPT Image Aug 29, 2026, 04_06_21 AM.png')" }}
            >
              {/* Background texture (optional, keep for effect) */}
              <div className="absolute inset-0 opacity-[0.03] paper-grain" />

              {/* Large Watermark Monogram */}
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 0.03, scale: 1 }}
                transition={{ duration: 2, ease: "easeOut" }}
                className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-cinzel text-[40vw] text-theme-900 pointer-events-none whitespace-nowrap leading-none select-none z-0"
              >
                {WEDDING.brideName[0]}&{WEDDING.groomName[0]}
              </motion.div>

              {/* Central Content Container */}
              <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.2, ease: [0.25, 1, 0.5, 1] }}
                className="relative z-10 w-full max-w-[420px] min-h-[500px] h-[85vh] md:h-[80vh] flex flex-col items-center justify-center p-6 pt-12 md:p-10 md:pt-16"
              >

                <div className="mb-10" />

                <div className="flex flex-col items-center text-center space-y-4 flex-1 w-full relative z-10">
                  <div className="mb-4" />

                  <div className="space-y-0 py-4 flex-1 flex flex-col justify-center">
                    <motion.h1
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1, duration: 0.8 }}
                      className="font-playball text-[3rem] sm:text-[3.5rem] md:text-[5rem] text-stone-800 leading-[1.1] drop-shadow-sm"
                    >
                      {WEDDING.brideName}
                    </motion.h1>
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 1.2, duration: 0.5 }}
                      className="font-playball text-[31px] md:text-5xl text-gold-500 italic font-light my-2 md:my-4 tracking-widest"
                    >
                      &
                    </motion.div>
                    <motion.h1
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 1.4, duration: 0.8 }}
                      className="font-playball text-[3rem] sm:text-[3.5rem] md:text-[5rem] text-stone-800 leading-[1.1] drop-shadow-sm"
                    >
                      {WEDDING.groomName}
                    </motion.h1>

                    <motion.div
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.8, duration: 1 }}
                      className="mt-6 md:mt-10"
                    >
                      <span className="inline-block text-[10px] md:text-[13px] uppercase tracking-[0.6em] md:tracking-[0.8em] text-zinc-800 font-bold px-5 py-2 rounded-full bg-white/80 border border-theme-200/30">
                        Please join us
                      </span>
                    </motion.div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.8, duration: 1 }}
                    className="mt-auto pb-4 w-full flex flex-col items-center"
                  >
                    <div className="flex items-center justify-center gap-4 mb-6 opacity-70 w-full px-8">
                      <div className="h-px w-full bg-gradient-to-r from-transparent via-gold-300 to-gold-400" />
                      <div className="w-1.5 h-1.5 rotate-45 bg-gold-400 shrink-0" />
                      <div className="h-px w-full bg-gradient-to-l from-transparent via-gold-300 to-gold-400" />
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.2, duration: 1 }}
                className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 cursor-pointer z-20 group"
              >
                <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-stone-400 font-bold group-hover:text-theme-600 transition-colors">Begin</span>
                <div className="w-px h-10 md:h-12 relative overflow-hidden bg-stone-200">
                  <motion.div
                    animate={{ y: [-40, 60] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                    className="w-full h-8 bg-theme-500"
                  />
                </div>
              </motion.div>

            </section>


            {/* Wedding Details Section */}
            <section className="cv-auto py-24 md:py-32 w-full flex flex-col items-center px-4 relative">
              <div className="section-floral-overlay absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
              </div>

              <div className="max-w-[1000px] w-full flex flex-col items-center text-center relative z-10">
                <motion.div
                  initial={{ opacity: 0, y: -20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center mb-8 md:mb-16"
                >
                  <div className="w-[2px] h-16 md:h-24 bg-gradient-to-b from-transparent via-gold-400 to-transparent mb-8 md:mb-12 shadow-[0_0_10px_rgba(207,168,79,0.35)]" />
                  <div className="text-zinc-800 text-center max-w-2xl px-6">
                    <span className="text-gold-500 block text-[10px] md:text-xs uppercase font-cinzel mb-4 md:mb-6 tracking-[0.5em] md:tracking-[0.6em] font-semibold drop-shadow-sm">
                      Wedding Celebration
                    </span>
                    {guestDisplayName ? (
                      <>
                        <span className="block text-[31px] md:text-5xl font-playball text-theme-700 mb-6 tracking-wide drop-shadow-sm">
                          Dear {guestDisplayName},
                        </span>
                        <p className="font-serif text-[21px] md:text-2xl leading-[1.8] md:leading-loose text-zinc-700 font-light italic">
                          We cordially invite{" "}
                          <span className="not-italic font-cinzel font-semibold text-theme-800 text-[18px] md:text-[22px] tracking-wide whitespace-nowrap">{guestDisplayName}</span>
                          <br className="hidden md:block" />
                          {" "}to celebrate our special day with us
                          <span className="text-theme-700 font-medium block mt-2"> as we celebrate the union of</span>
                        </p>
                      </>
                    ) : (
                      <p className="font-serif text-[21px] md:text-2xl leading-[1.8] md:leading-loose text-zinc-700 font-light italic">
                        You are cordially invited to
                        <br className="hidden md:block" />
                        <span className="text-theme-700 font-medium block mt-2 md:mt-0 md:inline"> celebrate the union of</span>
                      </p>
                    )}
                  </div>
                  <div className="w-16 h-[2px] bg-gradient-to-r from-transparent via-gold-400 to-transparent mt-8 md:mt-10 shadow-[0_0_10px_rgba(207,168,79,0.35)]" />
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, y: 24, scale: 0.96 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="relative mb-10 md:mb-14"
                >
                  <div className="absolute -inset-4 md:-inset-6 rounded-t-full rounded-b-[2.5rem] bg-theme-200/40 blur-2xl" />
                  <div className="relative bg-white p-2.5 md:p-3 rounded-t-full rounded-b-[2.2rem] border border-gold-200 shadow-[0_25px_60px_-20px_rgba(29,68,48,0.35)]">
                    <div className="absolute inset-[5px] md:inset-[7px] rounded-t-full rounded-b-[2rem] border border-gold-300/70 pointer-events-none z-10" />
                    <InviteImage
                      src={brideGroomImage}
                      alt={`${WEDDING.brideName} and ${WEDDING.groomName}`}
                      eager
                      style={{ objectPosition: "center 30%" }}
                      className="w-[240px] h-[340px] md:w-[320px] md:h-[450px] object-cover rounded-t-full rounded-b-[1.8rem]"
                    />
                  </div>
                  <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 z-20 w-9 h-9 md:w-11 md:h-11 rounded-full bg-white border border-gold-300 shadow-md flex items-center justify-center">
                    <Heart className="w-4 h-4 md:w-5 md:h-5 text-gold-500 fill-gold-200" />
                  </div>
                </motion.div>

                <div className="relative w-full flex flex-col md:flex-row items-center justify-center md:items-stretch gap-6 md:gap-10 my-12 md:my-20 z-10 px-2 lg:px-8">

                  {/* Bride's Card */}
                  <motion.div
                    initial={{ opacity: 0, x: -30, y: 20 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true }}
                    className="relative bg-white w-full max-w-[320px] p-6 md:p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-theme-100/50 rounded-tl-[100px] rounded-br-[100px] md:rounded-tl-[130px] md:rounded-br-[130px] overflow-hidden group flex flex-col justify-center text-center items-center"
                  >
                    <div className="absolute inset-2 border-[1.5px] border-gold-300/70 rounded-tl-[90px] rounded-br-[90px] md:rounded-tl-[120px] md:rounded-br-[120px] pointer-events-none shadow-[inset_0_0_15px_rgba(207,168,79,0.12)]" />
                    <div className="absolute inset-0 opacity-[0.02] paper-grain pointer-events-none" />
                    <div className="relative z-10 space-y-4 py-8 md:py-12">
                      <div className="space-y-2">
                        <p className="text-[7px] md:text-[8px] uppercase tracking-[0.4em] font-bold text-stone-400">Beloved daughter of</p>
                        <p className="text-[13px] md:text-sm font-cinzel text-stone-600 tracking-wide leading-relaxed">{WEDDING.brideParents[0]}<br />& {WEDDING.brideParents[1]}</p>
                      </div>
                      <h3 className="text-[49px] md:text-7xl font-playball text-theme-800 group-hover:scale-110 transition-transform duration-700 pt-6 drop-shadow-sm">{WEDDING.brideName}</h3>
                    </div>
                  </motion.div>

                  {/* Vertical Divider / AMPERSAND */}
                  <div className="flex flex-row md:flex-col items-center justify-center gap-4 py-4 md:py-0 relative z-20">
                    <div className="hidden md:block w-px h-32 bg-gradient-to-t from-theme-300 to-transparent" />
                    <motion.div
                      initial={{ scale: 0, rotate: -45 }}
                      whileInView={{ scale: 1, rotate: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.3, type: "spring", stiffness: 100 }}
                      className="w-16 h-16 md:w-24 md:h-24 bg-gradient-to-br from-theme-500 to-theme-700 rounded-full flex items-center justify-center shadow-xl shadow-theme-900/20 border-4 border-gold-200"
                    >
                      <span className="text-[31px] md:text-5xl font-playball text-white md:-mt-1 drop-shadow-md">&</span>
                    </motion.div>
                    <div className="hidden md:block w-px h-32 bg-gradient-to-b from-theme-300 to-transparent" />
                  </div>

                  {/* Groom's Card - Offset structurally on desktop */}
                  <motion.div
                    initial={{ opacity: 0, x: 30, y: 20 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.1 }}
                    className="relative bg-white w-full max-w-[320px] p-6 md:p-10 shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] border border-theme-100/50 rounded-tr-[100px] rounded-bl-[100px] md:rounded-tr-[130px] md:rounded-bl-[130px] overflow-hidden group flex flex-col justify-center text-center items-center md:mt-24"
                  >
                    <div className="absolute inset-2 border-[1.5px] border-gold-300/70 rounded-tr-[90px] rounded-bl-[90px] md:rounded-tr-[120px] md:rounded-bl-[120px] pointer-events-none shadow-[inset_0_0_15px_rgba(207,168,79,0.12)]" />
                    <div className="absolute inset-0 opacity-[0.02] paper-grain pointer-events-none" />
                    <div className="relative z-10 space-y-4 py-8 md:py-12">
                      <div className="space-y-2">
                        <p className="text-[7px] md:text-[8px] uppercase tracking-[0.4em] font-bold text-stone-400">Beloved son of</p>
                        <p className="text-[13px] md:text-sm font-cinzel text-stone-600 tracking-wide leading-relaxed">{WEDDING.groomParents[0]}<br />& {WEDDING.groomParents[1]}</p>
                      </div>
                      <h3 className="text-[49px] md:text-7xl font-playball text-theme-800 group-hover:scale-110 transition-transform duration-700 pt-6 drop-shadow-sm">{WEDDING.groomName}</h3>
                    </div>
                  </motion.div>
                </div>

                {/* Date & Time Luxury Layout */}
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center space-y-6 md:space-y-10 mt-2 md:mt-16 w-full"
                >
                  <div className="w-1.5 h-1.5 rotate-45 bg-gold-400" />

                  <div className="flex flex-col md:flex-row items-center justify-center gap-6 md:gap-32 text-center w-full max-w-4xl px-4">
                    <div className="flex flex-col items-center flex-1">
                      <Calendar className="w-6 h-6 md:w-8 md:h-8 text-gold-500 mb-2 md:mb-4 opacity-80" />
                      <p className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] md:tracking-[0.4em] text-stone-400 font-bold mb-1 md:mb-3">The Date</p>
                      <p className="font-cinzel text-[21px] md:text-3xl text-theme-900 tracking-widest font-bold whitespace-nowrap">{WEDDING.dateLabel}</p>
                      <p className="font-cinzel text-[19px] md:text-xl text-theme-600 tracking-[0.3em] font-normal mt-1 md:mt-2">{weddingWeekday}</p>
                    </div>

                    <div className="hidden md:flex flex-col items-center gap-3">
                      <div className="w-px h-12 bg-theme-200" />
                      <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                      <div className="w-px h-12 bg-theme-200" />
                    </div>

                    <div className="md:hidden flex flex-row items-center gap-3">
                      <div className="h-px w-10 bg-theme-200" />
                      <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                      <div className="h-px w-10 bg-theme-200" />
                    </div>

                    <div className="flex flex-col items-center flex-1">
                      <Clock className="w-6 h-6 md:w-8 md:h-8 text-gold-500 mb-2 md:mb-4 opacity-80" />
                      <p className="text-[9px] md:text-[10px] uppercase tracking-[0.3em] md:tracking-[0.4em] text-stone-400 font-bold mb-1 md:mb-3">The Time</p>
                      <p className="font-cinzel text-[21px] md:text-3xl text-theme-900 tracking-widest font-bold whitespace-nowrap">{WEDDING.startTime}</p>
                      <p className="font-cinzel text-[13px] md:text-sm text-theme-600 tracking-[0.2em] mt-1 md:mt-3 uppercase">to {WEDDING.endTime}</p>
                    </div>
                  </div>

                  {/* Poruwa Ceremony Highlight */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                    className="mt-8 md:mt-24 pt-6 md:pt-12 border-t border-theme-100/60 w-full max-w-[320px] md:max-w-xl flex flex-col items-center relative"
                  >
                    <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-[#FFFFFF] px-6">
                      <Sparkles className="w-6 h-6 text-gold-400" />
                    </div>

                    <div className="space-y-4 flex flex-col items-center">
                      <p className="text-[10px] md:text-[12px] uppercase tracking-[0.5em] text-stone-400 font-bold">Auspicious Ceremony</p>
                      <h4 className="font-cinzel text-[25px] md:text-4xl text-theme-900 tracking-[0.3em] font-bold drop-shadow-sm px-4 text-center">PORUWA CEREMONY</h4>

                      <div className="flex items-center gap-6 mt-6">
                        <div className="w-12 md:w-20 h-[1.5px] bg-gradient-to-r from-transparent to-gold-300" />
                        <div className="flex flex-col items-center">
                          <p className="font-cinzel text-[21px] md:text-2xl text-theme-700 font-bold tracking-[0.2em]">{WEDDING.poruwaTime}</p>
                          <p className="text-[8px] md:text-[9px] uppercase tracking-[0.3em] text-gold-500 font-bold mt-1">Auspicious Time</p>
                        </div>
                        <div className="w-12 md:w-20 h-[1.5px] bg-gradient-to-l from-transparent to-gold-300" />
                      </div>
                    </div>

                    {/* Decorative element below */}
                    <div className="mt-6 md:mt-10 flex items-center gap-2 opacity-30">
                      <div className="w-1.5 h-1.5 rounded-full bg-theme-300" />
                      <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                      <div className="w-1.5 h-1.5 rounded-full bg-theme-300" />
                    </div>
                  </motion.div>
                </motion.div>
              </div>
            </section>

            {/* Our Moments – Photo Gallery */}
            <section className="cv-auto py-24 md:py-32 w-full bg-theme-50/60 relative overflow-hidden border-t border-theme-100/40">
              <div className="absolute inset-0 opacity-[0.03] paper-grain pointer-events-none" />
              <div className="absolute -top-32 -left-32 w-[420px] h-[420px] bg-gold-100 blur-[120px] rounded-full opacity-40 pointer-events-none" />

              <div className="max-w-6xl mx-auto px-4 md:px-8 relative z-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center text-center mb-12 md:mb-20"
                >
                  <span className="text-gold-500 text-[10px] md:text-xs uppercase font-cinzel tracking-[0.5em] md:tracking-[0.6em] font-semibold mb-4">
                    Captured With Love
                  </span>
                  <h2 className="font-playball text-[3rem] md:text-[4.5rem] text-theme-900 leading-none drop-shadow-sm">Our Moments</h2>
                  <div className="flex items-center gap-4 mt-6 opacity-70">
                    <div className="h-px w-14 md:w-24 bg-gradient-to-r from-transparent to-gold-400" />
                    <Heart className="w-3.5 h-3.5 text-gold-400 fill-gold-200" />
                    <div className="h-px w-14 md:w-24 bg-gradient-to-l from-transparent to-gold-400" />
                  </div>
                </motion.div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5 md:gap-6 items-start">
                  {galleryImages.map((img, i) => (
                    <motion.button
                      type="button"
                      key={img.src}
                      onClick={() => setActivePhoto(i)}
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-40px" }}
                      transition={{ duration: 0.8, delay: (i % 4) * 0.12, ease: "easeOut" }}
                      aria-label={`View photo: ${img.alt}`}
                      className={`group relative block w-full bg-white p-1.5 md:p-2 border border-gold-200/80 shadow-[0_20px_45px_-20px_rgba(29,68,48,0.35)] ${
                        i % 2 === 0 ? "rounded-t-full rounded-b-2xl" : "rounded-2xl mt-8 md:mt-16"
                      }`}
                    >
                      <div className={`relative overflow-hidden aspect-[2/3] ${i % 2 === 0 ? "rounded-t-full rounded-b-xl" : "rounded-xl"}`}>
                        <InviteImage
                          src={img.src}
                          alt={img.alt}
                          style={{ objectPosition: img.position }}
                          className="w-full h-full object-cover transition-transform duration-[1.5s] ease-out group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-theme-900/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                      </div>
                    </motion.button>
                  ))}
                </div>

                <motion.p
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.4, duration: 1 }}
                  className="mt-14 md:mt-24 text-center font-serif italic text-[19px] md:text-2xl text-zinc-600 font-light max-w-xl mx-auto leading-relaxed"
                >
                  &ldquo;Two hearts, one love, and a lifetime of beautiful moments ahead.&rdquo;
                </motion.p>
              </div>
            </section>

            {/* Photo Lightbox */}
            <AnimatePresence>
              {activePhoto !== null && (
                <motion.div
                  key="lightbox"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setActivePhoto(null)}
                  className="fixed inset-0 z-[200] bg-theme-900/90 backdrop-blur-sm flex items-center justify-center p-4 md:p-10"
                  role="dialog"
                  aria-modal="true"
                >
                  <button
                    type="button"
                    onClick={() => setActivePhoto(null)}
                    className="absolute top-5 right-5 w-11 h-11 rounded-full bg-white/10 border border-white/30 text-white flex items-center justify-center hover:bg-white/20 transition-colors"
                    aria-label="Close photo"
                  >
                    <X className="w-5 h-5" />
                  </button>
                  <motion.img
                    key={galleryImages[activePhoto].src}
                    src={galleryImages[activePhoto].src}
                    alt={galleryImages[activePhoto].alt}
                    initial={{ opacity: 0, scale: 0.94 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.4 }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActivePhoto((activePhoto + 1) % galleryImages.length);
                    }}
                    className="max-h-[85vh] max-w-full rounded-2xl border-4 border-white shadow-2xl object-contain cursor-pointer"
                  />
                  <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2">
                    {galleryImages.map((_, i) => (
                      <span key={i} className={`h-1.5 rounded-full transition-all ${i === activePhoto ? "w-6 bg-gold-300" : "w-1.5 bg-white/40"}`} />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Countdown Section */}
            <section className="cv-auto py-24 md:py-36 bg-white relative border-y border-theme-100/30 flex flex-col items-center overflow-hidden">
              {/* Premium Background Elements */}
              <div className="absolute inset-0 opacity-[0.03] paper-grain pointer-events-none" />
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-[800px] aspect-square bg-gold-100 blur-[120px] rounded-full opacity-20 pointer-events-none" />

              <div className="w-full max-w-[1000px] px-4 flex flex-col items-center text-center relative z-10">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="relative w-full flex flex-col items-center"
                >
                  {/* Watermark text */}
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-playball text-[12vw] md:text-[140px] text-theme-100/50 whitespace-nowrap pointer-events-none z-0 select-none">
                    Forever
                  </div>

                  <div className="flex items-center gap-4 md:gap-8 justify-center relative z-10 w-full mb-6 mt-4 opacity-70">
                    <div className="h-[2px] w-16 md:w-32 bg-gradient-to-r from-transparent to-gold-400 shadow-[0_0_8px_rgba(207,168,79,0.45)]" />
                    <div className="w-2 h-2 rotate-45 bg-theme-600 shrink-0" />
                    <div className="h-[2px] w-16 md:w-32 bg-gradient-to-l from-transparent to-gold-400 shadow-[0_0_8px_rgba(207,168,79,0.45)]" />
                  </div>

                  <h2 className="font-cinzel text-[31px] md:text-5xl text-theme-900 mb-8 relative z-10 tracking-widest font-bold drop-shadow-sm px-4 leading-[1.4]">
                    Wait for the <span className="font-playball text-theme-700 italic lowercase tracking-normal text-[37px] md:text-7xl ml-2">magic</span>
                  </h2>

                  <p className="text-[10px] md:text-[11px] uppercase tracking-[0.5em] text-theme-600 font-bold bg-white/80 backdrop-blur-sm px-8 py-3 rounded-full border border-theme-200/50 inline-flex items-center gap-3 shadow-[0_4px_15px_-5px_rgba(0,0,0,0.05)] relative z-10">
                    <span className="w-1 h-1 rounded-full bg-gold-400 animate-pulse" />
                    Counting Down
                    <span className="w-1 h-1 rounded-full bg-gold-400 animate-pulse" />
                  </p>
                </motion.div>

                <CountdownTimer />
              </div>
            </section>

            {/* Venue Location Section */}
            <section className="cv-auto py-24 md:py-36 bg-[#FFFFFF] relative overflow-hidden">
              {/* Decorative Background */}
              <div className="absolute inset-0 opacity-5 paper-grain pointer-events-none" />
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-theme-200 blur-[150px] rounded-full opacity-20 pointer-events-none" />

              <div className="container mx-auto px-6 max-w-6xl relative z-10">
                <div className="grid md:grid-cols-2 gap-16 md:gap-24 items-center">
                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    className="space-y-8 flex flex-col items-start"
                  >
                    <div className="flex flex-col items-start gap-4">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-[2px] bg-gold-400 shadow-[0_0_8px_rgba(207,168,79,0.45)]" />
                        <span className="text-theme-600 font-bold uppercase tracking-[0.4em] text-[9px] md:text-[11px]">The Venue</span>
                      </div>
                      <h2 className="font-playball text-[3.5rem] sm:text-[4rem] md:text-[5.5rem] text-theme-900 leading-[1] drop-shadow-sm ml-[-4px]">
                        {WEDDING.venueName}
                      </h2>
                    </div>

                    <div className="space-y-6 pt-4 relative">
                      <div className="absolute left-0 top-0 w-px h-full bg-gradient-to-b from-theme-300 to-transparent" />

                      <div className="pl-8 space-y-4">
                        <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm border border-theme-100 absolute -left-5 top-0">
                          <MapPin className="w-4 h-4 text-gold-500" />
                        </div>
                        <p className="text-[19px] md:text-xl text-stone-700 font-cinzel font-medium leading-relaxed tracking-wide">
                          {WEDDING.venueName},<br /> {WEDDING.venueLocation}.
                        </p>
                      </div>

                      <div className="pl-8 space-y-4 pt-4 text-stone-500 text-[15px] md:text-base tracking-wide font-light leading-relaxed">
                        We look forward to welcoming you to this beautiful sanctuary to celebrate our special day amidst nature's elegance.
                      </div>
                    </div>

                    <div className="pt-8 w-full md:w-auto">
                      <button
                        onClick={() => window.open(WEDDING.mapsUrl, '_blank', 'noopener,noreferrer')}
                        className="w-full md:w-auto flex items-center justify-center gap-4 bg-theme-800 text-white border border-gold-400 px-10 py-5 rounded-full font-bold uppercase tracking-[0.2em] text-[10px] md:text-xs hover:bg-theme-900 hover:shadow-xl hover:shadow-theme-900/20 transition-all duration-300 group"
                      >
                        <MapPin className="w-4 h-4 group-hover:-translate-y-1 transition-transform duration-300" />
                        Get Directions
                      </button>
                    </div>
                  </motion.div>

                  {/* Arched Map Container */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    onClick={() => window.open(WEDDING.mapsUrl, '_blank', 'noopener,noreferrer')}
                    className="relative w-full max-w-[450px] mx-auto aspect-[4/5] md:aspect-[3/4] rounded-t-full rounded-b-[2rem] shadow-[0_30px_60px_-15px_rgba(0,0,0,0.15)] border-[12px] border-white bg-theme-100 overflow-hidden group cursor-pointer"
                  >
                    <div className="absolute inset-0 border border-gold-200 rounded-t-full rounded-b-[1.5rem] pointer-events-none z-10" />

                    {/* The Hotel Image */}
                    <div className="absolute inset-0 w-full h-full scale-[1.2] group-hover:scale-[1.15] transition-transform duration-[2s]">
                      <InviteImage
                        src={venueImage}
                        style={{ objectPosition: "30% center" }}
                        className="w-full h-full object-cover hover:scale-105 transition-all duration-1000"
                        alt={`${WEDDING.brideName} and ${WEDDING.groomName} by the lake`}
                      />
                    </div>

                    {/* Elegant fade overlay at bottom */}
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-white via-white/80 to-transparent h-32 pointer-events-none z-10 flex items-end justify-center pb-6">
                      <p className="text-[8px] uppercase tracking-widest text-stone-500 font-bold bg-white/90 px-5 py-2 rounded-full shadow-sm backdrop-blur-md inline-flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-gold-400 animate-pulse" />
                        View on Map
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </section>

            {/* RSVP Section */}
            <section className="cv-auto py-24 md:py-36 bg-theme-900 text-white relative overflow-hidden flex flex-col items-center">
              {/* Opulent dark background */}
              <div className="absolute inset-0 opacity-10 paper-grain pointer-events-none" />
              <div className="absolute top-0 right-0 w-[60vw] h-[60vw] max-w-[800px] bg-theme-800 blur-[150px] rounded-full opacity-30 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-[60vw] h-[60vw] max-w-[800px] bg-theme-900 blur-[150px] rounded-full opacity-40 pointer-events-none" />

              <div className="container mx-auto px-4 max-w-2xl text-center relative z-10 w-full">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="flex flex-col items-center"
                >
                  <p className="text-[10px] md:text-[12px] uppercase tracking-[0.5em] md:tracking-[0.8em] text-gold-300 font-bold mb-6">Will You Join Us?</p>
                  <h2 className="font-playball text-[3.5rem] sm:text-[4rem] md:text-[5.5rem] text-white mb-6 drop-shadow-md">RSVP</h2>
                  <div className="flex items-center gap-4 justify-center w-full mb-8 opacity-60">
                    <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-gold-300" />
                    <div className="w-1.5 h-1.5 rotate-45 bg-gold-300" />
                    <div className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-gold-300" />
                  </div>
                  <p className="text-stone-300 text-[15px] md:text-base max-w-md mx-auto leading-relaxed mb-16 tracking-wide font-light">
                    We would be absolutely thrilled to celebrate with you. Kindly let us know if you can join us.
                  </p>

                  {/* Premium RSVP Form */}
                  <div className="w-full bg-white/5 backdrop-blur-md p-6 sm:p-8 md:p-12 rounded-[2rem] border border-white/10 shadow-[0_20px_50px_-10px_rgba(0,0,0,0.5)]">
                    <form className="space-y-8 text-left" onSubmit={handleRsvp}>
                      <div className="space-y-3">
                        <label htmlFor="rsvp-name" className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] font-bold text-theme-200 ml-2">Full Name</label>
                        <input
                          id="rsvp-name"
                          type="text"
                          required
                          maxLength={120}
                          value={rsvpData.name}
                          onChange={(e) => setRsvpData({ ...rsvpData, name: e.target.value })}
                          placeholder="Your Name"
                          className="w-full bg-transparent border-b border-white/20 px-2 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-gold-300 transition-colors font-cinzel text-[19px] md:text-xl tracking-wide"
                        />
                      </div>

                      <div className="space-y-3">
                        <label htmlFor="rsvp-phone" className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] font-bold text-theme-200 ml-2">Phone (Optional)</label>
                        <input
                          id="rsvp-phone"
                          type="tel"
                          maxLength={30}
                          value={rsvpData.phone}
                          onChange={(e) => setRsvpData({ ...rsvpData, phone: e.target.value })}
                          placeholder="07X XXX XXXX"
                          className="w-full bg-transparent border-b border-white/20 px-2 py-3 text-white placeholder:text-white/30 focus:outline-none focus:border-gold-300 transition-colors font-cinzel text-[19px] md:text-xl tracking-wide"
                        />
                      </div>

                      <div className="space-y-3">
                        <label htmlFor="rsvp-guests" className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] font-bold text-theme-200 ml-2">Attendance</label>
                        <div className="relative">
                          <select
                            id="rsvp-guests"
                            value={rsvpData.attendance}
                            onChange={(e) => setRsvpData({ ...rsvpData, attendance: e.target.value })}
                            className="w-full bg-transparent border-b border-white/20 px-2 py-3 text-white focus:outline-none focus:border-gold-300 transition-colors font-cinzel text-[19px] md:text-xl tracking-wide appearance-none cursor-pointer"
                          >
                            <option value="1" className="bg-theme-900 text-white">Attending · 1 Guest</option>
                            <option value="2" className="bg-theme-900 text-white">Attending · 2 Guests</option>
                            <option value="3" className="bg-theme-900 text-white">Attending · 3 Guests</option>
                            <option value="4" className="bg-theme-900 text-white">Attending · 4 Guests</option>
                            <option value="5" className="bg-theme-900 text-white">Attending · 5 Guests</option>
                            <option value="0" className="bg-theme-900 text-gold-300">Regretfully Decline</option>
                          </select>
                          <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                            <div className="w-2 h-2 border-r border-b border-gold-300 rotate-45 transform -translate-y-[25%]" />
                          </div>
                        </div>
                      </div>

                      <div className="pt-10 space-y-4">
                        <button
                          type="submit"
                          disabled={submitting === "rsvp"}
                          className="w-full bg-gradient-to-r from-gold-300 via-gold-200 to-gold-300 text-theme-900 py-5 rounded-full font-bold uppercase tracking-[0.3em] text-[10px] md:text-sm hover:bg-white hover:shadow-[0_0_30px_rgba(255,255,255,0.2)] disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 group inline-flex justify-center items-center gap-4"
                        >
                          {submitting === "rsvp" ? "Sending..." : rsvpStatus === "success" ? "Thank You!" : "Send RSVP"}
                        </button>
                        {rsvpStatus === "success" && (
                          <p className="text-center text-gold-200 text-sm tracking-wide">Thank you! Your RSVP has been received.</p>
                        )}
                        {rsvpStatus === "error" && (
                          <p className="text-center text-red-300 text-sm tracking-wide">Sorry, something went wrong. Please try again.</p>
                        )}
                      </div>
                    </form>
                  </div>
                </motion.div>
              </div>
            </section>

            {/* Wishing Section and Footer Wrapper */}
            <div className="relative bg-[#FFFFFF]">
              <div className="absolute inset-0 opacity-[0.03] paper-grain pointer-events-none" />

              <section className="cv-auto py-24 md:py-36 relative flex flex-col items-center overflow-hidden">

                <div className="container mx-auto px-4 max-w-4xl text-center relative z-10 w-full">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    className="flex flex-col items-center"
                  >
                    <div className="w-full max-w-2xl flex flex-col items-center">
                      <p className="text-[10px] md:text-[12px] uppercase tracking-[0.5em] md:tracking-[0.6em] text-gold-500 font-bold mb-4">Share Your Blessings</p>
                      <h2 className="font-playball text-[3rem] md:text-[4.5rem] text-theme-900 leading-none drop-shadow-sm">Send Your Wishes</h2>
                      <div className="flex items-center gap-4 justify-center w-full mt-6 mb-6 opacity-70">
                        <div className="h-px w-16 md:w-24 bg-gradient-to-r from-transparent to-gold-400" />
                        <div className="w-1.5 h-1.5 rotate-45 bg-gold-400" />
                        <div className="h-px w-16 md:w-24 bg-gradient-to-l from-transparent to-gold-400" />
                      </div>
                      <p className="text-stone-500 text-[15px] md:text-base max-w-md mx-auto leading-relaxed mb-10 tracking-wide font-light">
                        Leave a few loving words for {WEDDING.brideName} &amp; {WEDDING.groomName}. Your wishes will be shared privately with the couple.
                      </p>

                      <form
                        onSubmit={handleWish}
                        className="w-full bg-white p-6 sm:p-8 md:p-10 rounded-[2rem] border border-theme-100 shadow-[0_25px_60px_-20px_rgba(29,68,48,0.25)] space-y-7 text-left relative"
                      >
                        <div className="absolute inset-2 rounded-[1.6rem] border border-gold-200/60 pointer-events-none" />
                        <div className="space-y-2 relative">
                          <label htmlFor="wish-name" className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] font-bold text-theme-600 ml-2">Your Name</label>
                          <input
                            id="wish-name"
                            type="text"
                            required
                            maxLength={120}
                            value={wishData.name}
                            onChange={(e) => setWishData({ ...wishData, name: e.target.value })}
                            placeholder="Your Name"
                            className="w-full bg-transparent border-b border-theme-200 px-2 py-3 text-stone-800 placeholder:text-stone-300 focus:outline-none focus:border-gold-400 transition-colors font-cinzel text-[18px] md:text-xl tracking-wide"
                          />
                        </div>
                        <div className="space-y-2 relative">
                          <label htmlFor="wish-message" className="text-[8px] md:text-[10px] uppercase tracking-[0.3em] font-bold text-theme-600 ml-2">Your Wish</label>
                          <textarea
                            id="wish-message"
                            required
                            rows={4}
                            maxLength={1000}
                            value={wishData.message}
                            onChange={(e) => setWishData({ ...wishData, message: e.target.value })}
                            placeholder="Write your wishes for the couple..."
                            className="w-full resize-none bg-theme-50/50 border border-theme-200 rounded-2xl px-4 py-3 text-stone-800 placeholder:text-stone-300 focus:outline-none focus:border-gold-400 transition-colors font-serif italic text-[18px] md:text-xl leading-relaxed"
                          />
                        </div>
                        <div className="relative space-y-3">
                          <button
                            type="submit"
                            disabled={submitting === "wish"}
                            className="w-full bg-theme-800 text-white border border-gold-400 py-4 md:py-5 rounded-full font-bold uppercase tracking-[0.3em] text-[10px] md:text-xs hover:bg-theme-900 hover:shadow-xl hover:shadow-theme-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 inline-flex justify-center items-center gap-3"
                          >
                            <Heart className="w-4 h-4" />
                            {submitting === "wish" ? "Sending..." : wishStatus === "success" ? "Wish Sent!" : "Send Wishes"}
                          </button>
                          {wishStatus === "success" && (
                            <p className="text-center text-theme-600 text-sm tracking-wide">Thank you for your lovely wishes!</p>
                          )}
                          {wishStatus === "error" && (
                            <p className="text-center text-red-500 text-sm tracking-wide">Sorry, something went wrong. Please try again.</p>
                          )}
                        </div>
                      </form>
                    </div>

                    <div className="mt-12 md:mt-24 space-y-6 flex flex-col items-center relative w-full">
                      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 font-playball text-[22vw] md:text-[220px] text-theme-100/40 whitespace-nowrap pointer-events-none z-0 select-none">
                        Thank You
                      </div>
                      <p className="text-[9px] md:text-[11px] uppercase tracking-[0.8em] text-theme-600 font-bold relative z-10 bg-[#FFFFFF] px-6 py-2 rounded-full border border-theme-100/50 shadow-sm">With Love</p>
                      <h3 className="font-playball text-[3.2rem] sm:text-6xl md:text-8xl text-theme-900 relative z-10 drop-shadow-sm px-4 pt-4 leading-none">{WEDDING.brideName} & {WEDDING.groomName}</h3>
                    </div>
                  </motion.div>
                </div>
              </section>

              {/* Footer */}
              <footer className="py-20 border-t border-theme-200/30 text-center relative z-10 space-y-6">
                <p className="text-[9px] md:text-[11px] uppercase tracking-[0.5em] text-stone-500 font-bold">
                  © {WEDDING.date.getFullYear()} {WEDDING.brideName} & {WEDDING.groomName}. All rights reserved.
                </p>

                <div className="flex flex-col items-center gap-2 pt-8">
                  <a
                    href="https://wa.me/94707819074"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex flex-col items-center"
                  >
                    <span className="text-[8px] md:text-[10px] uppercase tracking-[0.4em] text-stone-400 font-bold group-hover:text-theme-600 transition-colors">
                      Design by
                    </span>
                    <span className="font-playball text-[25px] md:text-3xl text-theme-800 group-hover:scale-110 transition-transform duration-500">
                      invitemint
                    </span>
                    <span className="text-[9px] md:text-[11px] tracking-[0.2em] text-stone-400 font-medium mt-1">
                      +94 70 781 9074
                    </span>
                    <div className="w-8 h-px bg-gold-400 group-hover:w-20 transition-all duration-500 mt-2" />
                  </a>
                </div>
              </footer>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes spin-slow-very {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow linear infinite;
        }
        .animate-spin-slow-very {
          animation: spin-slow-very linear infinite;
        }
        ::-webkit-scrollbar {
          width: 8px;
        }
        ::-webkit-scrollbar-track {
          background: #FFFFFF;
        }
        ::-webkit-scrollbar-thumb {
          background: #8dbda0;
          border-radius: 10px;
        }
      `}} />
    </main>
  );
}
