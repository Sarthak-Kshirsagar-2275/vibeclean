import { useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Code2 } from 'lucide-react';
import {
  ALBUM_METADATA,
  INITIAL_PHOTOS,
  formatStorage,
  type AlbumId,
  type MediaFilter,
  type PhotoItem,
} from './data/mockPhotos';
import { AlbumPickerScreen } from './components/AlbumPickerScreen';
import { SwipeDeckScreen, type SwipeDecision } from './components/SwipeDeckScreen';
import { TrashReviewScreen } from './components/TrashReviewScreen';
import { PhoneShell } from './components/PhoneShell';
import { KotlinCodeDrawer } from './components/KotlinCodeDrawer';

type ScreenRoute = 'album_picker' | 'swipe_deck' | 'trash_review';

interface UndoRecord {
  photoId: string;
  decision: SwipeDecision;
}

function buildInitialState() {
  const initialTrashedIds = INITIAL_PHOTOS.filter((p) => p.initialTrashed).map((p) => p.id);
  const initialDeckIds = INITIAL_PHOTOS.filter((p) => !p.initialTrashed).map((p) => p.id);
  return {
    photos: INITIAL_PHOTOS,
    deckIds: initialDeckIds,
    keptIds: [] as string[],
    favoriteIds: [] as string[],
    trashedIds: initialTrashedIds,
    undoHistory: [] as UndoRecord[],
    permanentlyDeletedCount: 0,
    permanentlyFreedMb: 0,
  };
}

export default function App() {
  const [route, setRoute] = useState<ScreenRoute>('album_picker');
  const [activeFilter, setActiveFilter] = useState<MediaFilter>('All Photos');
  const [selectedAlbumId, setSelectedAlbumId] = useState<AlbumId | null>(null);
  const [isCodeOpen, setIsCodeOpen] = useState(false);

  const [store, setStore] = useState(buildInitialState);

  const photoMap = useMemo(() => {
    const map = new Map<string, PhotoItem>();
    for (const p of store.photos) map.set(p.id, p);
    return map;
  }, [store.photos]);

  const activeDeck = useMemo(
    () => store.deckIds.map((id) => photoMap.get(id)).filter((p): p is PhotoItem => Boolean(p)),
    [store.deckIds, photoMap]
  );

  const trashedPhotos = useMemo(
    () => store.trashedIds.map((id) => photoMap.get(id)).filter((p): p is PhotoItem => Boolean(p)),
    [store.trashedIds, photoMap]
  );

  const trashedMb = useMemo(
    () => trashedPhotos.reduce((acc, p) => acc + p.sizeMb, 0),
    [trashedPhotos]
  );

  const reclaimableMb = useMemo(() => {
    const activeIds = new Set([...store.deckIds, ...store.trashedIds]);
    return store.photos
      .filter((p) => activeIds.has(p.id))
      .reduce((acc, p) => acc + p.sizeMb, 0);
  }, [store.photos, store.deckIds, store.trashedIds]);

  const activeAlbumTitle = useMemo(() => {
    if (!selectedAlbumId) return activeFilter === 'All Photos' ? null : activeFilter;
    return ALBUM_METADATA.find((a) => a.id === selectedAlbumId)?.name ?? null;
  }, [selectedAlbumId, activeFilter]);

  const handleSelectFilter = useCallback((filter: MediaFilter) => {
    setActiveFilter(filter);
    setSelectedAlbumId(null);
    setStore((prev) => {
      const excluded = new Set([...prev.keptIds, ...prev.trashedIds]);
      const matchingIds = prev.photos
        .filter((p) => !excluded.has(p.id))
        .filter((p) => filter === 'All Photos' || p.category === filter)
        .map((p) => p.id);
      return { ...prev, deckIds: matchingIds };
    });
  }, []);

  const handleOpenAlbum = useCallback(
    (albumId: AlbumId | null) => {
      setSelectedAlbumId(albumId);
      setStore((prev) => {
        const excluded = new Set([...prev.keptIds, ...prev.trashedIds]);
        const available = prev.photos.filter((p) => !excluded.has(p.id));
        const filtered = albumId
          ? available.filter((p) => p.albumId === albumId)
          : activeFilter === 'All Photos'
            ? available
            : available.filter((p) => p.category === activeFilter);
        return { ...prev, deckIds: filtered.map((p) => p.id) };
      });
      setRoute('swipe_deck');
    },
    [activeFilter]
  );

  const handleCommitSwipe = useCallback((photoId: string, decision: SwipeDecision) => {
    setStore((prev) => {
      if (!prev.deckIds.includes(photoId)) return prev;
      const nextDeckIds = prev.deckIds.filter((id) => id !== photoId);
      const nextHistory = [...prev.undoHistory, { photoId, decision }];

      if (decision === 'trashed') {
        return {
          ...prev,
          deckIds: nextDeckIds,
          trashedIds: [photoId, ...prev.trashedIds.filter((id) => id !== photoId)],
          undoHistory: nextHistory,
        };
      }

      return {
        ...prev,
        deckIds: nextDeckIds,
        keptIds: prev.keptIds.includes(photoId) ? prev.keptIds : [...prev.keptIds, photoId],
        favoriteIds:
          decision === 'favorited' && !prev.favoriteIds.includes(photoId)
            ? [...prev.favoriteIds, photoId]
            : prev.favoriteIds,
        undoHistory: nextHistory,
      };
    });
  }, []);

  const handleUndo = useCallback((): UndoRecord | null => {
    const last = store.undoHistory[store.undoHistory.length - 1];
    if (!last) return null;

    setStore((prev) => {
      const latest = prev.undoHistory[prev.undoHistory.length - 1];
      if (!latest) return prev;
      return {
        ...prev,
        deckIds: [latest.photoId, ...prev.deckIds.filter((id) => id !== latest.photoId)],
        keptIds: prev.keptIds.filter((id) => id !== latest.photoId),
        favoriteIds:
          latest.decision === 'favorited'
            ? prev.favoriteIds.filter((id) => id !== latest.photoId)
            : prev.favoriteIds,
        trashedIds: prev.trashedIds.filter((id) => id !== latest.photoId),
        undoHistory: prev.undoHistory.slice(0, -1),
      };
    });
    return last;
  }, [store.undoHistory]);

  const handleRestorePhoto = useCallback((photoId: string) => {
    setStore((prev) => ({
      ...prev,
      trashedIds: prev.trashedIds.filter((id) => id !== photoId),
      keptIds: prev.keptIds.includes(photoId) ? prev.keptIds : [...prev.keptIds, photoId],
    }));
  }, []);

  const handleRestoreAll = useCallback(() => {
    setStore((prev) => ({
      ...prev,
      keptIds: Array.from(new Set([...prev.keptIds, ...prev.trashedIds])),
      trashedIds: [],
    }));
  }, []);

  const handleConfirmPermanentDelete = useCallback(() => {
    setStore((prev) => {
      const purgedSet = new Set(prev.trashedIds);
      const purgedMb = prev.photos
        .filter((p) => purgedSet.has(p.id))
        .reduce((acc, p) => acc + p.sizeMb, 0);
      return {
        ...prev,
        photos: prev.photos.filter((p) => !purgedSet.has(p.id)),
        trashedIds: [],
        undoHistory: prev.undoHistory.filter((item) => !purgedSet.has(item.photoId)),
        permanentlyDeletedCount: prev.permanentlyDeletedCount + purgedSet.size,
        permanentlyFreedMb: prev.permanentlyFreedMb + purgedMb,
      };
    });
  }, []);

  const handleResetDemo = useCallback(() => {
    setActiveFilter('All Photos');
    setSelectedAlbumId(null);
    setStore(buildInitialState());
    setRoute('album_picker');
  }, []);

  const activeRouteLabel =
    route === 'album_picker'
      ? 'AlbumPickerScreen'
      : route === 'swipe_deck'
        ? 'SwipeDeckScreen'
        : 'TrashReviewScreen';

  return (
    <div className="min-h-screen h-screen flex flex-col bg-[#09090D] text-[#F8F9FC] overflow-hidden">
      {/* Top Bar (3-Zone Contract: Wordmark — 4 Nav Links — 1 Primary Action) */}
      <header className="h-16 px-5 sm:px-8 border-b border-white/8 bg-[#0C0C12]/90 backdrop-blur-md flex items-center justify-between gap-8 shrink-0 z-30">
        <span className="font-display text-lg font-extrabold tracking-tight text-white whitespace-nowrap shrink-0">
          VibeClean
        </span>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A0A3B8]">
          <button
            type="button"
            onClick={() => setRoute('album_picker')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              route === 'album_picker'
                ? 'text-white border-[#7C4DFF]'
                : 'border-transparent hover:text-white'
            }`}
          >
            Albums
          </button>
          <button
            type="button"
            onClick={() => setRoute('swipe_deck')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              route === 'swipe_deck'
                ? 'text-white border-[#00E676]'
                : 'border-transparent hover:text-white'
            }`}
          >
            Swipe Deck
          </button>
          <button
            type="button"
            onClick={() => setRoute('trash_review')}
            className={`cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 ${
              route === 'trash_review'
                ? 'text-white border-[#FF3366]'
                : 'border-transparent hover:text-white'
            }`}
          >
            Trash Bin
          </button>
          <button
            type="button"
            onClick={handleResetDemo}
            className="cursor-pointer transition-colors whitespace-nowrap shrink-0 pb-0.5 border-b-2 border-transparent hover:text-white"
          >
            Reset Demo
          </button>
        </nav>

        <button
          type="button"
          onClick={() => setIsCodeOpen(true)}
          className="px-4 py-2 rounded-lg bg-[#7C4DFF] hover:bg-[#8E65FF] text-xs font-bold text-white flex items-center gap-2 cursor-pointer transition-colors whitespace-nowrap shrink-0 shadow-[0_8px_22px_-6px_rgba(124,77,255,0.65)]"
        >
          <Code2 className="w-4 h-4" />
          <span>View Kotlin Code</span>
        </button>
      </header>

      {/* Main Stage: Full-Screen Interactive Android Prototype */}
      <main className="relative flex-1 min-h-0 flex items-center justify-center sm:px-8 sm:py-5 overflow-hidden">
        {/* Subtle Atmospheric Backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[560px] h-[560px] rounded-full bg-[#7C4DFF]/[0.07] blur-[120px]" />
          <div className="absolute bottom-0 right-1/4 w-[360px] h-[360px] rounded-full bg-[#FF3366]/[0.05] blur-[110px]" />
        </div>

        {/* Wide Desktop Left Rail: Composable Context & Swipe Controls */}
        <aside className="hidden xl:flex flex-col justify-between w-64 pr-10 text-left shrink-0 z-10">
          <div>
            <p className="text-xs font-mono text-[#7C4DFF]">{activeRouteLabel}.kt</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold text-white leading-tight">
              Swipe right to keep. Left to drop.
            </h2>
            <p className="mt-3 text-sm text-[#A0A3B8] leading-relaxed">
              Interactive Android Material 3 prototype running 1:1 with the Navigation Compose and
              ViewModel source files in the code drawer.
            </p>
          </div>

          <div className="mt-10 pt-6 border-t border-white/8 space-y-3 text-xs text-[#A0A3B8]">
            <p className="font-semibold text-white">Desktop shortcuts</p>
            <div className="flex items-center justify-between">
              <span>Swipe left / Delete</span>
              <kbd className="font-mono text-white/90">←</kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Swipe right / Keep</span>
              <kbd className="font-mono text-white/90">→</kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Favorite &amp; Keep</span>
              <kbd className="font-mono text-white/90">F</kbd>
            </div>
            <div className="flex items-center justify-between">
              <span>Undo last swipe</span>
              <kbd className="font-mono text-white/90">Z</kbd>
            </div>
          </div>
        </aside>

        {/* Center Focal Anchor: Interactive Android Phone */}
        <div className="relative z-10 w-full h-full sm:w-auto sm:h-auto flex items-center justify-center">
          <PhoneShell>
            <AnimatePresence mode="wait" initial={false}>
              {route === 'album_picker' && (
                <motion.div
                  key="album_picker"
                  initial={{ opacity: 0, x: -18 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -18 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full"
                >
                  <AlbumPickerScreen
                    activeFilter={activeFilter}
                    photos={store.photos.filter((p) => !store.trashedIds.includes(p.id))}
                    deckCount={activeDeck.length}
                    reclaimableMb={reclaimableMb}
                    trashedCount={trashedPhotos.length}
                    onSelectFilter={handleSelectFilter}
                    onSelectAlbum={(albumId) => handleOpenAlbum(albumId)}
                    onStartSwiping={() => handleOpenAlbum(null)}
                    onOpenTrash={() => setRoute('trash_review')}
                  />
                </motion.div>
              )}

              {route === 'swipe_deck' && (
                <motion.div
                  key="swipe_deck"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full"
                >
                  <SwipeDeckScreen
                    deck={activeDeck}
                    trashedCount={trashedPhotos.length}
                    trashedMb={trashedMb}
                    keptCount={store.keptIds.length}
                    canUndo={store.undoHistory.length > 0}
                    activeAlbumTitle={activeAlbumTitle}
                    onBack={() => setRoute('album_picker')}
                    onOpenTrash={() => setRoute('trash_review')}
                    onCommitSwipe={handleCommitSwipe}
                    onUndo={handleUndo}
                  />
                </motion.div>
              )}

              {route === 'trash_review' && (
                <motion.div
                  key="trash_review"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full"
                >
                  <TrashReviewScreen
                    trashedPhotos={trashedPhotos}
                    trashedMb={trashedMb}
                    permanentlyFreedMb={store.permanentlyFreedMb}
                    onBack={() => setRoute('swipe_deck')}
                    onRestorePhoto={handleRestorePhoto}
                    onRestoreAll={handleRestoreAll}
                    onConfirmPermanentDelete={handleConfirmPermanentDelete}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </PhoneShell>
        </div>

        {/* Wide Desktop Right Rail: Live Session Tally & Direct Code Inspector */}
        <aside className="hidden xl:flex flex-col justify-between w-64 pl-10 shrink-0 z-10">
          <div className="space-y-5">
            <p className="text-xs font-semibold text-white">Live ViewModel state</p>
            <div className="space-y-3.5 text-sm">
              <div className="flex items-baseline justify-between border-b border-white/8 pb-2.5">
                <span className="text-[#A0A3B8]">Remaining deck</span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  {activeDeck.length}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-white/8 pb-2.5">
                <span className="text-[#A0A3B8]">Kept photos</span>
                <span className="font-mono font-semibold text-[#00E676] tabular-nums">
                  {store.keptIds.length}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-white/8 pb-2.5">
                <span className="text-[#A0A3B8]">Favorited</span>
                <span className="font-mono font-semibold text-[#B692FF] tabular-nums">
                  {store.favoriteIds.length}
                </span>
              </div>
              <div className="flex items-baseline justify-between border-b border-white/8 pb-2.5">
                <span className="text-[#A0A3B8]">Queued in Trash</span>
                <span className="font-mono font-semibold text-[#FF3366] tabular-nums">
                  {trashedPhotos.length} · {formatStorage(trashedMb)}
                </span>
              </div>
              {store.permanentlyFreedMb > 0 && (
                <div className="flex items-baseline justify-between border-b border-white/8 pb-2.5">
                  <span className="text-[#A0A3B8]">Permanently freed</span>
                  <span className="font-mono font-semibold text-[#00E676] tabular-nums">
                    {formatStorage(store.permanentlyFreedMb)}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-white/8">
            <p className="text-xs text-[#A0A3B8] leading-relaxed">
              Need the Android code? Open the drawer to copy or download all 7 Material 3 Kotlin
              files with <span className="font-mono text-[#FFAB00]">MediaStore</span> TODO hooks.
            </p>
            <button
              type="button"
              onClick={() => setIsCodeOpen(true)}
              className="mt-3 text-xs font-bold text-[#7C4DFF] hover:text-[#9D7AFF] cursor-pointer transition-colors"
            >
              Inspect {activeRouteLabel}.kt →
            </button>
          </div>
        </aside>
      </main>

      {/* Slide-Over Kotlin Code Studio Drawer */}
      <KotlinCodeDrawer
        isOpen={isCodeOpen}
        activeScreen={route}
        onClose={() => setIsCodeOpen(false)}
      />
    </div>
  );
}
