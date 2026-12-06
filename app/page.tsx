"use client";

import { useState, useEffect, useCallback, useRef } from "react";

const TOTAL_SLIDES = 97;
const slides = Array.from({ length: TOTAL_SLIDES }, (_, i) =>
  `/slides/${String(i + 1).padStart(3, "0")}.webp`
);

export default function Portfolio() {
  const [loaded, setLoaded] = useState(0);
  const [ready, setReady] = useState(false);
  const [fadeOut, setFadeOut] = useState(false);
  const [current, setCurrent] = useState(0);
  const [mode, setMode] = useState<"slide" | "scroll">("slide");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showGuide, setShowGuide] = useState(true);

  const touchStartX = useRef(0);
  const touchStartY = useRef(0);
  const wheelLock = useRef(false);

  // Preload all images
  useEffect(() => {
    let count = 0;

    slides.forEach((src) => {
      const img = new Image();
      img.onload = () => {
        count++;
        setLoaded(count);
        if (count === TOTAL_SLIDES) {
          setTimeout(() => {
            setFadeOut(true);
            setTimeout(() => setReady(true), 500);
          }, 300);
        }
      };
      img.onerror = () => {
        count++;
        setLoaded(count);
      };
      img.src = src;
    });
  }, []);

  // Dismiss guide on first interaction
  const dismissGuide = useCallback(() => {
    if (showGuide) setShowGuide(false);
  }, [showGuide]);

  // Keyboard navigation
  const goTo = useCallback(
    (dir: "prev" | "next") => {
      dismissGuide();
      if (mode !== "slide") return;
      setCurrent((c) => {
        if (dir === "prev") return Math.max(0, c - 1);
        return Math.min(TOTAL_SLIDES - 1, c + 1);
      });
    },
    [mode]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (mode !== "slide") return;
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        goTo("prev");
      } else if (
        e.key === "ArrowRight" ||
        e.key === "ArrowDown" ||
        e.key === " "
      ) {
        e.preventDefault();
        goTo("next");
      } else if (e.key === "Home") {
        e.preventDefault();
        setCurrent(0);
      } else if (e.key === "End") {
        e.preventDefault();
        setCurrent(TOTAL_SLIDES - 1);
      } else if (e.key === "f" || e.key === "F") {
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [goTo, mode]);

  // Mouse wheel navigation
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (mode !== "slide") return;
      if (wheelLock.current) return;

      const threshold = 30;
      if (Math.abs(e.deltaY) < threshold) return;

      e.preventDefault();
      wheelLock.current = true;
      goTo(e.deltaY > 0 ? "next" : "prev");

      setTimeout(() => {
        wheelLock.current = false;
      }, 300);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, [goTo, mode]);

  // Touch handling for slide mode
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (mode !== "slide") return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 50) {
      goTo(dx > 0 ? "prev" : "next");
    }
  };

  // Fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", handler);
    return () => document.removeEventListener("fullscreenchange", handler);
  }, []);

  // Mode toggle
  const toggleMode = useCallback(() => {
    const next = mode === "slide" ? "scroll" : "slide";
    setMode(next);
    if (next === "scroll") {
      document.body.classList.add("scroll-mode");
    } else {
      document.body.classList.remove("scroll-mode");
      window.scrollTo(0, 0);
    }
  }, [mode]);

  // Loading screen
  if (!ready) {
    const percent = Math.round((loaded / TOTAL_SLIDES) * 100);
    return (
      <div className={`loading-screen ${fadeOut ? "fade-out" : ""}`}>
        <div className="loading-percent">{percent}%</div>
        <div className="loading-bar-track">
          <div
            className="loading-bar-fill"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    );
  }

  // Slide mode
  if (mode === "slide") {
    return (
      <div
        className="slide-container"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <div className="slide-wrapper">
          {slides.map((src, i) => (
            <img
              key={i}
              src={src}
              alt={`Slide ${i + 1}`}
              className={`slide-image ${i === current ? "active" : ""}`}
              draggable={false}
            />
          ))}
        </div>

        {/* Guide overlay */}
        {showGuide && (
          <div className="guide-overlay" onClick={dismissGuide}>
            <div className="guide-content">
              <div className="guide-mouse">
                <svg width="28" height="44" viewBox="0 0 28 44" fill="none">
                  <rect x="1" y="1" width="26" height="42" rx="13" stroke="rgba(255,255,255,0.7)" strokeWidth="1.5"/>
                  <rect className="guide-wheel" x="12" y="8" width="4" height="8" rx="2" fill="rgba(255,255,255,0.8)"/>
                </svg>
              </div>
              <span className="guide-text">스크롤이나 키보드 방향키를 눌러<br/>확인해보세요</span>
            </div>
          </div>
        )}

        {/* Desktop click areas */}
        <div className="touch-left" onClick={() => goTo("prev")} />
        <div className="touch-right" onClick={() => goTo("next")} />

        {/* Navigation arrows */}
        {current > 0 && (
          <button
            className="nav-arrow left"
            onClick={() => goTo("prev")}
            aria-label="Previous"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        {current < TOTAL_SLIDES - 1 && (
          <button
            className="nav-arrow right"
            onClick={() => goTo("next")}
            aria-label="Next"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 18l6-6-6-6" />
            </svg>
          </button>
        )}

        {/* Bottom controls */}
        <div className="controls-bar">
          <span className="page-indicator">
            {current + 1} / {TOTAL_SLIDES}
          </span>

          <button
            className="control-btn"
            onClick={toggleMode}
            title="스크롤 모드로 전환"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="18" height="18" rx="2" />
              <line x1="3" y1="9" x2="21" y2="9" />
              <line x1="3" y1="15" x2="21" y2="15" />
            </svg>
          </button>

          <button
            className="control-btn"
            onClick={toggleFullscreen}
            title="전체화면 (F)"
          >
            {isFullscreen ? (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
              </svg>
            ) : (
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
              </svg>
            )}
          </button>
        </div>

        {/* Progress bar */}
        <div className="slide-progress">
          <div
            className="slide-progress-fill"
            style={{ width: `${((current + 1) / TOTAL_SLIDES) * 100}%` }}
          />
        </div>
      </div>
    );
  }

  // Scroll mode
  return (
    <>
      <div className="scroll-top-bar">
        <button
          className="control-btn"
          onClick={toggleMode}
          title="슬라이드 모드로 전환"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <rect x="2" y="3" width="20" height="14" rx="2" />
            <line x1="8" y1="21" x2="16" y2="21" />
            <line x1="12" y1="17" x2="12" y2="21" />
          </svg>
        </button>
        <span className="page-indicator" style={{ fontSize: 12 }}>
          슬라이드 모드
        </span>
      </div>

      <div className="scroll-container">
        {slides.map((src, i) => (
          <img key={i} src={src} alt={`Page ${i + 1}`} draggable={false} />
        ))}
      </div>
    </>
  );
}
