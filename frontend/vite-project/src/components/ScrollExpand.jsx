import { useCallback, useEffect, useRef } from 'react';
import './ScrollExpand.css';

/**
 * ScrollExpand — scroll-driven media reveal component from React Bits.
 *
 * The frame starts as a small rounded inset box and smoothly expands
 * to full-bleed as the user scrolls, zooming the media back to 1x
 * and fading in any overlay children.
 *
 * Supports both a self-contained scroller (default) and
 * window-scroll driven mode via useWindowScroll.
 */

/* ── Utility: clamp a number between a and b ── */
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

/* ── Utility: smooth easing (smoothstep) for natural transitions ── */
const smoothstep = (edge0, edge1, x) => {
  const t = clamp((x - edge0) / (edge1 - edge0 || 1e-6), 0, 1);
  return t * t * (3 - 2 * t);
};

const ScrollExpand = ({
  src = '',
  mediaType = 'image',     // 'image' | 'video'
  poster = '',             // Video poster frame URL
  alt = '',                // Image alt text
  title = '',              // Title shown over the resting frame, lifts on scroll
  scrollHint = '',         // Small cue below frame that fades on first scroll
  startWidth = 42,         // Resting frame width (% of stage)
  startHeight = 58,        // Resting frame height (% of stage)
  startRadius = 24,        // Resting corner radius (px)
  endRadius = 0,           // Expanded corner radius (px)
  mediaZoom = 1.35,        // Media zoom at rest, eases back to 1 when expanded
  scrollDistance = 1.2,    // Expansion scroll length (× stage height)
  holdDistance = 0.35,     // Extra scroll the frame stays pinned at full-bleed
  smoothing = 0.1,         // Follow time in seconds (0 = instant lock to scroll)
  overlayScrim = 0.45,     // Dark gradient opacity over the media when expanded
  useWindowScroll = false, // Drive from window scroll instead of own scroller
  enabled = true,          // Master enable/disable toggle
  children,                // Content that fades in over media at full bleed
  className = '',
  style,
  ...rest
}) => {
  /* Refs for all DOM nodes — avoids prop-closure staleness in the RAF loop */
  const rootRef    = useRef(null);
  const trackRef   = useRef(null);
  const stageRef   = useRef(null);
  const frameRef   = useRef(null);
  const mediaRef   = useRef(null);
  const titleRef   = useRef(null);
  const overlayRef = useRef(null);
  const scrimRef   = useRef(null);
  const hintRef    = useRef(null);

  /* Always-current prop snapshot so the RAF loop reads live values */
  const propsRef = useRef({});
  propsRef.current = {
    startWidth, startHeight, startRadius, endRadius,
    mediaZoom, scrollDistance, holdDistance, smoothing,
    overlayScrim, useWindowScroll, enabled
  };

  /* ── Apply visual state for a given progress value 0…1 ── */
  const applyProgress = useCallback(p => {
    const frame = frameRef.current;
    const media = mediaRef.current;
    if (!frame || !media) return;
    const c = propsRef.current;

    /* Smoothstep easing on the raw progress */
    const e = smoothstep(0, 1, p);

    /* Clip-path: frame expands from startWidth/Height to 100% */
    const w  = c.startWidth  + (100 - c.startWidth)  * e;
    const h  = c.startHeight + (100 - c.startHeight) * e;
    const ix = Math.max(0, (100 - w) / 2);
    const iy = Math.max(0, (100 - h) / 2);
    const r  = c.startRadius + (c.endRadius - c.startRadius) * e;
    frame.style.clipPath = `inset(${iy}% ${ix}% ${iy}% ${ix}% round ${r}px)`;

    /* Media scale: zoomed at rest → 1x when fully expanded */
    media.style.transform = `scale(${c.mediaZoom + (1 - c.mediaZoom) * e})`;

    /* Scrim: fades in as media fills the frame */
    if (scrimRef.current) scrimRef.current.style.opacity = `${c.overlayScrim * e}`;

    /* Title: fades out and lifts away as frame opens */
    if (titleRef.current) {
      const out = smoothstep(0.4, 0.88, p);
      titleRef.current.style.opacity  = `${1 - out}`;
      titleRef.current.style.transform = `translate3d(0, ${-28 * out}px, 0) scale(${1 + 0.06 * out})`;
    }

    /* Scroll hint: disappears immediately on first scroll movement */
    if (hintRef.current) {
      const gone = smoothstep(0, 0.12, p);
      hintRef.current.style.opacity  = `${1 - gone}`;
      hintRef.current.style.transform = `translate3d(0, ${8 * gone}px, 0)`;
    }

    /* Overlay children: fade in only when frame is nearly full-bleed */
    if (overlayRef.current) {
      const inn = smoothstep(0.68, 1, p);
      overlayRef.current.style.opacity  = `${inn}`;
      overlayRef.current.style.transform = `translate3d(0, ${18 * (1 - inn)}px, 0)`;
    }
  }, []);

  /* ── Main scroll-animation effect ── */
  useEffect(() => {
    const root  = rootRef.current;
    const track = trackRef.current;
    const stage = stageRef.current;
    if (!root || !track || !stage) return;

    /* Respect prefers-reduced-motion — skip smoothing if active */
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let raf     = 0;
    let current = 0;
    let target  = 0;
    let stageH  = 0;
    let running = false;

    /* Measure stage height and set track height for scroll travel */
    const measure = () => {
      const c = propsRef.current;
      stageH = c.useWindowScroll ? window.innerHeight : root.clientHeight;
      if (stageH <= 0) return;
      stage.style.height = `${stageH}px`;
      track.style.height = `${stageH * (1 + Math.max(0, c.scrollDistance) + Math.max(0, c.holdDistance))}px`;

      /* Responsive title font-size via CSS custom property */
      const w = root.clientWidth || stageH;
      stage.style.setProperty('--se-title-size', `${clamp(w * 0.075, 20, 84)}px`);
    };

    /* Read raw progress 0…1 from scroll position */
    const readProgress = () => {
      const c = propsRef.current;
      if (!c.enabled) return 1;
      const span = stageH * Math.max(0.01, c.scrollDistance);
      if (c.useWindowScroll) {
        const top = track.getBoundingClientRect().top;
        return clamp(-top / span, 0, 1);
      }
      return clamp(root.scrollTop / span, 0, 1);
    };

    /* RAF tick — exponential smoothing toward target */
    const tick = () => {
      const c = propsRef.current;
      const k = c.smoothing <= 0 ? 1 : 1 - Math.exp(-1 / (60 * c.smoothing));
      current += (target - current) * k;
      if (Math.abs(target - current) < 0.0004) {
        current = target;
        running = false;
      }
      applyProgress(current);
      raf = running ? requestAnimationFrame(tick) : 0;
    };

    /* Start the RAF loop if not already running */
    const kick = () => {
      if (running) return;
      running = true;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = readProgress();
      if (propsRef.current.smoothing <= 0 || reduceMotion) {
        current = target;
        applyProgress(current);
        return;
      }
      kick();
    };

    const onResize = () => {
      measure();
      target  = readProgress();
      current = target;
      applyProgress(current);
    };

    /* Initial measurement and state */
    measure();
    target  = readProgress();
    current = target;
    applyProgress(current);

    /* Attach scroll listener to window or the component's own scroller */
    const scroller = useWindowScroll ? window : root;
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);

    /* ResizeObserver handles container size changes */
    const ro = new ResizeObserver(onResize);
    ro.observe(root);

    return () => {
      if (raf) cancelAnimationFrame(raf);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      ro.disconnect();
    };
  }, [applyProgress, useWindowScroll]);

  /* ── Render the media element (image or video) ── */
  const media =
    mediaType === 'video' ? (
      <video
        ref={mediaRef}
        className="scroll-expand__media"
        src={src}
        poster={poster}
        autoPlay
        muted
        loop
        playsInline
      />
    ) : (
      <img ref={mediaRef} className="scroll-expand__media" src={src} alt={alt} draggable={false} />
    );

  return (
    <div
      ref={rootRef}
      className={`scroll-expand ${useWindowScroll ? '' : 'scroll-expand--scroller'} ${className}`.trim()}
      style={style}
      {...rest}
    >
      {/* Track: tall spacer that creates scroll travel room */}
      <div ref={trackRef} className="scroll-expand__track">
        {/* Stage: sticky viewport panel */}
        <div ref={stageRef} className="scroll-expand__stage">
          {/* Frame: clip-path driven expanding box */}
          <div ref={frameRef} className="scroll-expand__frame">
            {media}
            {/* Gradient scrim for text readability */}
            <div ref={scrimRef} className="scroll-expand__scrim" />
            {/* Overlay children — shown at full bleed */}
            {children ? (
              <div ref={overlayRef} className="scroll-expand__overlay">
                {children}
              </div>
            ) : null}
          </div>

          {/* Title at rest — lifts away on scroll */}
          {title ? (
            <div ref={titleRef} className="scroll-expand__title">
              {title}
            </div>
          ) : null}

          {/* Scroll hint cue */}
          {scrollHint ? (
            <div ref={hintRef} className="scroll-expand__hint">
              {scrollHint}
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default ScrollExpand;
