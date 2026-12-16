import { motion } from 'motion/react';
import { ArrowRight, Sparkles, Image as ImageIcon } from 'lucide-react';
import {
  ALBUM_METADATA,
  formatStorage,
  type AlbumId,
  type MediaFilter,
  type PhotoItem,
} from '../data/mockPhotos';

const FILTERS: MediaFilter[] = ['All Photos', 'Screenshots', 'WhatsApp', 'Large Videos'];

interface AlbumPickerScreenProps {
  activeFilter: MediaFilter;
  photos: PhotoItem[];
  deckCount: number;
  reclaimableMb: number;
  trashedCount: number;
  onSelectFilter: (filter: MediaFilter) => void;
  onSelectAlbum: (albumId: AlbumId) => void;
  onStartSwiping: () => void;
  onOpenTrash: () => void;
}

export function AlbumPickerScreen({
  activeFilter,
  photos,
  deckCount,
  reclaimableMb,
  trashedCount,
  onSelectFilter,
  onSelectAlbum,
  onStartSwiping,
  onOpenTrash,
}: AlbumPickerScreenProps) {
  const visibleAlbums = ALBUM_METADATA.filter(
    (album) => activeFilter === 'All Photos' || album.category === activeFilter
  ).map((album) => {
    const albumPhotos = photos.filter((p) => p.albumId === album.id);
    const totalMb = albumPhotos.reduce((acc, p) => acc + p.sizeMb, 0);
    return {
      ...album,
      photoCount: albumPhotos.length,
      totalMb,
    };
  });

  return (
    <div className="relative flex flex-col h-full bg-[#0F0F14] text-[#F8F9FC] overflow-hidden">
      {/* Scrollable Body */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-28">
        {/* Top Header */}
        <div className="px-5 pt-4 pb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-bold tracking-wide text-[#7C4DFF]">VibeClean</span>
            {trashedCount > 0 && (
              <button
                type="button"
                onClick={onOpenTrash}
                className="text-xs font-semibold text-[#FF3366] hover:text-[#ff5c85] transition-colors cursor-pointer"
              >
                Trash ({trashedCount})
              </button>
            )}
          </div>
          <h1 className="font-display text-[26px] leading-[1.15] font-extrabold tracking-tight text-white">
            Clean Your Camera Roll
          </h1>

          {/* Glowing Gradient Reclaimable Storage Banner */}
          <motion.div
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 24 }}
            className="relative mt-4 rounded-[28px] p-5 overflow-hidden shadow-[0_14px_34px_-8px_rgba(255,51,102,0.42)]"
            style={{
              background:
                'linear-gradient(125deg, #7C4DFF 0%, #C83295 48%, #FF3366 100%)',
            }}
          >
            <div className="relative z-10 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold tracking-wider uppercase text-white/80">
                  Storage Vibe Check
                </p>
                <p className="mt-1 font-display text-[24px] leading-tight font-extrabold text-white tabular-nums">
                  {formatStorage(reclaimableMb)} Ready to Clean
                </p>
                <p className="mt-1 text-xs font-medium text-white/85">
                  {deckCount > 0
                    ? `${deckCount} unsorted shots waiting in your roll`
                    : 'Your camera roll is sparkling clean!'}
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-white/18 backdrop-blur-md border border-white/25 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            </div>
            {/* Ambient subtle glow highlight */}
            <div className="pointer-events-none absolute -right-6 -bottom-8 w-28 h-28 rounded-full bg-[#FFAB00]/30 blur-2xl" />
          </motion.div>
        </div>

        {/* Horizontal Filter Chips with Spring Scale Animation */}
        <div className="px-5 py-3 flex items-center gap-2.5 overflow-x-auto no-scrollbar">
          {FILTERS.map((filter) => {
            const selected = activeFilter === filter;
            return (
              <motion.button
                key={filter}
                type="button"
                onClick={() => onSelectFilter(filter)}
                animate={{ scale: selected ? 1.04 : 0.98 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: 'spring', stiffness: 450, damping: 20 }}
                className={`px-4 py-2.5 rounded-full text-xs font-bold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  selected
                    ? 'bg-[#7C4DFF] text-white shadow-[0_6px_18px_-4px_rgba(124,77,255,0.65)]'
                    : 'bg-[#1A1A24] text-[#A0A3B8] border border-white/10 hover:text-white'
                }`}
              >
                {filter}
              </motion.button>
            );
          })}
        </div>

        {/* 2-Column Album Grid */}
        <div className="px-5 pt-1 grid grid-cols-2 gap-3.5">
          {visibleAlbums.map((album) => (
            <motion.button
              key={album.id}
              type="button"
              layout
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              transition={{ type: 'spring', stiffness: 380, damping: 24 }}
              onClick={() => onSelectAlbum(album.id)}
              className="group text-left rounded-[28px] bg-[#1A1A24] border border-white/8 p-2.5 flex flex-col cursor-pointer hover:border-[#7C4DFF]/50 transition-colors"
            >
              {/* Album Cover Thumbnail */}
              <div
                className={`relative w-full aspect-[1.06] rounded-[20px] overflow-hidden bg-gradient-to-br ${album.accentGradient}`}
              >
                {album.coverUrl ? (
                  <img
                    src={album.coverUrl}
                    alt={album.name}
                    referrerPolicy="no-referrer"
                    draggable={false}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-white/30" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-black/15" />

                {/* Glassmorphic Photo Count Pill */}
                <span className="absolute top-2 right-2 px-2.5 py-1 rounded-full bg-[#0F0F14]/75 backdrop-blur-md border border-white/15 text-[11px] font-bold text-white tabular-nums">
                  {album.photoCount}
                </span>
              </div>

              {/* Album Meta */}
              <div className="px-1.5 pt-2.5 pb-1">
                <div className="font-display text-[15px] font-bold text-white truncate">
                  {album.name}
                </div>
                <div className="mt-0.5 flex items-center justify-between gap-1">
                  <span className="text-[11px] text-[#A0A3B8] truncate">{album.subtitle}</span>
                </div>
                <div className="mt-1.5 text-xs font-mono font-semibold text-[#00E676] tabular-nums">
                  {formatStorage(album.totalMb)}
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>

      {/* Floating Bottom Gradient Pill CTA */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 px-5 pt-8 pb-5 bg-gradient-to-t from-[#0F0F14] via-[#0F0F14]/95 to-transparent">
        <motion.button
          type="button"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.96 }}
          transition={{ type: 'spring', stiffness: 420, damping: 20 }}
          onClick={onStartSwiping}
          className="pointer-events-auto w-full h-[56px] rounded-full font-display text-[15px] font-extrabold text-white flex items-center justify-center gap-2 cursor-pointer shadow-[0_14px_30px_-6px_rgba(255,51,102,0.55)]"
          style={{
            background: 'linear-gradient(95deg, #7C4DFF 0%, #FF3366 100%)',
          }}
        >
          <span>Start Swiping</span>
          <ArrowRight className="w-4 h-4 stroke-[2.6]" />
        </motion.button>
      </div>
    </div>
  );
}
