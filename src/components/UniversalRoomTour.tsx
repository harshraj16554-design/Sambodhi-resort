import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Camera,
  ChevronLeft,
  ChevronRight,
  Compass,
  Droplets,
  Image as ImageIcon,
  Loader2,
  Maximize2,
  Minimize2,
  Move,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  UNIVERSAL_TOUR_CATEGORIES,
  getUniversalTourCategory,
  type UniversalTourGalleryPhoto,
  type UniversalTourHotspot,
  type UniversalTourViewpoint,
} from '../data/universalTourRegistry';
import {
  buildPanoramaTexture,
  clampNumber,
  computePanoramaBasis,
  decodeBlobToImage,
  fetchImageElementWithProgress,
  projectSphericalPointToScreen,
  renderEquirectangularFrame,
  selectResponsivePanoramaUrl,
  shortestAngleDelta,
  type DecodedPanoramaTexture,
} from '../utils/panorama2DEngine';

export interface UniversalRoomTourProps {
  initialCategorySlug?: string;
  initialVariantId?: string;
  /** When true (on /stay), displays the 5-category selector bar inside the tour. */
  allowCategorySwitch?: boolean;
  onCategoryChange?: (slug: string) => void;
  onVariantChange?: (variantId: string) => void;
  onCheckAvailability: (roomLabel: string) => void;
  onClose?: () => void;
}

type SensitivityLevel = 'gentle' | 'balanced' | 'responsive';

const SENSITIVITY_MULTIPLIERS: Record<SensitivityLevel, { label: string; factor: number }> = {
  gentle: { label: 'Gentle', factor: 0.65 },
  balanced: { label: 'Balanced', factor: 1.0 },
  responsive: { label: 'Responsive', factor: 1.45 },
};

const SENSITIVITY_ORDER: SensitivityLevel[] = ['gentle', 'balanced', 'responsive'];

export function UniversalRoomTour({
  initialCategorySlug = 'honeymoon-cottage',
  initialVariantId,
  allowCategorySwitch = false,
  onCategoryChange,
  onVariantChange,
  onCheckAvailability,
  onClose,
}: UniversalRoomTourProps) {
  const [categorySlug, setCategorySlug] = useState<string>(initialCategorySlug);
  const category = useMemo(() => getUniversalTourCategory(categorySlug), [categorySlug]);

  const [variantId, setVariantId] = useState<string>(() => {
    const cat = getUniversalTourCategory(initialCategorySlug);
    if (initialVariantId && cat.variants.some((v) => v.id === initialVariantId)) {
      return initialVariantId;
    }
    return cat.variants[0].id;
  });

  const activeVariant = useMemo(
    () => category.variants.find((v) => v.id === variantId) ?? category.variants[0],
    [category, variantId]
  );

  const visibleViewpoints = useMemo(
    () => category.viewpoints.filter((vp) => activeVariant.hasDipPool !== false || !vp.dipPoolOnly),
    [category, activeVariant.hasDipPool]
  );

  const visibleHotspots = useMemo(
    () => category.hotspots.filter((hs) => activeVariant.hasDipPool !== false || !hs.dipPoolOnly),
    [category, activeVariant.hasDipPool]
  );

  const visibleGalleryPhotos: UniversalTourGalleryPhoto[] = useMemo(() => {
    const filtered = category.galleryPhotos.filter(
      (photo) => !photo.variantIds || photo.variantIds.includes(activeVariant.id)
    );
    return filtered.length > 0 ? filtered : category.galleryPhotos;
  }, [category.galleryPhotos, activeVariant.id]);

  const [viewpointId, setViewpointId] = useState<string>(activeVariant.defaultViewpointId);
  const activeViewpoint: UniversalTourViewpoint =
    visibleViewpoints.find((vp) => vp.id === viewpointId) ?? visibleViewpoints[0];

  const [historyIds, setHistoryIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState<number | null>(null);
  const [panoError, setPanoError] = useState<string | null>(null);

  // Per-viewpoint local 2:1 panorama preview support (so owners can test genuine 2:1 files live)
  const [localPanoMap, setLocalPanoMap] = useState<
    Record<string, { fileName: string; texture: DecodedPanoramaTexture }>
  >({});
  const localPanoKey = `${category.slug}:${activeViewpoint.id}`;
  const activeLocalPano = localPanoMap[localPanoKey] ?? null;

  const hasVerifiedRemotePano = Boolean(
    activeViewpoint.isTrue360Capture && activeViewpoint.panorama?.src
  );
  const hasActive2D360Panorama = hasVerifiedRemotePano || Boolean(activeLocalPano);

  const [viewMode, setViewMode] = useState<'auto' | 'gallery'>('auto');
  const isShowingPanoramaCanvas = hasActive2D360Panorama && viewMode === 'auto';

  // Panorama interactive state
  const [fov, setFov] = useState(64);
  const [sensitivity, setSensitivity] = useState<SensitivityLevel>('balanced');
  const [autoRotate, setAutoRotate] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [activeHotspot, setActiveHotspot] = useState<UniversalTourHotspot | null>(null);
  const [hintDismissed, setHintDismissed] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  // Normal gallery state (when no genuine 2:1 panorama exists, or when user toggles Photos)
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [photoZoomed, setPhotoZoomed] = useState(false);

  // Sync external prop changes
  useEffect(() => {
    setCategorySlug(initialCategorySlug);
    const cat = getUniversalTourCategory(initialCategorySlug);
    const nextVariant =
      initialVariantId && cat.variants.some((v) => v.id === initialVariantId)
        ? cat.variants.find((v) => v.id === initialVariantId)!
        : cat.variants[0];
    setVariantId(nextVariant.id);
    setViewpointId(nextVariant.defaultViewpointId);
    setHistoryIds([]);
    setActiveHotspot(null);
    setViewMode('auto');
    setGalleryIdx(0);
    setPhotoZoomed(false);
    setPanoError(null);
  }, [initialCategorySlug, initialVariantId]);

  useEffect(() => {
    const coarse = window.matchMedia('(pointer: coarse)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    setIsTouchDevice(coarse.matches);
    setPrefersReducedMotion(reduced.matches);

    const onReducedChange = (e: MediaQueryListEvent) => {
      setPrefersReducedMotion(e.matches);
      if (e.matches) setAutoRotate(false);
    };
    reduced.addEventListener?.('change', onReducedChange);
    return () => reduced.removeEventListener?.('change', onReducedChange);
  }, []);

  // Keep Gol Building Standard variant free of dip-pool angle
  useEffect(() => {
    if (activeVariant.hasDipPool === false && viewpointId === 'dip-pool') {
      setViewpointId('main-room');
      setActiveHotspot(null);
    }
  }, [activeVariant.hasDipPool, viewpointId]);

  // Keep gallery index aligned when switching viewpoints in gallery mode
  useEffect(() => {
    if (activeViewpoint.thumbnailSrc) {
      const matchIdx = visibleGalleryPhotos.findIndex(
        (g) => g.src === activeViewpoint.thumbnailSrc
      );
      if (matchIdx >= 0) {
        setGalleryIdx(matchIdx);
      } else {
        setGalleryIdx(0);
      }
    } else {
      setGalleryIdx(0);
    }
    setPhotoZoomed(false);
  }, [activeViewpoint.id, activeViewpoint.thumbnailSrc, visibleGalleryPhotos]);

  // DOM & Engine Refs
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const hotspotDomRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const abortControllerRef = useRef<AbortController | null>(null);

  const textureRef = useRef<DecodedPanoramaTexture | null>(null);
  const imageDataCacheRef = useRef<ImageData | null>(null);
  const requestFrameRef = useRef<() => void>(() => {});

  const visibleHotspotsRef = useRef<UniversalTourHotspot[]>(visibleHotspots);
  visibleHotspotsRef.current = visibleHotspots;

  const targetFovRef = useRef(fov);
  targetFovRef.current = fov;

  const autoRotateRef = useRef(autoRotate && !prefersReducedMotion);
  autoRotateRef.current = autoRotate && !prefersReducedMotion;

  const sensitivityRef = useRef(SENSITIVITY_MULTIPLIERS[sensitivity].factor);
  sensitivityRef.current = SENSITIVITY_MULTIPLIERS[sensitivity].factor;

  const reducedMotionRef = useRef(prefersReducedMotion);
  reducedMotionRef.current = prefersReducedMotion;

  // Spherical 2D camera state (mutated inside rAF — zero React re-renders during drag)
  const initialYawRad = ((activeViewpoint.initialYawDeg ?? 0) * Math.PI) / 180;
  const initialPitchRad = ((activeViewpoint.initialPitchDeg ?? 0) * Math.PI) / 180;

  const cameraStateRef = useRef({
    yaw: initialYawRad,
    pitch: initialPitchRad,
    targetYaw: initialYawRad,
    targetPitch: initialPitchRad,
    velYaw: 0,
    velPitch: 0,
    goalYaw: initialYawRad,
    goalPitch: initialPitchRad,
    transitioning: false,
    smoothFov: 64,
    dragging: false,
    lastX: 0,
    lastY: 0,
    lastMoveTime: 0,
    needsRender: true,
    highQualityPassDone: false,
  });

  // Active pointer tracking for crisp 1-finger drag + 2-finger pinch zoom
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartFovRef = useRef<number>(64);

  const dismissHintAndPauseAuto = useCallback(() => {
    setHintDismissed(true);
    setAutoRotate((prev) => (prev ? false : prev));
  }, []);

  const handleSelectCategory = useCallback(
    (nextSlug: string) => {
      if (nextSlug === categorySlug) return;
      const nextCat = getUniversalTourCategory(nextSlug);
      setCategorySlug(nextSlug);
      setVariantId(nextCat.variants[0].id);
      setViewpointId(nextCat.variants[0].defaultViewpointId);
      setHistoryIds([]);
      setActiveHotspot(null);
      setViewMode('auto');
      setGalleryIdx(0);
      setPhotoZoomed(false);
      setPanoError(null);
      onCategoryChange?.(nextSlug);
      onVariantChange?.(nextCat.variants[0].id);
    },
    [categorySlug, onCategoryChange, onVariantChange]
  );

  const handleSelectVariant = useCallback(
    (nextVariantId: string) => {
      const found = category.variants.find((v) => v.id === nextVariantId);
      if (!found) return;
      setVariantId(found.id);
      setActiveHotspot(null);
      setPanoError(null);
      if (found.defaultViewpointId !== viewpointId) {
        setHistoryIds((prev) => [...prev.slice(-6), viewpointId]);
        setViewpointId(found.defaultViewpointId);
      }
      onVariantChange?.(found.id);
    },
    [category.variants, onVariantChange, viewpointId]
  );

  const navigateToViewpoint = useCallback(
    (nextId: string) => {
      if (nextId === viewpointId) return;
      setHistoryIds((prev) => [...prev.slice(-6), viewpointId]);
      setViewpointId(nextId);
      setActiveHotspot(null);
      setViewMode('auto');
      setPhotoZoomed(false);
      setPanoError(null);
    },
    [viewpointId]
  );

  const handlePreviousViewpoint = useCallback(() => {
    setHistoryIds((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setViewpointId(last);
      setActiveHotspot(null);
      return prev.slice(0, -1);
    });
  }, []);

  // Fullscreen sync
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  // ============================================================================
  // PROGRESSIVE REMOTE OR LOCAL 2:1 EQUIRECTANGULAR IMAGE LOADING
  // ============================================================================
  useEffect(() => {
    abortControllerRef.current?.abort();
    const ac = new AbortController();
    abortControllerRef.current = ac;

    // Reset orientation to active viewpoint defaults
    const nextYaw = ((activeViewpoint.initialYawDeg ?? 0) * Math.PI) / 180;
    const nextPitch = ((activeViewpoint.initialPitchDeg ?? 0) * Math.PI) / 180;
    const cam = cameraStateRef.current;
    cam.yaw = nextYaw;
    cam.pitch = nextPitch;
    cam.targetYaw = nextYaw;
    cam.targetPitch = nextPitch;
    cam.goalYaw = nextYaw;
    cam.goalPitch = nextPitch;
    cam.velYaw = 0;
    cam.velPitch = 0;
    cam.transitioning = false;
    cam.needsRender = true;
    cam.highQualityPassDone = false;

    if (activeLocalPano) {
      textureRef.current = activeLocalPano.texture;
      setLoading(false);
      setLoadProgress(100);
      requestFrameRef.current();
      return () => ac.abort();
    }

    if (!activeViewpoint.isTrue360Capture || !activeViewpoint.panorama?.src) {
      textureRef.current = null;
      setLoading(false);
      setLoadProgress(null);
      return () => ac.abort();
    }

    const sources = activeViewpoint.panorama;
    const isSmallScreen = window.innerWidth < 768;
    const fullUrl = selectResponsivePanoramaUrl(sources, isSmallScreen);

    const loadRemotePanorama = async () => {
      setLoading(true);
      setLoadProgress(null);
      setPanoError(null);
      try {
        // 1. Progressive preview image if supplied
        if (sources.previewSrc) {
          const prevImg = await fetchImageElementWithProgress(sources.previewSrc, ac.signal);
          if (ac.signal.aborted) return;
          const prevTex = buildPanoramaTexture(prevImg, 2048);
          if (prevTex.isValidEquirectangular) {
            textureRef.current = prevTex;
            cameraStateRef.current.needsRender = true;
            cameraStateRef.current.highQualityPassDone = false;
            requestFrameRef.current();
          }
        }

        // 2. High-res 2:1 equirectangular image (AVIF / WebP / JPEG)
        const fullImg = await fetchImageElementWithProgress(fullUrl, ac.signal, (pct) => {
          if (!ac.signal.aborted) setLoadProgress(pct);
        });
        if (ac.signal.aborted) return;

        const maxTexW = isSmallScreen ? 3072 : 4096;
        const fullTex = buildPanoramaTexture(fullImg, maxTexW);
        if (!fullTex.isValidEquirectangular) {
          setPanoError(
            'Configured panorama does not have a valid 2:1 equirectangular aspect ratio.'
          );
          textureRef.current = null;
        } else {
          textureRef.current = fullTex;
          cameraStateRef.current.needsRender = true;
          cameraStateRef.current.highQualityPassDone = false;
        }
        setLoading(false);
        setLoadProgress(100);
        requestFrameRef.current();
      } catch {
        if (!ac.signal.aborted) {
          setLoading(false);
          setPanoError('Unable to load the 360° room panorama right now.');
        }
      }
    };

    loadRemotePanorama();
    return () => ac.abort();
  }, [activeViewpoint, activeLocalPano]);

  // Handle testing a local 2:1 equirectangular file directly in the browser
  const handleLocalPanoramaUpload = useCallback(
    async (file: File | undefined) => {
      if (!file) return;
      setPanoError(null);
      setLoading(true);
      setLoadProgress(null);
      try {
        const img = await decodeBlobToImage(file);
        const maxW = window.innerWidth < 768 ? 3072 : 4096;
        const tex = buildPanoramaTexture(img, maxW);
        if (!tex.isValidEquirectangular) {
          const ratioStr = tex.aspectRatio > 0 ? tex.aspectRatio.toFixed(2) : 'unknown';
          setPanoError(
            `Selected image (${img.naturalWidth}×${img.naturalHeight}, ratio ${ratioStr}:1) is not a 2:1 equirectangular 360° photo. Standard photos are shown in the room gallery without stretching.`
          );
          setLoading(false);
          return;
        }
        setLocalPanoMap((prev) => ({
          ...prev,
          [localPanoKey]: { fileName: file.name, texture: tex },
        }));
        setViewMode('auto');
        setLoading(false);
        setLoadProgress(100);
      } catch {
        setLoading(false);
        setPanoError('Could not read the selected image file. Please try a JPG, WebP, or AVIF 2:1 panorama.');
      }
    },
    [localPanoKey]
  );

  const handleClearLocalPanorama = useCallback(() => {
    setLocalPanoMap((prev) => {
      const next = { ...prev };
      delete next[localPanoKey];
      return next;
    });
    setPanoError(null);
  }, [localPanoKey]);

  // ============================================================================
  // PURE 2D PHOTOGRAPHIC 360x180 PANORAMA ANIMATION LOOP (rAF + DELTA TIME)
  // ============================================================================
  useEffect(() => {
    if (!isShowingPanoramaCanvas) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let isDisposed = false;
    let rafId = 0;
    let lastTime = performance.now();

    const triggerFrame = () => {
      cameraStateRef.current.needsRender = true;
      cameraStateRef.current.highQualityPassDone = false;
    };
    requestFrameRef.current = triggerFrame;

    const maxPitch = (87.5 * Math.PI) / 180; // Full ~180° vertical (ceiling to floor)

    const tick = (now: number) => {
      if (isDisposed) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) * 0.001));
      lastTime = now;

      const cam = cameraStateRef.current;
      const tex = textureRef.current;

      // Viewport backing buffer sized cleanly for crisp 60fps 2D pixel projection
      const cssW = canvas.clientWidth || 960;
      const cssH = canvas.clientHeight || 560;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.35);
      const maxBufW = 1280;
      const scaleFactor = Math.min(dpr, maxBufW / Math.max(1, cssW));
      const bufW = Math.max(320, Math.round(cssW * scaleFactor));
      const bufH = Math.max(200, Math.round(cssH * scaleFactor));

      if (canvas.width !== bufW || canvas.height !== bufH) {
        canvas.width = bufW;
        canvas.height = bufH;
        imageDataCacheRef.current = ctx.createImageData(bufW, bufH);
        cam.needsRender = true;
        cam.highQualityPassDone = false;
      }

      if (!imageDataCacheRef.current) {
        imageDataCacheRef.current = ctx.createImageData(bufW, bufH);
      }

      // Smooth FOV zoom easing
      const fovDiff = targetFovRef.current - cam.smoothFov;
      if (Math.abs(fovDiff) > 0.04) {
        const kFov = reducedMotionRef.current ? 1 : 1 - Math.exp(-12 * dt);
        cam.smoothFov += fovDiff * kFov;
        cam.needsRender = true;
        cam.highQualityPassDone = false;
      } else if (cam.smoothFov !== targetFovRef.current) {
        cam.smoothFov = targetFovRef.current;
        cam.needsRender = true;
      }

      // Smooth viewpoint / Look-Up / Look-Down / Reset transitions
      if (cam.transitioning) {
        const kTrans = reducedMotionRef.current ? 1 : 1 - Math.exp(-8.5 * dt);
        const dYaw = shortestAngleDelta(cam.yaw, cam.goalYaw);
        const dPitch = cam.goalPitch - cam.pitch;
        cam.yaw += dYaw * kTrans;
        cam.pitch = clampNumber(cam.pitch + dPitch * kTrans, -maxPitch, maxPitch);
        cam.targetYaw = cam.yaw;
        cam.targetPitch = cam.pitch;
        cam.needsRender = true;
        cam.highQualityPassDone = false;

        if (Math.abs(dYaw) < 0.004 && Math.abs(dPitch) < 0.004) {
          cam.yaw = cam.goalYaw;
          cam.pitch = cam.goalPitch;
          cam.targetYaw = cam.yaw;
          cam.targetPitch = cam.pitch;
          cam.transitioning = false;
        }
      } else {
        // Inertial coasting after mouse/touch release
        if (!cam.dragging) {
          if (Math.abs(cam.velYaw) > 0.003 || Math.abs(cam.velPitch) > 0.003) {
            cam.targetYaw += cam.velYaw * dt;
            cam.targetPitch = clampNumber(cam.targetPitch + cam.velPitch * dt, -maxPitch, maxPitch);
            const decay = Math.exp(-5.4 * dt);
            cam.velYaw *= decay;
            cam.velPitch *= decay;
            cam.needsRender = true;
            cam.highQualityPassDone = false;
          } else {
            cam.velYaw = 0;
            cam.velPitch = 0;
            if (autoRotateRef.current) {
              cam.targetYaw += 0.14 * dt;
              cam.needsRender = true;
            }
          }
        }

        const followK = reducedMotionRef.current ? 1 : 1 - Math.exp(-18 * dt);
        const dy = cam.targetYaw - cam.yaw;
        const dp = cam.targetPitch - cam.pitch;
        if (Math.abs(dy) > 0.0005 || Math.abs(dp) > 0.0005) {
          cam.yaw += dy * followK;
          cam.pitch = clampNumber(cam.pitch + dp * followK, -maxPitch, maxPitch);
          cam.needsRender = true;
          cam.highQualityPassDone = false;
        }
      }

      // Render photographic 2D rectilinear slice when moving OR perform final crisp bilinear pass
      if (tex && (cam.needsRender || !cam.highQualityPassDone)) {
        const isMoving =
          cam.dragging ||
          cam.transitioning ||
          Math.abs(cam.velYaw) > 0.02 ||
          Math.abs(cam.velPitch) > 0.02;

        const useHighQuality = !isMoving;
        const basis = computePanoramaBasis(cam.yaw, cam.pitch);

        renderEquirectangularFrame(
          tex,
          imageDataCacheRef.current,
          basis,
          cam.smoothFov,
          useHighQuality
        );
        ctx.putImageData(imageDataCacheRef.current, 0, 0);

        // Update optional spherical hotspots directly on DOM (zero React re-renders!)
        for (const hs of visibleHotspotsRef.current) {
          const el = hotspotDomRefs.current[hs.id];
          if (!el) continue;
          const proj = projectSphericalPointToScreen(
            hs.yawDeg,
            hs.pitchDeg,
            basis,
            cam.smoothFov,
            cssW,
            cssH
          );
          if (!proj.visible || proj.x < -30 || proj.x > cssW + 30 || proj.y < -30 || proj.y > cssH + 30) {
            el.style.opacity = '0';
            el.style.pointerEvents = 'none';
          } else {
            el.style.transform = `translate3d(${proj.x}px, ${proj.y}px, 0) translate(-50%, -50%)`;
            el.style.opacity = '1';
            el.style.pointerEvents = 'auto';
          }
        }

        cam.needsRender = false;
        if (useHighQuality) {
          cam.highQualityPassDone = true;
        }
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    const onResize = () => {
      cameraStateRef.current.needsRender = true;
      cameraStateRef.current.highQualityPassDone = false;
    };
    window.addEventListener('resize', onResize);

    return () => {
      isDisposed = true;
      window.cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, [isShowingPanoramaCanvas]);

  // ============================================================================
  // POINTER / TOUCH / WHEEL HANDLERS FOR SMOOTH 2D 360° INTERACTION
  // ============================================================================
  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    dismissHintAndPauseAuto();
    e.currentTarget.setPointerCapture(e.pointerId);
    pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    const cam = cameraStateRef.current;
    if (pointersRef.current.size === 1) {
      cam.dragging = true;
      cam.transitioning = false;
      cam.velYaw = 0;
      cam.velPitch = 0;
      cam.lastX = e.clientX;
      cam.lastY = e.clientY;
      cam.lastMoveTime = performance.now();
      pinchStartDistRef.current = null;
    } else if (pointersRef.current.size === 2) {
      cam.dragging = false;
      const pts = Array.from(pointersRef.current.values()) as Array<{ x: number; y: number }>;
      pinchStartDistRef.current = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartFovRef.current = targetFovRef.current;
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (pointersRef.current.has(e.pointerId)) {
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch zoom on touch screens
    if (pointersRef.current.size === 2 && pinchStartDistRef.current) {
      const pts = Array.from(pointersRef.current.values()) as Array<{ x: number; y: number }>;
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      if (dist > 10) {
        const scale = pinchStartDistRef.current / dist;
        const nextFov = clampNumber(pinchStartFovRef.current * scale, 36, 86);
        setFov(nextFov);
        cameraStateRef.current.needsRender = true;
      }
      return;
    }

    const cam = cameraStateRef.current;
    if (!cam.dragging) return;

    const now = performance.now();
    const dx = e.clientX - cam.lastX;
    const dy = e.clientY - cam.lastY;
    const dtMove = Math.max(0.008, (now - cam.lastMoveTime) * 0.001);

    // Scale drag angle cleanly by FOV & sensitivity so zooming in feels precise
    const fovScale = cam.smoothFov / 64;
    const sens = sensitivityRef.current * fovScale;
    const dYaw = -dx * 0.0038 * sens;
    const dPitch = dy * 0.0034 * sens;

    const maxPitch = (87.5 * Math.PI) / 180;
    cam.targetYaw += dYaw;
    cam.targetPitch = clampNumber(cam.targetPitch + dPitch, -maxPitch, maxPitch);

    // Smooth exponential velocity blend for gentle inertia fling
    const instVelYaw = clampNumber(dYaw / dtMove, -6.5, 6.5);
    const instVelPitch = clampNumber(dPitch / dtMove, -4.5, 4.5);
    cam.velYaw = cam.velYaw * 0.45 + instVelYaw * 0.55;
    cam.velPitch = cam.velPitch * 0.45 + instVelPitch * 0.55;

    cam.lastX = e.clientX;
    cam.lastY = e.clientY;
    cam.lastMoveTime = now;
    cam.needsRender = true;
    cam.highQualityPassDone = false;
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
    if (pointersRef.current.size < 2) {
      pinchStartDistRef.current = null;
    }
    if (pointersRef.current.size === 0) {
      cameraStateRef.current.dragging = false;
    }
  };

  const handleCanvasWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    dismissHintAndPauseAuto();
    setFov((prev) => clampNumber(prev + e.deltaY * 0.032, 36, 86));
    cameraStateRef.current.needsRender = true;
  };

  // ============================================================================
  // CONTROL BAR ACTIONS (LOOK UP/DOWN, ZOOM, RESET, SENSITIVITY, FULLSCREEN)
  // ============================================================================
  const handleLookPitch = useCallback(
    (direction: 'ceiling' | 'floor') => {
      dismissHintAndPauseAuto();
      const cam = cameraStateRef.current;
      cam.goalYaw = cam.yaw;
      cam.goalPitch = direction === 'ceiling' ? (66 * Math.PI) / 180 : (-64 * Math.PI) / 180;
      cam.velYaw = 0;
      cam.velPitch = 0;
      cam.transitioning = true;
      cam.needsRender = true;
    },
    [dismissHintAndPauseAuto]
  );

  const handleResetView = useCallback(() => {
    dismissHintAndPauseAuto();
    setFov(64);
    setActiveHotspot(null);
    const cam = cameraStateRef.current;
    cam.goalYaw = ((activeViewpoint.initialYawDeg ?? 0) * Math.PI) / 180;
    cam.goalPitch = ((activeViewpoint.initialPitchDeg ?? 0) * Math.PI) / 180;
    cam.velYaw = 0;
    cam.velPitch = 0;
    cam.transitioning = true;
    cam.needsRender = true;
  }, [activeViewpoint, dismissHintAndPauseAuto]);

  const handleZoom = useCallback(
    (deltaFov: number) => {
      dismissHintAndPauseAuto();
      setFov((prev) => clampNumber(prev + deltaFov, 36, 86));
      cameraStateRef.current.needsRender = true;
    },
    [dismissHintAndPauseAuto]
  );

  const handleCycleSensitivity = useCallback(() => {
    setSensitivity((curr) => {
      const idx = SENSITIVITY_ORDER.indexOf(curr);
      return SENSITIVITY_ORDER[(idx + 1) % SENSITIVITY_ORDER.length];
    });
  }, []);

  const handleToggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen denial inside sandboxed iframe
    }
  }, []);

  const activeGalleryPhoto =
    visibleGalleryPhotos[galleryIdx] ?? visibleGalleryPhotos[0] ?? null;

  return (
    <div
      ref={containerRef}
      className="relative bg-[#101E19] border border-[#C6A66A]/35 text-[#F5F1E8] overflow-hidden select-none"
    >
      {/* Hidden local 2:1 equirectangular file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/webp,image/avif,image/png"
        className="hidden"
        onChange={(e) => {
          handleLocalPanoramaUpload(e.target.files?.[0]);
          e.currentTarget.value = '';
        }}
      />

      {/* TOP BAR */}
      <div className="bg-[#172B22] border-b border-[#C6A66A]/25 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
            <Compass className="w-3.5 h-3.5 shrink-0" />
            <span className="whitespace-nowrap">
              {hasActive2D360Panorama
                ? 'Photographic 360° Panorama'
                : 'Verified Room Gallery & 360° Slot'}
            </span>
          </div>
          <span className="hidden sm:inline text-[#C6A66A]/40">|</span>
          <h3 className="font-editorial text-xl sm:text-2xl text-[#F5F1E8] leading-none">
            {category.name}
          </h3>
          <span className="text-[11px] uppercase tracking-[0.16em] text-[#D9D0BD]/80 tabular-nums">
            · {category.startingRate}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {hasActive2D360Panorama && (
            <button
              type="button"
              onClick={() => setViewMode((m) => (m === 'auto' ? 'gallery' : 'auto'))}
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#101E19] border border-[#C6A66A]/40 text-[#F5F1E8] text-[10px] uppercase tracking-[0.16em] hover:border-[#C6A66A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImageIcon className="w-3.5 h-3.5 text-[#C6A66A]" />
              <span>{viewMode === 'auto' ? 'Room Photos' : 'Back to 360°'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onCheckAvailability(category.bookingRoomName)}
            className="hidden sm:inline-flex items-center gap-2 px-4 py-2 bg-[#C6A66A] text-[#101E19] text-[10px] font-semibold uppercase tracking-[0.18em] hover:bg-[#d7ba84] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>Check Availability</span>
          </button>

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#C6A66A]/40 text-[#F5F1E8] text-[10px] uppercase tracking-[0.18em] hover:border-[#C6A66A] hover:bg-[#101E19] transition-colors cursor-pointer whitespace-nowrap"
            >
              <X className="w-3.5 h-3.5" />
              <span>Exit Tour</span>
            </button>
          )}
        </div>
      </div>

      {/* CATEGORY & VARIANT SELECTOR STRIP */}
      <div className="bg-[#101E19] border-b border-[#C6A66A]/20 px-4 sm:px-6 py-3 space-y-2.5">
        {allowCategorySwitch && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9D0BD]/70 mr-1">
              Category:
            </span>
            {UNIVERSAL_TOUR_CATEGORIES.map((cat) => {
              const selected = cat.slug === category.slug;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => handleSelectCategory(cat.slug)}
                  className={`px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#C6A66A] text-[#101E19] border-[#C6A66A] font-semibold'
                      : 'bg-[#172B22] text-[#D9D0BD] border-[#C6A66A]/25 hover:border-[#C6A66A]/70'
                  }`}
                >
                  {cat.order} · {cat.name}
                </button>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] uppercase tracking-[0.2em] text-[#D9D0BD]/70 mr-1">
              {category.slug === 'gol-building' ? 'Unit Type:' : 'Configuration:'}
            </span>
            {category.variants.map((variant) => {
              const selected = variant.id === activeVariant.id;
              return (
                <button
                  key={variant.id}
                  type="button"
                  onClick={() => handleSelectVariant(variant.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-[10px] uppercase tracking-[0.15em] border transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'bg-[#344536] text-[#F5F1E8] border-[#C6A66A]'
                      : 'bg-[#172B22]/70 text-[#D9D0BD]/85 border-[#C6A66A]/20 hover:border-[#C6A66A]/55'
                  }`}
                >
                  {category.slug === 'gol-building' && variant.hasDipPool && (
                    <Droplets className="w-3 h-3 text-[#C6A66A]" />
                  )}
                  <span>{variant.label}</span>
                </button>
              );
            })}
          </div>

          <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66A]">
            {activeLocalPano
              ? `2:1 Panorama Preview · ${activeLocalPano.fileName}`
              : category.tourModeBadge}
          </p>
        </div>
      </div>

      {/* MAIN VIEWPORT STAGE */}
      <div
        className={`relative w-full ${
          isFullscreen ? 'h-[calc(100vh-210px)]' : 'h-[470px] sm:h-[560px] lg:h-[620px]'
        } bg-[#101E19] overflow-hidden`}
      >
        {/* MODE A: GENUINE 2:1 PHOTOGRAPHIC 360°x180° PANORAMA VIEWER */}
        {isShowingPanoramaCanvas ? (
          <>
            <canvas
              ref={canvasRef}
              onPointerDown={handleCanvasPointerDown}
              onPointerMove={handleCanvasPointerMove}
              onPointerUp={handleCanvasPointerUp}
              onPointerCancel={handleCanvasPointerUp}
              onWheel={handleCanvasWheel}
              className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none"
            />

            {/* Optional Spherical Photographic Hotspots */}
            {!loading && visibleHotspots.length > 0 && (
              <div className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                {visibleHotspots.map((hs) => {
                  const selected = activeHotspot?.id === hs.id;
                  return (
                    <button
                      key={hs.id}
                      ref={(el) => {
                        hotspotDomRefs.current[hs.id] = el;
                      }}
                      type="button"
                      onClick={() => {
                        dismissHintAndPauseAuto();
                        setActiveHotspot(selected ? null : hs);
                        if (hs.targetViewpointId) {
                          navigateToViewpoint(hs.targetViewpointId);
                        }
                      }}
                      style={{ opacity: 0, pointerEvents: 'none' }}
                      className={`absolute top-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-1.5 text-[10px] uppercase tracking-[0.14em] border transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#C6A66A] text-[#101E19] border-[#F5F1E8] font-semibold'
                          : 'bg-[#101E19]/92 text-[#F5F1E8] border-[#C6A66A]/70 hover:bg-[#172B22]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-[#C6A66A] shrink-0" />
                      <span className="whitespace-nowrap">{hs.label}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Top-left caption & local preview clear action */}
            <div className="pointer-events-none absolute top-4 left-4 right-4 sm:right-auto sm:max-w-sm z-10 space-y-2.5">
              <div className="pointer-events-auto bg-[#101E19]/92 border border-[#C6A66A]/35 p-3.5 sm:p-4 space-y-1.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                  {activeViewpoint.eyebrow}
                </p>
                <p className="font-editorial text-xl text-[#F5F1E8] leading-snug">
                  {activeViewpoint.label}
                </p>
                <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                  {activeViewpoint.caption}
                </p>
                {activeLocalPano && (
                  <div className="pt-2 flex flex-wrap items-center gap-2 border-t border-[#C6A66A]/20">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[10px] uppercase tracking-[0.16em] text-[#C6A66A] hover:underline cursor-pointer"
                    >
                      Replace 2:1 File
                    </button>
                    <span className="text-[#C6A66A]/40">·</span>
                    <button
                      type="button"
                      onClick={handleClearLocalPanorama}
                      className="text-[10px] uppercase tracking-[0.16em] text-[#D9D0BD] hover:text-[#F5F1E8] cursor-pointer"
                    >
                      Close Preview
                    </button>
                  </div>
                )}
              </div>

              {activeHotspot && (
                <div className="pointer-events-auto bg-[#172B22] border border-[#C6A66A] p-3.5 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66A] font-semibold">
                      {activeHotspot.label}
                    </p>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      aria-label="Close hotspot detail"
                      className="text-[#D9D0BD] hover:text-[#F5F1E8] cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[#F5F1E8] leading-relaxed">{activeHotspot.detail}</p>
                </div>
              )}
            </div>

            {/* Interaction Hint Overlay */}
            {!hintDismissed && !loading && (
              <div className="pointer-events-none absolute inset-x-0 bottom-20 z-10 flex justify-center px-4">
                <div className="pointer-events-auto bg-[#101E19]/95 border border-[#C6A66A]/65 px-4 py-2.5 flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-[#F5F1E8]">
                  <Move className="w-3.5 h-3.5 text-[#C6A66A] shrink-0" />
                  <span>
                    {isTouchDevice ? 'SWIPE TO LOOK AROUND' : 'DRAG TO EXPLORE THE ROOM'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setHintDismissed(true)}
                    aria-label="Dismiss hint"
                    className="text-[#C6A66A] hover:text-[#F5F1E8] cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Minimal Floating Control Bar (Zero backdrop-blur over active canvas) */}
            <div className="absolute bottom-3.5 left-3.5 right-3.5 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#101E19]/94 border border-[#C6A66A]/35 p-1.5">
                {historyIds.length > 0 && (
                  <button
                    type="button"
                    onClick={handlePreviousViewpoint}
                    title="Previous Angle"
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[#F5F1E8] hover:bg-[#172B22] cursor-pointer whitespace-nowrap"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 text-[#C6A66A]" />
                    <span className="hidden sm:inline">Back</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleLookPitch('ceiling')}
                  title="Look Up Toward Ceiling"
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD] hover:text-[#F5F1E8] hover:bg-[#172B22] cursor-pointer whitespace-nowrap"
                >
                  <ArrowUp className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span>Look Up</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleLookPitch('floor')}
                  title="Look Down Toward Floor"
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD] hover:text-[#F5F1E8] hover:bg-[#172B22] cursor-pointer whitespace-nowrap"
                >
                  <ArrowDown className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span>Look Down</span>
                </button>
              </div>

              <div className="pointer-events-auto flex flex-wrap items-center gap-1 bg-[#101E19]/94 border border-[#C6A66A]/35 p-1.5">
                <button
                  type="button"
                  onClick={() => handleZoom(-8)}
                  title="Zoom In"
                  aria-label="Zoom In"
                  className="p-2 text-[#F5F1E8] hover:text-[#C6A66A] hover:bg-[#172B22] cursor-pointer"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleZoom(8)}
                  title="Zoom Out"
                  aria-label="Zoom Out"
                  className="p-2 text-[#F5F1E8] hover:text-[#C6A66A] hover:bg-[#172B22] cursor-pointer"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={handleCycleSensitivity}
                  title="Adjust Drag Sensitivity"
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD] hover:text-[#F5F1E8] hover:bg-[#172B22] cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span className="hidden md:inline">
                    Drag: {SENSITIVITY_MULTIPLIERS[sensitivity].label}
                  </span>
                </button>

                {!prefersReducedMotion && (
                  <button
                    type="button"
                    onClick={() => setAutoRotate((v) => !v)}
                    title={autoRotate ? 'Pause Auto Rotate' : 'Auto Rotate'}
                    className={`inline-flex items-center gap-1.5 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] cursor-pointer whitespace-nowrap ${
                      autoRotate
                        ? 'bg-[#C6A66A] text-[#101E19] font-semibold'
                        : 'text-[#D9D0BD] hover:text-[#F5F1E8] hover:bg-[#172B22]'
                    }`}
                  >
                    {autoRotate ? (
                      <Pause className="w-3.5 h-3.5" />
                    ) : (
                      <Play className="w-3.5 h-3.5" />
                    )}
                    <span className="hidden md:inline">Auto Rotate</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleResetView}
                  title="Reset View"
                  className="inline-flex items-center gap-1 px-2.5 py-2 text-[10px] uppercase tracking-[0.14em] text-[#D9D0BD] hover:text-[#F5F1E8] hover:bg-[#172B22] cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5 text-[#C6A66A]" />
                  <span className="hidden md:inline">Reset</span>
                </button>

                <button
                  type="button"
                  onClick={handleToggleFullscreen}
                  title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                  aria-label="Toggle Fullscreen"
                  className="p-2 text-[#F5F1E8] hover:text-[#C6A66A] hover:bg-[#172B22] cursor-pointer"
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </>
        ) : (
          /* MODE B: VERIFIED ROOM GALLERY + HONEST 2:1 EQUIRECTANGULAR UPLOAD-READY SLOT */
          <div className="absolute inset-0 bg-[#101E19] flex flex-col p-4 sm:p-6 gap-4">
            <div className="relative flex-1 min-h-0 border border-[#C6A66A]/30 bg-[#172B22] overflow-hidden flex items-center justify-center">
              {activeGalleryPhoto?.src ? (
                <>
                  <img
                    src={activeGalleryPhoto.src}
                    alt={activeGalleryPhoto.alt}
                    onClick={() => setPhotoZoomed((z) => !z)}
                    className={`w-full h-full object-cover transition-transform duration-500 cursor-zoom-in ${
                      photoZoomed ? 'scale-125 cursor-zoom-out' : 'scale-100'
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101E19]/85 via-transparent to-transparent" />
                </>
              ) : (
                <div className="max-w-lg text-center px-6 py-8 space-y-3">
                  <Camera className="w-8 h-8 text-[#C6A66A] mx-auto" />
                  <p className="text-[10px] uppercase tracking-[0.22em] text-[#C6A66A]">
                    {category.name} · Photography Slot
                  </p>
                  <p className="font-editorial text-2xl sm:text-3xl text-[#F5F1E8]">
                    {activeGalleryPhoto?.title ?? `${category.name} Photograph Pending Upload`}
                  </p>
                  <p className="text-xs sm:text-sm text-[#D9D0BD]/85 leading-relaxed">
                    {activeGalleryPhoto?.caption ??
                      'Authentic category photographs have not yet been supplied — photos from other categories are never substituted.'}
                  </p>
                </div>
              )}

              {/* Photo Zoom Toggle + Prev/Next Controls on Verified Room Photos */}
              {activeGalleryPhoto?.src && (
                <div className="absolute top-3.5 right-3.5 flex items-center gap-2 z-10">
                  <button
                    type="button"
                    onClick={() => setPhotoZoomed((z) => !z)}
                    aria-label={photoZoomed ? 'Zoom Out Photo' : 'Zoom In Photo'}
                    className="px-3 py-2 bg-[#101E19]/92 border border-[#C6A66A]/45 text-[10px] uppercase tracking-[0.16em] text-[#F5F1E8] hover:border-[#C6A66A] inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {photoZoomed ? (
                      <>
                        <ZoomOut className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>Fit Frame</span>
                      </>
                    ) : (
                      <>
                        <ZoomIn className="w-3.5 h-3.5 text-[#C6A66A]" />
                        <span>Inspect Detail</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={handleToggleFullscreen}
                    aria-label="Toggle Fullscreen"
                    className="p-2 bg-[#101E19]/92 border border-[#C6A66A]/45 text-[#F5F1E8] hover:border-[#C6A66A] cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              )}

              {/* Photo caption & gallery pager */}
              <div className="absolute bottom-3.5 left-4 right-4 flex flex-wrap items-end justify-between gap-4 z-10">
                <div className="bg-[#101E19]/92 border border-[#C6A66A]/30 px-4 py-2.5 max-w-xl">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#C6A66A]">
                    {activeViewpoint.eyebrow}
                  </p>
                  <p className="font-editorial text-xl text-[#F5F1E8] leading-snug">
                    {activeGalleryPhoto?.title ?? activeViewpoint.label}
                  </p>
                  <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                    {activeGalleryPhoto?.caption ?? activeViewpoint.caption}
                  </p>
                </div>

                {visibleGalleryPhotos.length > 1 && (
                  <div className="flex items-center gap-2 bg-[#101E19]/92 border border-[#C6A66A]/35 p-1.5 shrink-0">
                    <button
                      type="button"
                      aria-label="Previous room photo"
                      onClick={() => {
                        setPhotoZoomed(false);
                        setGalleryIdx(
                          (i) => (i - 1 + visibleGalleryPhotos.length) % visibleGalleryPhotos.length
                        );
                      }}
                      className="w-9 h-9 border border-[#C6A66A]/35 inline-flex items-center justify-center hover:border-[#C6A66A] cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="text-[11px] tabular-nums px-1.5">
                      {galleryIdx + 1} / {visibleGalleryPhotos.length}
                    </span>
                    <button
                      type="button"
                      aria-label="Next room photo"
                      onClick={() => {
                        setPhotoZoomed(false);
                        setGalleryIdx((i) => (i + 1) % visibleGalleryPhotos.length);
                      }}
                      className="w-9 h-9 border border-[#C6A66A]/35 inline-flex items-center justify-center hover:border-[#C6A66A] cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Honest 2:1 Equirectangular Panorama Upload-Ready Banner */}
            <div className="bg-[#172B22] border border-[#C6A66A]/35 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5">
                <p className="text-[10px] uppercase tracking-[0.2em] text-[#C6A66A]">
                  360° Equirectangular Capture · Pending Upload ({activeViewpoint.label})
                </p>
                <p className="text-xs text-[#D9D0BD]/85 leading-relaxed">
                  {activeViewpoint.uploadSlotNote ??
                    'Regular room photos are displayed faithfully without 3D distortion. Drop a verified 2:1 equirectangular capture to activate full 360° × 180° room exploration.'}
                </p>
                {panoError && (
                  <p className="text-xs text-[#e8b88a] pt-1">{panoError}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 border border-[#C6A66A]/55 bg-[#101E19] text-[#F5F1E8] text-[10px] uppercase tracking-[0.16em] hover:bg-[#C6A66A] hover:text-[#101E19] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Preview Local 2:1 Panorama</span>
              </button>
            </div>
          </div>
        )}

        {/* HONEST PROGRESSIVE LOADING OVERLAY */}
        {loading && (
          <div className="absolute inset-0 z-30 bg-[#101E19]/92 flex flex-col items-center justify-center gap-3 px-6 text-center">
            <Loader2 className="w-7 h-7 text-[#C6A66A] animate-spin" />
            <p className="text-xs uppercase tracking-[0.22em] text-[#D9D0BD]">
              {loadProgress !== null
                ? `Loading 360° Room Panorama · ${loadProgress}%`
                : `Preparing ${activeViewpoint.label}...`}
            </p>
          </div>
        )}
      </div>

      {/* BOTTOM VIEWPOINT THUMBNAIL STRIP & BOOKING ACTION */}
      <div className="bg-[#172B22] border-t border-[#C6A66A]/25 px-4 sm:px-6 py-4 space-y-4">
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {visibleViewpoints.map((vp, idx) => {
            const active = vp.id === activeViewpoint.id;
            const vpHasLocal = Boolean(localPanoMap[`${category.slug}:${vp.id}`]);
            const is360Ready = Boolean(vp.isTrue360Capture && vp.panorama?.src) || vpHasLocal;
            return (
              <button
                key={vp.id}
                type="button"
                onClick={() => navigateToViewpoint(vp.id)}
                className={`group shrink-0 flex items-center gap-3 pr-4 border text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#101E19] border-[#C6A66A] text-[#F5F1E8]'
                    : 'bg-[#101E19]/55 border-[#C6A66A]/20 text-[#D9D0BD] hover:border-[#C6A66A]/65'
                }`}
              >
                <div className="w-16 h-12 shrink-0 bg-[#101E19] border-r border-[#C6A66A]/20 overflow-hidden flex items-center justify-center">
                  {vp.thumbnailSrc ? (
                    <img
                      src={vp.thumbnailSrc}
                      alt={vp.thumbnailAlt}
                      loading="lazy"
                      className="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition-opacity"
                    />
                  ) : (
                    <Camera className="w-4 h-4 text-[#C6A66A]/80" />
                  )}
                </div>
                <div className="py-1.5">
                  <p className="text-[9px] uppercase tracking-[0.18em] text-[#C6A66A] tabular-nums">
                    0{idx + 1} · {is360Ready ? '360° Panorama' : vp.thumbnailSrc ? 'Room Photo' : 'Upload Slot'}
                  </p>
                  <p className="text-xs font-medium whitespace-nowrap">{vp.label}</p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="pt-2 border-t border-[#C6A66A]/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#D9D0BD]/85">
          <div className="space-y-0.5">
            <p className="text-[#F5F1E8] font-medium">
              {activeVariant.label} · {activeVariant.occupancyLabel}
            </p>
            <p className="text-[11px] text-[#D9D0BD]/75">{activeVariant.description}</p>
          </div>

          <button
            type="button"
            onClick={() => onCheckAvailability(category.bookingRoomName)}
            className="sm:hidden w-full py-3 bg-[#C6A66A] text-[#101E19] text-[11px] font-semibold uppercase tracking-[0.18em] cursor-pointer"
          >
            Check Availability
          </button>
        </div>
      </div>
    </div>
  );
}
