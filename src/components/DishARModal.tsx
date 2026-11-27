import { createElement, useEffect, useRef, useState, useCallback } from 'react';
import {
  X,
  Box,
  Camera,
  RotateCcw,
  Sparkles,
  Move,
  Check,
  Download,
  Share2,
} from 'lucide-react';
import '@google/model-viewer';
import type { Dish } from '../data/menuData';
import type { Language } from '../data/translations';
import { startUniversalAR, UniversalARSession } from '../lib/universalAR';

interface DishARModalProps {
  dish: Dish | null;
  lang: Language;
  onClose: () => void;
  onAddToCart?: (dish: Dish) => void;
}

const COPY = {
  es: {
    title: 'Experiencia 3D y Realidad Aumentada',
    subtitle: 'Francook Cocina & Focaccería',
    arBtn: 'Ver en tu mesa (AR)',
    studioBtn: 'Estudio 3D (360°)',
    hint: 'Desliza para girar el plato · Pellizca para acercar.',
    aimHint: 'Apunta la cámara hacia tu mesa o superficie plana',
    placeBtn: 'Colocar plato en la mesa',
    placedHint: '¡Plato servido! Arrastra para mover · 2 dedos para rotar o cambiar tamaño',
    repositionBtn: 'Reubicar plato',
    takePhotoBtn: 'Tomar foto',
    photoSaved: '¡Foto guardada!',
    orderDish: 'Agregar al pedido',
    cameraErrorTitle: 'Acceso a la cámara necesario',
    cameraErrorDesc: 'Para proyectar el plato en tu mesa, permite el acceso a la cámara en tu navegador.',
    close: 'Cerrar',
    loadingModel: 'Cargando plato artesanal...',
  },
  en: {
    title: '3D & Augmented Reality Experience',
    subtitle: 'Francook Cocina & Focacceria',
    arBtn: 'View on your table (AR)',
    studioBtn: '3D Studio (360°)',
    hint: 'Swipe to rotate · Pinch to zoom.',
    aimHint: 'Point your camera at your table or flat surface',
    placeBtn: 'Place dish on table',
    placedHint: 'Dish served! Drag to move · 2 fingers to rotate or resize',
    repositionBtn: 'Reposition dish',
    takePhotoBtn: 'Take photo',
    photoSaved: 'Photo saved!',
    orderDish: 'Add to order',
    cameraErrorTitle: 'Camera access required',
    cameraErrorDesc: 'To project the dish onto your table, allow camera permissions in your browser.',
    close: 'Close',
    loadingModel: 'Loading artisanal dish...',
  },
} as const;

type ModalMode = 'studio' | 'universal-ar';

export function DishARModal({ dish, lang, onClose, onAddToCart }: DishARModalProps) {
  const [mode, setMode] = useState<ModalMode>('studio');
  const [isPlaced, setIsPlaced] = useState(false);
  const [isLoadingAR, setIsLoadingAR] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [photoToast, setPhotoToast] = useState(false);

  const arContainerRef = useRef<HTMLDivElement>(null);
  const arSessionRef = useRef<UniversalARSession | null>(null);
  const viewerRef = useRef<any>(null);

  const c = COPY[lang];
  const name = dish ? (lang === 'en' ? dish.nameEn : dish.name) : '';

  // Close with Escape key & lock body scroll
  useEffect(() => {
    if (!dish) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [dish, onClose]);

  // Clean up AR session when modal closes or unmounts
  const cleanupARSession = useCallback(() => {
    if (arSessionRef.current) {
      arSessionRef.current.destroy();
      arSessionRef.current = null;
    }
    setIsPlaced(false);
    setIsLoadingAR(false);
    setCameraError(null);
  }, []);

  useEffect(() => {
    if (!dish) {
      cleanupARSession();
      setMode('studio');
    }
  }, [dish, cleanupARSession]);

  // Start Universal Table AR
  const launchUniversalAR = async () => {
    if (!dish?.model3d || !arContainerRef.current) return;
    cleanupARSession();
    setMode('universal-ar');
    setIsLoadingAR(true);
    setCameraError(null);

    try {
      const session = await startUniversalAR(
        arContainerRef.current,
        dish.model3d,
        (state) => {
          setIsPlaced(state.placed);
          setIsLoadingAR(state.loading);
          if (state.error) {
            setCameraError(state.error);
          }
        },
      );
      arSessionRef.current = session;
    } catch {
      setCameraError('permission_denied');
      setIsLoadingAR(false);
    }
  };

  const handleCloseAR = () => {
    cleanupARSession();
    setMode('studio');
  };

  const handlePlaceDish = () => {
    if (arSessionRef.current) {
      arSessionRef.current.placeDish();
      setIsPlaced(true);
    }
  };

  const handleRepositionDish = () => {
    if (arSessionRef.current) {
      arSessionRef.current.repositionDish();
      setIsPlaced(false);
    }
  };

  const handleTakeSnapshot = async () => {
    if (!arSessionRef.current) return;
    const dataUrl = await arSessionRef.current.takeSnapshot();
    if (!dataUrl) return;

    // Create download link or trigger share
    const link = document.createElement('a');
    link.href = dataUrl;
    link.download = `francook-${dish?.id || 'plato'}-en-mi-mesa.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();

    setPhotoToast(true);
    setTimeout(() => setPhotoToast(false), 3000);
  };

  if (!dish || !dish.model3d) return null;

  /* ══════════════════════════════════════════════════
     UNIVERSAL CAMERA AR MODE (RUNS ON ALL PHONES & BROWSERS)
     ══════════════════════════════════════════════════ */
  if (mode === 'universal-ar') {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`${c.title} — ${name}`}
        className="fixed inset-0 z-[100] bg-black select-none overflow-hidden"
      >
        {/* AR Container: Video background + Three.js canvas */}
        <div ref={arContainerRef} className="absolute inset-0 w-full h-full overflow-hidden" />

        {/* Top Header Bar */}
        <div className="absolute top-0 inset-x-0 z-30 p-4 pt-safe flex items-center justify-between bg-gradient-to-b from-black/70 via-black/30 to-transparent">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#1B2F19]/90 backdrop-blur-md flex items-center justify-center border border-white/20 shadow-md">
              <Sparkles className="w-4 h-4 text-[#ECE8D9]" />
            </div>
            <div>
              <p className="text-[11px] tracking-wide uppercase text-white/70 font-semibold">
                {dish.prepNote || 'Masa madre 48h'}
              </p>
              <h3 className="text-white font-display text-base font-bold drop-shadow leading-tight">
                {name}
              </h3>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCloseAR}
            aria-label={c.close}
            className="w-10 h-10 rounded-full bg-black/50 text-white backdrop-blur-md flex items-center justify-center hover:bg-black/80 transition-colors cursor-pointer border border-white/20 shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Loading Indicator */}
        {isLoadingAR && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm gap-3">
            <div className="w-12 h-12 rounded-full border-3 border-white/20 border-t-[#ECE8D9] animate-spin" />
            <p className="text-sm font-medium text-white/90">{c.loadingModel}</p>
          </div>
        )}

        {/* Camera Permission Denied Error Card */}
        {cameraError && (
          <div className="absolute inset-0 z-40 flex items-center justify-center p-6 bg-black/85 backdrop-blur-md">
            <div className="max-w-sm w-full bg-[#F6F5F0] rounded-3xl p-6 text-center shadow-2xl flex flex-col items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center">
                <Camera className="w-7 h-7" />
              </div>
              <div>
                <h4 className="font-display font-bold text-lg text-[#1B2F19]">{c.cameraErrorTitle}</h4>
                <p className="text-xs text-[#1B2F19]/75 mt-1.5 leading-relaxed">{c.cameraErrorDesc}</p>
              </div>
              <button
                type="button"
                onClick={handleCloseAR}
                className="w-full py-3 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-semibold shadow hover:bg-[#2A4727] transition-colors"
              >
                {c.studioBtn}
              </button>
            </div>
          </div>
        )}

        {/* Toast for snapshot saved */}
        {photoToast && (
          <div className="absolute top-20 inset-x-0 z-30 flex justify-center px-4 animate-bounce">
            <div className="bg-[#1B2F19] text-[#F6F5F0] text-xs font-semibold px-4 py-2.5 rounded-full shadow-2xl flex items-center gap-2 border border-white/20">
              <Check className="w-4 h-4 text-emerald-400" />
              {c.photoSaved}
            </div>
          </div>
        )}

        {/* Bottom Interactive HUD Overlay */}
        <div className="absolute bottom-0 inset-x-0 z-30 p-5 pb-safe flex flex-col items-center gap-3 bg-gradient-to-t from-black/85 via-black/40 to-transparent">
          {/* Status Instruction Badge */}
          <div className="px-4 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-xs font-medium text-center shadow-lg flex items-center gap-2">
            {!isPlaced ? (
              <>
                <Move className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                <span>{c.aimHint}</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                <span>{c.placedHint}</span>
              </>
            )}
          </div>

          {/* Action Buttons Bar */}
          <div className="w-full max-w-sm flex items-center gap-2.5 justify-center">
            {!isPlaced ? (
              <button
                type="button"
                id="btn-place-dish-table"
                onClick={handlePlaceDish}
                className="flex-1 py-3.5 px-6 rounded-full bg-[#ECE8D9] text-[#1B2F19] text-sm font-bold shadow-xl hover:bg-white active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#1B2F19]/20"
              >
                <Sparkles className="w-4 h-4 text-[#D35230]" />
                {c.placeBtn}
              </button>
            ) : (
              <>
                {/* Reposition Dish */}
                <button
                  type="button"
                  onClick={handleRepositionDish}
                  className="p-3.5 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/25 hover:bg-black/80 transition-colors shadow-lg cursor-pointer"
                  title={c.repositionBtn}
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Take Photo */}
                <button
                  type="button"
                  onClick={handleTakeSnapshot}
                  className="flex-1 py-3.5 px-4 rounded-full bg-[#ECE8D9] text-[#1B2F19] text-sm font-bold shadow-xl hover:bg-white active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer border border-[#1B2F19]/20"
                >
                  <Camera className="w-4 h-4 text-[#1B2F19]" />
                  {c.takePhotoBtn}
                </button>

                {/* Add to Cart if callback provided */}
                {onAddToCart && (
                  <button
                    type="button"
                    onClick={() => {
                      onAddToCart(dish);
                      onClose();
                    }}
                    className="py-3.5 px-5 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-bold shadow-xl hover:bg-[#2A4727] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/20"
                  >
                    {c.orderDish}
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  /* ══════════════════════════════════════════════════
     STUDIO 3D VIEWER (TURNTABLE / DETAIL INSPECTION)
     ══════════════════════════════════════════════════ */
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${c.title} — ${name}`}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl max-h-[92dvh] bg-[#F6F5F0] rounded-3xl overflow-hidden shadow-2xl flex flex-col border border-[#1B2F19]/10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-2 shrink-0">
          <div>
            <span className="text-[11px] font-semibold tracking-wider uppercase text-[#D35230]">
              {c.subtitle}
            </span>
            <h3 className="font-display text-2xl font-bold text-[#1B2F19] leading-tight">
              {name}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={c.close}
            className="w-10 h-10 rounded-full bg-[#ECE8D9] text-[#1B2F19] flex items-center justify-center hover:bg-[#1B2F19] hover:text-[#F6F5F0] transition-colors cursor-pointer shadow-sm"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* 3D Model-Viewer Studio Container */}
        <div className="flex-1 min-h-[280px] max-h-[420px] relative flex items-center justify-center bg-gradient-to-b from-transparent via-[#ECE8D9]/40 to-[#ECE8D9]/70 rounded-2xl mx-4 my-2 overflow-hidden border border-[#1B2F19]/10 shadow-inner">
          {createElement('model-viewer', {
            ref: viewerRef,
            id: 'dish-studio-viewer',
            src: dish.model3d,
            alt: name,
            'camera-controls': true,
            'auto-rotate': true,
            'auto-rotate-delay': '800',
            'rotation-per-second': '15deg',
            'shadow-intensity': '1.3',
            'shadow-softness': '0.9',
            'camera-orbit': '0deg 68deg 105%',
            'min-camera-orbit': 'auto 40deg 70%',
            'max-camera-orbit': 'auto 85deg 160%',
            'touch-action': 'pan-y',
            exposure: '1.1',
            style: {
              width: '100%',
              height: '100%',
              minHeight: '280px',
              background: 'transparent',
              '--progress-bar-color': '#1B2F19',
            },
          })}

          <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/70 backdrop-blur-md text-[11px] font-medium text-[#1B2F19] border border-black/5 flex items-center gap-1.5 shadow-sm">
            <Sparkles className="w-3 h-3 text-[#D35230]" />
            <span>3D Interactivo</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="shrink-0 px-6 pb-6 pt-2 flex flex-col items-center gap-3">
          {/* Primary Action: Universal Table AR */}
          <button
            type="button"
            id="btn-launch-table-ar"
            onClick={launchUniversalAR}
            className="w-full py-3.5 px-6 rounded-full bg-[#1B2F19] text-[#F6F5F0] text-sm font-bold shadow-xl hover:bg-[#2A4727] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer border border-[#1B2F19]"
          >
            <Camera className="w-4 h-4 text-[#ECE8D9]" />
            <span>{c.arBtn}</span>
          </button>

          <p className="text-xs text-[#1B2F19]/60 text-center font-medium">
            {c.hint}
          </p>
        </div>
      </div>
    </div>
  );
}
