import React, { useEffect, useRef, useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { DomainBlastCanvas, type ShatterRect } from './DomainBlastCanvas';

const REX_QUOTES = [
  'Brain buffering... checking the clouds.',
  'Built with frosted glass & live skies.',
  '100% real weather, 0% fake vibes.',
  'Tap Rex anytime for good weather luck!',
];

type DomainPhase = 'idle' | 'summon' | 'blast';

export const RexBadge: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [boops, setBoops] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [phase, setPhase] = useState<DomainPhase>('idle');
  const [blastOrigin, setBlastOrigin] = useState<{ x: number; y: number } | null>(null);
  const [shatterRect, setShatterRect] = useState<ShatterRect | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const pfpBtnRef = useRef<HTMLButtonElement>(null);
  const pillRef = useRef<HTMLButtonElement>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (phase !== 'idle') return;
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    return () => window.removeEventListener('pointerdown', onPointerDown);
  }, [open, phase]);

  const measureBlastOrigin = () => {
    const target = pfpBtnRef.current ?? pillRef.current;
    if (!target) return null;
    const rect = target.getBoundingClientRect();
    return {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
  };

  const measureShatterRect = (): ShatterRect | null => {
    if (!popoverRef.current) return null;
    const rect = popoverRef.current.getBoundingClientRect();
    return {
      x: rect.left,
      y: rect.top,
      width: rect.width,
      height: rect.height,
    };
  };

  const triggerDomainExpansion = () => {
    clearTimers();
    setPhase('summon');

    const audio = new Audio('/rex-domain.mp3');
    audio.volume = 0.95;
    audioRef.current = audio;

    let blasted = false;
    const startBlastAndReset = () => {
      if (blasted) return;
      blasted = true;
      setBlastOrigin(measureBlastOrigin());
      setShatterRect(measureShatterRect());
      setPhase('blast');
      setOpen(false);

      const resetTimer = window.setTimeout(() => {
        setPhase('idle');
        setBoops(0);
        setBlastOrigin(null);
        setShatterRect(null);
      }, 2400);
      timersRef.current.push(resetTimer);
    };

    // Trigger blast right after the word "void" (~3.55s in rex-domain.mp3)
    audio.addEventListener('timeupdate', () => {
      if (!blasted && audio.currentTime >= 3.55) {
        startBlastAndReset();
      }
    });
    audio.addEventListener('ended', startBlastAndReset);

    audio.play().catch(() => {
      // Fallback timing if browser blocks audio
    });

    // Guaranteed fallback synced to ~3.7s if audio is blocked/muted
    const fallbackBlast = window.setTimeout(startBlastAndReset, 3700);
    timersRef.current.push(fallbackBlast);
  };

  const handleBoop = () => {
    if (phase !== 'idle') return;

    setSpinning(true);
    window.setTimeout(() => setSpinning(false), 620);

    const next = boops + 1;
    setBoops(next);

    if (next >= 10) {
      triggerDomainExpansion();
    }
  };

  const isDomainActive = phase !== 'idle';

  return (
    <>
      {phase === 'blast' && (
        <>
          <DomainBlastCanvas
            originX={blastOrigin?.x}
            originY={blastOrigin?.y}
            shatterRect={shatterRect}
          />
          <div className="domain-blast-overlay" aria-hidden="true">
            <div
              className="domain-blast-ring"
              style={
                blastOrigin
                  ? { top: `${blastOrigin.y - 30}px`, left: `${blastOrigin.x - 30}px`, right: 'auto' }
                  : undefined
              }
            />
          </div>
        </>
      )}

      <div ref={wrapRef} className="rex-corner-wrap">
        <button
          ref={pillRef}
          type="button"
          className={`rex-pill ${open ? 'rex-pill-active' : ''} ${phase === 'summon' ? 'rex-pill-domain' : ''}`}
          onClick={() => {
            if (isDomainActive) return;
            setOpen((prev) => !prev);
            handleBoop();
          }}
          aria-expanded={open}
          aria-label="Made by Rex"
        >
          <span className={`rex-avatar-frame ${phase === 'summon' ? 'rex-domain-aura' : ''}`}>
            <img
              src="/rex-avatar.jpg"
              alt="Rex"
              className={`rex-avatar ${spinning ? 'rex-avatar-boop' : ''}`}
            />
            {phase === 'summon' && (
              <img
                src="/rex-handsign.png"
                alt="Domain Expansion hand sign"
                className="rex-handsign-mini"
              />
            )}
          </span>
          <span className="rex-label">Made by Rex</span>
        </button>

        {open && phase !== 'blast' && (
          <div
            ref={popoverRef}
            className={`rex-popover glass-card ${phase === 'summon' ? 'rex-popover-summon' : ''}`}
            role="dialog"
            aria-label="About Rex"
          >
            <div className="rex-pop-top">
              <button
                ref={pfpBtnRef}
                type="button"
                className={`rex-pop-avatar-btn ${phase === 'summon' ? 'rex-domain-aura-lg' : ''}`}
                onClick={handleBoop}
                disabled={isDomainActive}
                title="Tap Rex!"
              >
                <img
                  src="/rex-avatar.jpg"
                  alt="Rex"
                  className={`rex-pop-avatar ${spinning ? 'rex-avatar-boop' : ''}`}
                />
                {phase === 'summon' && (
                  <img
                    src="/rex-handsign.png"
                    alt="Domain Expansion hand sign"
                    className="rex-handsign-overlay"
                  />
                )}
              </button>
              <div className="rex-pop-info">
                <div className="rex-pop-title">
                  {phase === 'summon' ? 'Domain Expansion' : 'Made by Rex'}
                </div>
                <div className="rex-pop-quote">
                  {phase === 'summon'
                    ? 'Infinite skies expanding...'
                    : REX_QUOTES[boops % REX_QUOTES.length]}
                </div>
              </div>
              <button
                type="button"
                className="icon-btn rex-pop-close"
                onClick={() => {
                  if (!isDomainActive) setOpen(false);
                }}
                disabled={isDomainActive}
                aria-label="Close"
              >
                <X size={14} />
              </button>
            </div>

            <button
              type="button"
              className={`rex-boop-btn ${phase === 'summon' ? 'rex-boop-btn-domain' : ''}`}
              onClick={handleBoop}
              disabled={isDomainActive}
            >
              <Sparkles size={13} />
              <span>
                {phase === 'summon'
                  ? 'Domain Expanding... (10/10)'
                  : `Boop Rex (${boops}/10)`}
              </span>
            </button>
          </div>
        )}
      </div>
    </>
  );
};
