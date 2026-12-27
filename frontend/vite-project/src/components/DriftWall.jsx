import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import './DriftWall.css';

/**
 * DriftWall — React Bits animated 3-D tile grid component.
 *
 * Renders drifting columns of image tiles on a perspective plane.
 * Each column scrolls at a different speed; the whole plane tilts
 * subtly with the pointer. Hovering a tile lifts it toward the viewer.
 *
 * Props documented inline; full table in the integration request.
 */

/* ── Demo tiles used when no items prop is provided ── */
const DEFAULT_ITEMS = Array.from({ length: 15 }, (_, i) => {
  const ids = [1015, 1025, 1039, 1043, 1044, 1050, 1062, 1069, 1074, 1080, 1084, 106, 110, 133, 164];
  return {
    image: `https://picsum.photos/id/${ids[i % ids.length]}/600/400`,
    title: `Tile ${i + 1}`,
    href: undefined
  };
});

/* ── Detect reduced-motion preference ── */
const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ── Golden-ratio based per-column speed variance ── */
const columnFactor = (index, variance) => {
  const pseudo = ((index * 0.6180339887 + 0.35) % 1) * 2 - 1;
  return 1 + variance * pseudo;
};

const DriftWall = ({
  items         = DEFAULT_ITEMS, // { image, title?, href? }[]
  columns       = 5,             // number of vertical columns
  tileWidth     = 200,           // px
  tileHeight    = 132,           // px
  gap           = 18,            // px between tiles
  radius        = 14,            // corner radius px
  tilt          = 16,            // rotateX deg (pitch)
  turn          = -14,           // rotateY deg (yaw)
  roll          = 0,             // rotateZ deg (in-plane)
  perspective   = 1200,          // perspective distance px
  depth         = 120,           // translateZ depth px (negative = behind viewer)
  speed         = 42,            // px/s base drift speed
  direction     = 'up',          // 'up' | 'down' — columns alternate
  variance      = 0.45,          // column speed variance 0–1
  parallax      = 0.6,           // pointer-follow tilt strength
  pauseOnHover  = false,         // pause whole wall on pointer-over
  lift          = 64,            // hovered tile z-lift px
  fade          = 0.6,           // edge dissolve strength 0–1
  dim           = 0.55,          // resting tile opacity
  grayscale     = false,         // desaturate tiles at rest
  overlayColor  = '#060010',     // resting colour tint
  className     = '',
  style
}) => {
  /* ── DOM refs for direct manipulation in RAF ── */
  const containerRef = useRef(null);
  const planeRef     = useRef(null);
  const trackRefs    = useRef([]);
  const rafRef       = useRef(null);

  /* ── Animation state (not React state — mutations via refs) ── */
  const offsetsRef        = useRef([]);
  const velocitiesRef     = useRef([]);
  const hoveredColRef     = useRef(-1);
  const wallHoveredRef    = useRef(false);
  const pointerRef        = useRef({ x: 0, y: 0 });
  const pointerDampedRef  = useRef({ x: 0, y: 0 });
  const lastTsRef         = useRef(null);

  /* ── React state only for tile-active class toggling ── */
  const [containerHeight, setContainerHeight] = useState(600);
  const [activeId, setActiveId]               = useState(null);
  const activeIdRef                           = useRef(null);
  const [reduced, setReduced]                 = useState(false);

  /* Detect and track prefers-reduced-motion */
  useEffect(() => {
    setReduced(prefersReducedMotion());
    const mq       = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = e => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  /* ── Distribute items round-robin across columns ── */
  const columnItems = useMemo(() => {
    const cols = Array.from({ length: columns }, () => []);
    items.forEach((item, i) => cols[i % columns].push(item));
    /* Ensure no column is empty */
    return cols.map(col => (col.length ? col : items.slice(0, 1)));
  }, [items, columns]);

  /* ── Calculate how many seamless copies each column needs ── */
  const columnMeta = useMemo(() => {
    const unit = tileHeight + gap;
    return columnItems.map(col => {
      const copyHeight = Math.max(unit, col.length * unit);
      /* Enough copies to fill the container height plus some overflow */
      const copies = Math.max(2, Math.ceil((containerHeight * 1.6) / copyHeight) + 1);
      return { copyHeight, copies };
    });
  }, [columnItems, tileHeight, gap, containerHeight]);

  /* Track container height changes with ResizeObserver */
  useLayoutEffect(() => {
    if (!containerRef.current) return;
    const ro = new ResizeObserver(([entry]) => {
      setContainerHeight(entry.contentRect.height || 600);
    });
    ro.observe(containerRef.current);
    return () => ro.disconnect();
  }, []);

  /* ── Per-column base velocities (direction + variance) ── */
  const baseVelocities = useMemo(() => {
    const dirSign = direction === 'up' ? 1 : -1;
    return columnItems.map((_, c) => {
      const altSign = c % 2 === 0 ? 1 : -1; // alternate column directions
      return speed * columnFactor(c, variance) * dirSign * altSign;
    });
  }, [columnItems, speed, direction, variance]);

  /* Initialise per-column offsets staggered so they don't all start at zero */
  useEffect(() => {
    offsetsRef.current    = columnMeta.map((meta, c) => meta.copyHeight * ((c * 0.37) % 1));
    velocitiesRef.current = columnItems.map(() => 0);
  }, [columnMeta, columnItems]);

  /* ── Apply plane tilt transform from pointer position ── */
  const applyPlaneTransform = useCallback(
    (px, py) => {
      const plane = planeRef.current;
      if (!plane) return;
      plane.style.transform =
        `translate(-50%, -50%) scale(1.18) ` +
        `rotateX(${tilt + py}deg) rotateY(${turn + px}deg) rotateZ(${roll}deg) ` +
        `translateZ(${-depth}px)`;
    },
    [tilt, turn, roll, depth]
  );

  /* ── Main RAF animation loop ── */
  useEffect(() => {
    const animate = ts => {
      /* Delta time clamped to avoid huge jumps after tab focus */
      if (lastTsRef.current === null) lastTsRef.current = ts;
      const dt = Math.min(0.05, Math.max(0, ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;

      /* Smooth pointer-follow tilt */
      const maxTilt = parallax * 8;
      const targetX = pointerRef.current.x * maxTilt;
      const targetY = -pointerRef.current.y * maxTilt;
      const damp    = 1 - Math.exp(-dt / 0.12);
      pointerDampedRef.current.x += (targetX - pointerDampedRef.current.x) * damp;
      pointerDampedRef.current.y += (targetY - pointerDampedRef.current.y) * damp;
      applyPlaneTransform(pointerDampedRef.current.x, pointerDampedRef.current.y);

      if (!reduced) {
        /* Drift each column */
        for (let c = 0; c < trackRefs.current.length; c++) {
          const meta   = columnMeta[c];
          if (!meta) continue;

          /* Pause: whole-wall-hover or per-column hover */
          const paused  = wallHoveredRef.current && pauseOnHover;
          const factor  = paused || hoveredColRef.current === c ? 0 : 1;
          const target  = baseVelocities[c] * factor;

          /* Exponential velocity ease to target */
          const ease    = 1 - Math.exp(-dt / (target === 0 ? 0.16 : 0.28));
          velocitiesRef.current[c] += (target - velocitiesRef.current[c]) * ease;

          /* Seamless wrap via modulo */
          let next = (offsetsRef.current[c] ?? 0) + velocitiesRef.current[c] * dt;
          next     = ((next % meta.copyHeight) + meta.copyHeight) % meta.copyHeight;
          offsetsRef.current[c] = next;

          const el = trackRefs.current[c];
          if (el) el.style.transform = `translate3d(0, ${-next}px, 0)`;
        }
      } else {
        /* Reduced motion: freeze at current offset */
        for (let c = 0; c < trackRefs.current.length; c++) {
          const el   = trackRefs.current[c];
          const meta = columnMeta[c];
          if (el && meta) el.style.transform = `translate3d(0, ${-(offsetsRef.current[c] ?? 0)}px, 0)`;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current  = null;
      lastTsRef.current = null;
    };
  }, [baseVelocities, columnMeta, pauseOnHover, parallax, reduced, applyPlaneTransform]);

  /* ── Hover activation helpers ── */
  const activate = useCallback((id, index) => {
    activeIdRef.current    = id;
    hoveredColRef.current  = index;
    setActiveId(id);
  }, []);

  const release = useCallback(() => {
    activeIdRef.current   = null;
    hoveredColRef.current = -1;
    setActiveId(null);
  }, []);

  /* Pointer move: update tilt + detect active tile via elementFromPoint */
  const handlePointerMove = useCallback(e => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;

    if (parallax > 0 && !reduced) {
      pointerRef.current = {
        x: (e.clientX - rect.left)  / rect.width  - 0.5,
        y: (e.clientY - rect.top)   / rect.height - 0.5
      };
    }

    const hit  = document.elementFromPoint(e.clientX, e.clientY);
    const tile = hit?.closest?.('[data-tile-id]');
    if (!tile) return;
    const id = tile.dataset.tileId;
    if (id === activeIdRef.current) return;
    activeIdRef.current   = id;
    hoveredColRef.current = Number(tile.dataset.col);
    setActiveId(id);
  }, [parallax, reduced]);

  const handlePointerLeaveWall = useCallback(() => {
    wallHoveredRef.current = false;
    pointerRef.current     = { x: 0, y: 0 };
    release();
  }, [release]);

  /* ── CSS custom properties passed as inline style ── */
  const cssVars = useMemo(() => ({
    '--dw-tile-w':   `${tileWidth}px`,
    '--dw-tile-h':   `${tileHeight}px`,
    '--dw-gap':      `${gap}px`,
    '--dw-radius':   `${radius}px`,
    '--dw-perspective': `${perspective}px`,
    '--dw-lift':     `${lift}px`,
    '--dw-dim':      dim,
    '--dw-gray':     grayscale ? 1 : 0,
    '--dw-overlay':  overlayColor,
    '--dw-edge':     `${Math.max(0, (1 - fade) * 100)}%`,
    ...style
  }), [tileWidth, tileHeight, gap, radius, perspective, lift, dim, grayscale, overlayColor, fade, style]);

  /* ── Render a single tile (as <a> if href, else <div>) ── */
  const renderTile = (item, id, colIndex) => {
    const inner = (
      <span className="drift-wall__inner">
        <img src={item.image} alt={item.title ?? ''} loading="lazy" decoding="async" draggable={false} />
        <span className="drift-wall__overlay" aria-hidden="true" />
      </span>
    );
    const commonProps = {
      className:      `drift-wall__tile${activeId === id ? ' is-active' : ''}`,
      'data-tile-id': id,
      'data-col':     colIndex,
      onFocus:        () => activate(id, colIndex),
      onBlur:         release
    };

    if (item.href) {
      return (
        <a key={id} href={item.href} target="_blank" rel="noreferrer noopener" {...commonProps}>
          {inner}
        </a>
      );
    }
    return (
      <div key={id} tabIndex={0} role="button" aria-label={item.title ?? 'tile'} {...commonProps}>
        {inner}
      </div>
    );
  };

  const rootClass = ['drift-wall', reduced ? 'drift-wall--reduced' : '', className].filter(Boolean).join(' ');

  return (
    <div
      ref={containerRef}
      className={rootClass}
      style={cssVars}
      onPointerMove={handlePointerMove}
      onPointerEnter={() => { wallHoveredRef.current = true; }}
      onPointerLeave={handlePointerLeaveWall}
      role="group"
      aria-label="Drifting wall of tiles"
    >
      {/* 3D perspective plane — all columns sit inside this */}
      <div ref={planeRef} className="drift-wall__plane">
        {columnItems.map((col, c) => {
          const meta   = columnMeta[c];
          const copies = Array.from({ length: meta.copies });
          return (
            <div className="drift-wall__col" key={`col-${c}`}>
              {/* Track: translated vertically in the RAF loop for seamless drift */}
              <div className="drift-wall__track" ref={el => (trackRefs.current[c] = el)}>
                {copies.map((_, copyIndex) =>
                  col.map((item, itemIndex) =>
                    renderTile(item, `${c}-${copyIndex}-${itemIndex}`, c)
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default DriftWall;
