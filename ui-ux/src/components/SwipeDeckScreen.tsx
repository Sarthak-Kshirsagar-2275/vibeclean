import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  AnimatePresence,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from 'motion/react';
import {
  ArrowLeft,
  Check,
  Film,
  Heart,
  RotateCcw,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { formatStorage, type PhotoItem } from '../data/mockPhotos';
import { PhotoArtwork } from './PhotoArtwork';

export type SwipeDecision = 'kept' | 'favorited' | 'trashed';

interface SwipeDeckScreenProps {
  deck: PhotoItem[];
  trashedCount: number;
  trashedMb: number;
  keptCount: number;
  canUndo: boolean;
  activeAlbumTitle: string | null;
  onBack: () => void;
  onOpenTrash: () => void;
  onCommitSwipe: (photoId: string, decision: SwipeDecision) => void;
  onUndo: () => { photoId: string; decision: SwipeDecision } | null;
}

const SWIPE_THRESHOLD = 105;

export function SwipeDeckScreen({
  deck,
  trashedCount,
  trashedMb,
  keptCount,
  canUndo,
  activeAlbumTitle,
  onBack,
  onOpenTrash,
  onCommitSwipe,
  onUndo,
}: SwipeDeckScreenProps) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Proportional rotation and glowing KEEP / DELETE stamp opacities
  const rotate = useTransform(x, [-260, 0, 260], [-19, 0, 19]);
  const keepOpacity = useTransform(x, [24, SWIPE_THRESHOLD], [0, 1]);
  const keepScale = useTransform(x, [24, SWIPE_THRESHOLD], [0.82, 1.06]);
  const deleteOpacity = useTransform(x, [-SWIPE_THRESHOLD, -24], [1, 0]);
  const deleteScale = useTransform(x, [-SWIPE_THRESHOLD, -24], [1.06, 0.82]);

  // Subtle depth animation for the cards behind the top card
  const dragProgress = useTransform(x, [-180, 0, 180], [1, 0, 1]);
  const secondScale = useTransform(dragProgress, [0, 1], [0.94, 0.99]);
  const secondY = useTransform(dragProgress, [0, 1], [14, 2]);
  const thirdScale = useTransform(dragProgress, [0, 1], [0.88, 0.94]);
  const thirdY = useTransform(dragProgress, [0, 1], [28, 14]);

  const isAnimatingRef = useRef(false);
  const [favBurst, setFavBurst] = useState(false);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const visibleCards = deck.slice(0, 3);
  const topCard = visibleCards[0] ?? null;

  const showToast = useCallback((msg: string) => {
    setFeedbackToast(msg);
  }, []);

  useEffect(() => {
    if (!feedbackToast) return;
    const t = window.setTimeout(() => setFeedbackToast(null), 1500);
    return () => window.clearTimeout(t);
  }, [feedbackToast]);

  const flyCardOff = useCallback(
    async (decision: SwipeDecision) => {
      if (!topCard || isAnimatingRef.current) return;
      isAnimatingRef.current = true;

      if (decision === 'favorited') {
        setFavBurst(true);
        window.setTimeout(() => setFavBurst(false), 520);
      }

      const targetX = decision === 'trashed' ? -460 : 460;
      const targetY = decision === 'favorited' ? -60 : 24;

      await Promise.all([
        animate(x, targetX, {
          type: 'spring',
          stiffness: 240,
          damping: 22,
          velocity: decision === 'trashed' ? -600 : 600,
        }).finished,
        animate(y, targetY, {
          type: 'spring',
          stiffness: 240,
          damping: 24,
        }).finished,
      ]);

      onCommitSwipe(topCard.id, decision);
      x.set(0);
      y.set(0);
      isAnimatingRef.current = false;
    },
    [topCard, onCommitSwipe, x, y]
  );

  const triggerUndo = useCallback(async () => {
    if (!canUndo || isAnimatingRef.current) return;
    const undone = onUndo();
    if (!undone) return;

    isAnimatingRef.current = true;
    const startX = undone.decision === 'trashed' ? -360 : 360;
    x.set(startX);
    y.set(-28);
    showToast('Brought it back!');

    await Promise.all([
      animate(x, 0, { type: 'spring', stiffness: 320, damping: 24 }).finished,
      animate(y, 0, { type: 'spring', stiffness: 320, damping: 24 }).finished,
    ]);
    isAnimatingRef.current = false;
  }, [canUndo, onUndo, x, y, showToast]);

  const handleDragEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (!topCard || isAnimatingRef.current) return;
      const offsetX = info.offset.x;
      const velocityX = info.velocity.x;

      if (offsetX > SWIPE_THRESHOLD || velocityX > 480) {
        void flyCardOff('kept');
      } else if (offsetX < -SWIPE_THRESHOLD || velocityX < -480) {
        void flyCardOff('trashed');
      } else {
        animate(x, 0, { type: 'spring', stiffness: 420, damping: 24 });
        animate(y, 0, { type: 'spring', stiffness: 420, damping: 24 });
      }
    },
    [topCard, flyCardOff, x, y]
  );

  // Desktop keyboard shortcuts for rapid swipe testing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        void flyCardOff('trashed');
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        void flyCardOff('kept');
      } else if (e.key.toLowerCase() === 'f') {
        e.preventDefault();
        void flyCardOff('favorited');
      } else if (e.key.toLowerCase() === 'z') {
        e.preventDefault();
        void triggerUndo();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flyCardOff, triggerUndo]);

  return (
    <div className="relative flex flex-col h-full bg-[#0F0F14] text-[#F8F9FC] overflow-hidden select-none">
      {/* Top Bar */}
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onBack}
          aria-label="Back to Albums"
          className="w-11 h-11 rounded-full bg-[#1A1A24] border border-white/10 flex items-center justify-center text-white hover:border-white/25 transition-colors cursor-pointer shrink-0"
        >
          <ArrowLeft className="w-5 h-5" />
        </motion.button>

        <div className="flex items-center gap-1.5 min-w-0">
          <span className="px-3 py-1.5 rounded-full bg-[#1A1A24]/90 backdrop-blur-md border border-white/10 text-[11px] font-bold text-white whitespace-nowrap tabular-nums">
            {deck.length} left
          </span>
          <span className="px-3 py-1.5 rounded-full bg-[#1A1A24]/90 backdrop-blur-md border border-[#00E676]/25 text-[11px] font-bold font-mono text-[#00E676] whitespace-nowrap tabular-nums">
            {formatStorage(trashedMb)} freed
          </span>
        </div>

        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={onOpenTrash}
          aria-label="Open Trash Bin"
          className="relative w-11 h-11 rounded-full bg-[#1A1A24] border border-white/10 flex items-center justify-center cursor-pointer hover:border-[#FF3366]/50 transition-colors shrink-0"
        >
          <Trash2
            className={`w-5 h-5 transition-colors ${
              trashedCount > 0 ? 'text-[#FF3366]' : 'text-white/80'
            }`}
          />
          <AnimatePresence mode="popLayout">
            {trashedCount > 0 && (
              <motion.span
                key={trashedCount}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1.5 rounded-full bg-[#FF3366] text-white text-[10px] font-extrabold flex items-center justify-center tabular-nums shadow-[0_4px_12px_rgba(255,51,102,0.65)]"
              >
                {trashedCount}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Subtle Album Subtitle */}
      {activeAlbumTitle && topCard && (
        <div className="px-5 pb-1 text-center">
          <span className="text-[11px] font-semibold text-[#A0A3B8]">
            Cleaning <span className="text-white">{activeAlbumTitle}</span>
          </span>
        </div>
      )}

      {/* Center 3-Card Stack */}
      <div className="relative flex-1 px-4 py-2 flex items-center justify-center">
        {visibleCards.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="w-full rounded-[28px] bg-[#1A1A24] border border-white/10 p-7 text-center flex flex-col items-center"
          >
            <div className="w-16 h-16 rounded-full bg-[#00E676]/15 border border-[#00E676]/35 flex items-center justify-center mb-4">
              <Sparkles className="w-8 h-8 text-[#00E676]" />
            </div>
            <h2 className="font-display text-2xl font-extrabold text-white">
              All Caught Up!
            </h2>
            <p className="mt-2 text-sm text-[#A0A3B8] leading-relaxed">
              Camera roll passed the vibe check. You kept{' '}
              <span className="text-white font-semibold tabular-nums">{keptCount}</span> and queued{' '}
              <span className="text-[#FF3366] font-semibold tabular-nums">
                {formatStorage(trashedMb)}
              </span>{' '}
              for trash.
            </p>

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={onOpenTrash}
              className="mt-6 w-full h-13 rounded-full font-display text-sm font-extrabold text-white flex items-center justify-center gap-2 cursor-pointer shadow-[0_12px_28px_-6px_rgba(255,51,102,0.5)]"
              style={{
                background: 'linear-gradient(95deg, #7C4DFF 0%, #FF3366 100%)',
              }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Review Trash ({trashedCount})</span>
            </motion.button>

            <button
              type="button"
              onClick={onBack}
              className="mt-3 px-4 py-2 text-xs font-bold text-[#A0A3B8] hover:text-white transition-colors cursor-pointer"
            >
              Back to Albums
            </button>
          </motion.div>
        ) : (
          <div className="relative w-full h-full max-h-[505px]">
            {/* Render bottom-to-top so top card sits highest in stacking order */}
            {[...visibleCards].reverse().map((card, reversedIdx) => {
              const stackIndex = visibleCards.length - 1 - reversedIdx;
              const isTop = stackIndex === 0;

              if (!isTop) {
                return (
                  <motion.div
                    key={card.id}
                    style={{
                      scale: stackIndex === 1 ? secondScale : thirdScale,
                      y: stackIndex === 1 ? secondY : thirdY,
                      zIndex: 10 - stackIndex,
                    }}
                    className={`absolute inset-0 rounded-[28px] overflow-hidden border border-white/10 shadow-2xl pointer-events-none ${
                      stackIndex === 1 ? 'opacity-90' : 'opacity-65'
                    }`}
                  >
                    <PhotoArtwork photo={card} />
                    <div className="absolute inset-0 bg-black/25" />
                  </motion.div>
                );
              }

              return (
                <motion.div
                  key={card.id}
                  style={{ x, y, rotate, zIndex: 20 }}
                  drag
                  dragElastic={0.85}
                  dragMomentum={false}
                  onDragEnd={handleDragEnd}
                  whileDrag={{ cursor: 'grabbing' }}
                  className="absolute inset-0 rounded-[28px] overflow-hidden border border-white/15 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.85)] cursor-grab touch-none bg-[#1A1A24]"
                >
                  <PhotoArtwork photo={card} />

                  {/* Glowing KEEP Stamp (Right Swipe) */}
                  <motion.div
                    style={{ opacity: keepOpacity, scale: keepScale }}
                    className="pointer-events-none absolute top-6 left-5 -rotate-12 px-4 py-1.5 rounded-2xl border-[3px] border-[#00E676] bg-[#00E676]/20 backdrop-blur-sm shadow-[0_0_24px_rgba(0,230,118,0.55)]"
                  >
                    <span className="font-display text-2xl font-black tracking-widest text-[#00E676]">
                      KEEP
                    </span>
                  </motion.div>

                  {/* Glowing DELETE Stamp (Left Swipe) */}
                  <motion.div
                    style={{ opacity: deleteOpacity, scale: deleteScale }}
                    className="pointer-events-none absolute top-6 right-5 rotate-12 px-4 py-1.5 rounded-2xl border-[3px] border-[#FF3366] bg-[#FF3366]/20 backdrop-blur-sm shadow-[0_0_24px_rgba(255,51,102,0.55)]"
                  >
                    <span className="font-display text-2xl font-black tracking-widest text-[#FF3366]">
                      DELETE
                    </span>
                  </motion.div>

                  {/* Favorite Heart Burst */}
                  <AnimatePresence>
                    {favBurst && (
                      <motion.div
                        initial={{ scale: 0.3, opacity: 0 }}
                        animate={{ scale: 1.25, opacity: 1 }}
                        exit={{ scale: 1.7, opacity: 0 }}
                        transition={{ duration: 0.38 }}
                        className="pointer-events-none absolute inset-0 flex items-center justify-center"
                      >
                        <div className="w-24 h-24 rounded-full bg-[#7C4DFF]/30 backdrop-blur-md border-2 border-[#7C4DFF] flex items-center justify-center shadow-[0_0_36px_rgba(124,77,255,0.8)]">
                          <Heart className="w-12 h-12 text-[#7C4DFF] fill-[#7C4DFF]" />
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Top-Right Video Duration Tag (if Video) */}
                  {card.isVideo && card.duration && (
                    <div className="absolute top-4 right-4 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-white/15 flex items-center gap-1.5 text-[11px] font-mono font-semibold text-white">
                      <Film className="w-3.5 h-3.5 text-[#7C4DFF]" />
                      <span>{card.duration}</span>
                    </div>
                  )}

                  {/* Measured Bottom Contrast Scrim + Metadata */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 pt-20 pb-5 px-5 bg-gradient-to-t from-black/90 via-black/55 to-transparent">
                    <div className="flex items-center gap-2 mb-2.5">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11px] font-mono font-bold backdrop-blur-md border tabular-nums ${
                          card.sizeMb >= 100
                            ? 'bg-[#FFAB00]/20 text-[#FFAB00] border-[#FFAB00]/40'
                            : 'bg-[#0F0F14]/75 text-[#00E676] border-white/15'
                        }`}
                      >
                        {formatStorage(card.sizeMb)}
                      </span>
                      <span className="px-2.5 py-1 rounded-full bg-[#0F0F14]/75 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white/90">
                        {card.albumName}
                      </span>
                    </div>
                    <h2 className="font-display text-lg font-extrabold text-white leading-snug">
                      {card.title}
                    </h2>
                    <p className="mt-0.5 text-xs text-white/75 font-medium">
                      {card.dateLabel} · {card.resolution}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}

        {/* Micro-Toast */}
        <AnimatePresence>
          {feedbackToast && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.94 }}
              className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 z-30 px-4 py-1.5 rounded-full bg-[#1A1A24]/95 border border-[#FFAB00]/40 text-xs font-bold text-[#FFAB00] shadow-xl whitespace-nowrap"
            >
              {feedbackToast}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom 4-Button Tactile Action Dock */}
      {visibleCards.length > 0 && (
        <div className="px-5 pt-2 pb-5 flex items-center justify-evenly shrink-0">
          {/* Undo (Amber) */}
          <motion.button
            type="button"
            disabled={!canUndo}
            whileHover={canUndo ? { scale: 1.08 } : undefined}
            whileTap={canUndo ? { scale: 0.86 } : undefined}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => void triggerUndo()}
            aria-label="Undo last swipe"
            className={`w-[50px] h-[50px] rounded-full bg-[#1A1A24] border border-[#FFAB00]/45 text-[#FFAB00] flex items-center justify-center transition-opacity ${
              canUndo ? 'cursor-pointer opacity-100 hover:bg-[#FFAB00]/15' : 'opacity-35 cursor-not-allowed'
            }`}
          >
            <RotateCcw className="w-5 h-5 stroke-[2.3]" />
          </motion.button>

          {/* Left / Delete (Large Coral) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.86 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => void flyCardOff('trashed')}
            aria-label="Delete photo"
            className="w-[64px] h-[64px] rounded-full bg-[#FF3366]/18 border-2 border-[#FF3366]/80 text-[#FF3366] flex items-center justify-center cursor-pointer shadow-[0_10px_28px_-6px_rgba(255,51,102,0.55)] hover:bg-[#FF3366]/28"
          >
            <X className="w-8 h-8 stroke-[2.8]" />
          </motion.button>

          {/* Favorite (Violet) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.86 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => void flyCardOff('favorited')}
            aria-label="Favorite and keep photo"
            className="w-[50px] h-[50px] rounded-full bg-[#1A1A24] border border-[#7C4DFF]/55 text-[#7C4DFF] flex items-center justify-center cursor-pointer hover:bg-[#7C4DFF]/18"
          >
            <Heart className="w-5 h-5 stroke-[2.3] fill-[#7C4DFF]/25" />
          </motion.button>

          {/* Right / Keep (Large Neon Green) */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.86 }}
            transition={{ type: 'spring', stiffness: 450, damping: 18 }}
            onClick={() => void flyCardOff('kept')}
            aria-label="Keep photo"
            className="w-[64px] h-[64px] rounded-full bg-[#00E676]/16 border-2 border-[#00E676]/80 text-[#00E676] flex items-center justify-center cursor-pointer shadow-[0_10px_28px_-6px_rgba(0,230,118,0.5)] hover:bg-[#00E676]/26"
          >
            <Check className="w-8 h-8 stroke-[2.8]" />
          </motion.button>
        </div>
      )}
    </div>
  );
}
