import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Trash2,
} from 'lucide-react';
import { formatStorage, type PhotoItem } from '../data/mockPhotos';
import { PhotoArtwork } from './PhotoArtwork';

interface TrashReviewScreenProps {
  trashedPhotos: PhotoItem[];
  trashedMb: number;
  permanentlyFreedMb: number;
  onBack: () => void;
  onRestorePhoto: (photoId: string) => void;
  onRestoreAll: () => void;
  onConfirmPermanentDelete: () => void;
}

export function TrashReviewScreen({
  trashedPhotos,
  trashedMb,
  permanentlyFreedMb,
  onBack,
  onRestorePhoto,
  onRestoreAll,
  onConfirmPermanentDelete,
}: TrashReviewScreenProps) {
  const [showMediaStoreModal, setShowMediaStoreModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 1800);
    return () => window.clearTimeout(t);
  }, [toast]);

  const handleTileRestore = (photo: PhotoItem) => {
    onRestorePhoto(photo.id);
    setToast(`Restored "${photo.title}" to Keep`);
  };

  const handleRestoreAll = () => {
    if (trashedPhotos.length === 0) return;
    const count = trashedPhotos.length;
    onRestoreAll();
    setToast(`Restored all ${count} photos to Keep`);
  };

  const handleExecuteDelete = () => {
    const freed = formatStorage(trashedMb);
    const count = trashedPhotos.length;
    onConfirmPermanentDelete();
    setShowMediaStoreModal(false);
    setToast(`Freed ${freed} (${count} deleted)`);
  };

  return (
    <div className="relative flex flex-col h-full bg-[#0F0F14] text-[#F8F9FC] overflow-hidden">
      {/* Top Bar */}
      <div className="px-3.5 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2.5">
          <motion.button
            type="button"
            whileTap={{ scale: 0.9 }}
            onClick={onBack}
            aria-label="Back"
            className="w-11 h-11 rounded-full bg-[#1A1A24] border border-white/10 flex items-center justify-center text-white hover:border-white/25 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </motion.button>
          <h1 className="font-display text-lg font-extrabold text-white">Trash Bin</h1>
        </div>

        <button
          type="button"
          disabled={trashedPhotos.length === 0}
          onClick={handleRestoreAll}
          className={`px-3 py-2 rounded-full text-xs font-bold transition-colors ${
            trashedPhotos.length > 0
              ? 'text-[#00E676] hover:bg-[#00E676]/12 cursor-pointer'
              : 'text-[#A0A3B8]/40 cursor-not-allowed'
          }`}
        >
          Restore All
        </button>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar px-4 pb-28">
        {/* Hero Banner */}
        <motion.div
          layout
          className="mt-1 rounded-[28px] p-5 border border-[#FF3366]/35 bg-gradient-to-br from-[#2B1320] via-[#1C1624] to-[#1A1A24]"
        >
          <p className="text-[11px] font-bold tracking-wider uppercase text-[#FF3366]">
            Space Ready to Reclaim
          </p>
          <p className="mt-1 font-display text-[25px] leading-tight font-extrabold text-white tabular-nums">
            {formatStorage(trashedMb)} Ready to Free
          </p>
          <p className="mt-1.5 text-xs text-[#A0A3B8]">
            {trashedPhotos.length > 0
              ? `${trashedPhotos.length} ${
                  trashedPhotos.length === 1 ? 'photo' : 'photos'
                } queued · Tap any photo to restore back to Keep`
              : permanentlyFreedMb > 0
                ? `Clean sweep! ${formatStorage(permanentlyFreedMb)} permanently freed this session.`
                : 'Trash is empty. Left-swiped photos land here before deletion.'}
          </p>
        </motion.div>

        {/* 3-Column Photo Grid */}
        {trashedPhotos.length === 0 ? (
          <div className="mt-10 flex flex-col items-center text-center px-6">
            <div className="w-14 h-14 rounded-full bg-[#1A1A24] border border-white/10 flex items-center justify-center mb-3">
              <CheckCircle2 className="w-7 h-7 text-[#00E676]" />
            </div>
            <p className="font-display text-base font-bold text-white">Nothing in Trash</p>
            <p className="mt-1 text-xs text-[#A0A3B8]">
              Head back to the Swipe Deck to clear out duplicates and blurry shots.
            </p>
          </div>
        ) : (
          <motion.div layout className="mt-4 grid grid-cols-3 gap-2.5">
            <AnimatePresence mode="popLayout">
              {trashedPhotos.map((photo) => (
                <motion.button
                  key={photo.id}
                  layout
                  type="button"
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.55 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 26 }}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => handleTileRestore(photo)}
                  title={`Tap to restore ${photo.title}`}
                  className="group relative aspect-[0.84] rounded-[18px] overflow-hidden bg-[#1A1A24] border border-white/10 hover:border-[#00E676]/60 cursor-pointer text-left"
                >
                  <PhotoArtwork photo={photo} compact />
                  <div className="absolute inset-0 bg-black/15 group-hover:bg-[#00E676]/20 transition-colors" />

                  {/* Restore Icon Pill */}
                  <span className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-[#0F0F14]/80 backdrop-blur-md border border-white/15 flex items-center justify-center text-[#00E676]">
                    <RotateCcw className="w-3 h-3 stroke-[2.5]" />
                  </span>

                  {/* Size Tag */}
                  <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-sm text-[10px] font-mono font-bold text-white tabular-nums">
                    {formatStorage(photo.sizeMb)}
                  </span>
                </motion.button>
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>

      {/* Micro-Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="pointer-events-none absolute bottom-22 left-1/2 -translate-x-1/2 z-30 px-4 py-2 rounded-full bg-[#1A1A24]/95 border border-[#00E676]/40 text-xs font-bold text-[#00E676] shadow-2xl whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Bottom Coral-Red Confirm Bar */}
      <div className="absolute inset-x-0 bottom-0 px-4 pt-6 pb-5 bg-gradient-to-t from-[#0F0F14] via-[#0F0F14]/95 to-transparent">
        <motion.button
          type="button"
          disabled={trashedPhotos.length === 0}
          whileTap={trashedPhotos.length > 0 ? { scale: 0.96 } : undefined}
          onClick={() => setShowMediaStoreModal(true)}
          className={`w-full h-[54px] rounded-full font-display text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
            trashedPhotos.length > 0
              ? 'bg-[#FF3366] text-white cursor-pointer shadow-[0_14px_28px_-6px_rgba(255,51,102,0.6)] hover:bg-[#ff4272]'
              : 'bg-[#1A1A24] text-[#A0A3B8]/55 border border-white/8 cursor-not-allowed'
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>
            {trashedPhotos.length > 0
              ? `Permanently Delete ${trashedPhotos.length} ${
                  trashedPhotos.length === 1 ? 'Photo' : 'Photos'
                }`
              : 'Trash Bin is Empty'}
          </span>
        </motion.button>
      </div>

      {/* Simulated Android MediaStore.createDeleteRequest() Consent Dialog */}
      <AnimatePresence>
        {showMediaStoreModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 bg-black/70 backdrop-blur-sm flex items-end p-4"
          >
            <motion.div
              initial={{ y: 60, opacity: 0, scale: 0.96 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 50, opacity: 0, scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 28 }}
              className="w-full rounded-[28px] bg-[#1E1E2A] border border-white/15 p-5 shadow-2xl"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full bg-[#FF3366]/18 flex items-center justify-center text-[#FF3366] shrink-0">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-base font-extrabold text-white">
                    Allow VibeClean to delete {trashedPhotos.length}{' '}
                    {trashedPhotos.length === 1 ? 'item' : 'items'}?
                  </h3>
                  <p className="text-[11px] font-mono text-[#A0A3B8]">
                    MediaStore.createDeleteRequest()
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#C4C7D8] leading-relaxed">
                This will permanently remove {trashedPhotos.length}{' '}
                {trashedPhotos.length === 1 ? 'file' : 'files'} and free{' '}
                <span className="text-[#00E676] font-mono font-bold">
                  {formatStorage(trashedMb)}
                </span>{' '}
                from your device storage.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowMediaStoreModal(false)}
                  className="h-11 rounded-full bg-[#2A2A3B] text-xs font-bold text-white hover:bg-[#333348] transition-colors cursor-pointer"
                >
                  Deny
                </button>
                <button
                  type="button"
                  onClick={handleExecuteDelete}
                  className="h-11 rounded-full bg-[#FF3366] text-xs font-extrabold text-white hover:bg-[#ff4272] transition-colors cursor-pointer shadow-[0_8px_20px_-4px_rgba(255,51,102,0.55)]"
                >
                  Allow Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
