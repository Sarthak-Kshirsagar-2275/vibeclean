import { useState } from 'react';
import { Camera, Film, Plane, Music2, Receipt, MessageCircle } from 'lucide-react';
import type { PhotoItem } from '../data/mockPhotos';

interface PhotoArtworkProps {
  photo: PhotoItem;
  className?: string;
  compact?: boolean;
}

export function PhotoArtwork({ photo, className = '', compact = false }: PhotoArtworkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  // Bespoke authentic mobile screenshot artworks for screenshot-category items
  if (photo.screenshotVariant) {
    return (
      <div
        className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${photo.fallbackGradient} ${className}`}
      >
        <ScreenshotMockup variant={photo.screenshotVariant} compact={compact} />
      </div>
    );
  }

  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br ${photo.fallbackGradient} ${className}`}
    >
      {photo.imageUrl && !imgFailed ? (
        <img
          src={photo.imageUrl}
          alt={photo.title}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={() => setImgFailed(true)}
          className={`w-full h-full object-cover select-none pointer-events-none ${photo.imageStyle ?? ''}`}
        />
      ) : (
        <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/35">
          {photo.isVideo ? <Film className="w-10 h-10" /> : <Camera className="w-10 h-10" />}
          {!compact && <span className="text-xs font-medium text-white/50">{photo.fileName}</span>}
        </div>
      )}
    </div>
  );
}

function ScreenshotMockup({
  variant,
  compact,
}: {
  variant: NonNullable<PhotoItem['screenshotVariant']>;
  compact: boolean;
}) {
  if (variant === 'boarding') {
    return (
      <div className={`w-full h-full flex items-center justify-center ${compact ? 'p-2' : 'p-6'}`}>
        <div
          className={`w-full rounded-2xl bg-[#1A1A28]/95 border border-white/12 shadow-2xl ${
            compact ? 'p-2.5' : 'p-5'
          }`}
        >
          <div className="flex items-center justify-between text-white/60 text-[10px] font-mono mb-3">
            <span>BOARDING PASS</span>
            <Plane className={compact ? 'w-3 h-3 text-[#7C4DFF]' : 'w-4 h-4 text-[#7C4DFF]'} />
          </div>
          <div className="flex items-center justify-between mb-3">
            <div>
              <div className={`font-display font-extrabold text-white ${compact ? 'text-sm' : 'text-2xl'}`}>
                LAX
              </div>
              {!compact && <div className="text-[11px] text-white/50">Los Angeles</div>}
            </div>
            <div className="flex-1 mx-3 border-t border-dashed border-white/25" />
            <div className="text-right">
              <div className={`font-display font-extrabold text-white ${compact ? 'text-sm' : 'text-2xl'}`}>
                NRT
              </div>
              {!compact && <div className="text-[11px] text-white/50">Tokyo Narita</div>}
            </div>
          </div>
          {!compact && (
            <>
              <div className="grid grid-cols-3 gap-2 py-3 border-y border-white/10 text-xs font-mono">
                <div>
                  <div className="text-[10px] text-white/40">GATE</div>
                  <div className="text-white font-semibold">B24</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/40">SEAT</div>
                  <div className="text-white font-semibold">14A</div>
                </div>
                <div>
                  <div className="text-[10px] text-white/40">GROUP</div>
                  <div className="text-[#00E676] font-semibold">02</div>
                </div>
              </div>
              <div className="mt-4 h-12 rounded-lg bg-white/90 px-3 py-2 flex items-center justify-between gap-[3px]">
                {[2, 4, 1, 3, 2, 5, 1, 2, 4, 2, 1, 3, 4, 2, 1, 3, 2, 4, 1, 2].map((w, i) => (
                  <span
                    key={i}
                    className="h-full bg-[#0F0F14] rounded-[1px]"
                    style={{ width: `${w * 2}px` }}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'playlist') {
    return (
      <div className={`w-full h-full flex flex-col justify-center ${compact ? 'p-2.5' : 'p-6'}`}>
        <div className="w-full rounded-2xl bg-[#131820]/95 border border-white/10 p-4 shadow-2xl">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#00E676] to-[#7C4DFF] flex items-center justify-center shrink-0">
              <Music2 className="w-5 h-5 text-white" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">3AM Drive Mix</div>
              {!compact && <div className="text-[11px] text-white/55 truncate">Neon Dreams · Synthwave</div>}
            </div>
          </div>
          {!compact && (
            <>
              <div className="space-y-2.5 mb-4">
                {['Midnight Skyline', 'Velvet Static', 'Afterhours Echo'].map((track, idx) => (
                  <div
                    key={track}
                    className={`flex items-center justify-between text-xs px-2.5 py-2 rounded-lg ${
                      idx === 0 ? 'bg-[#00E676]/15 text-[#00E676]' : 'bg-white/5 text-white/70'
                    }`}
                  >
                    <span className="font-medium truncate">{track}</span>
                    <span className="font-mono text-[10px] opacity-75">3:2{idx + 4}</span>
                  </div>
                ))}
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="w-2/3 h-full rounded-full bg-[#00E676]" />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  if (variant === 'chat') {
    return (
      <div className={`w-full h-full flex flex-col justify-center gap-2.5 ${compact ? 'p-2.5' : 'p-6'}`}>
        <div className="flex items-center gap-2 text-white/60 text-[11px] font-medium mb-1">
          <MessageCircle className="w-3.5 h-3.5 text-[#00E676]" />
          {!compact && <span>Weekend Crew (14)</span>}
        </div>
        <div className="self-start max-w-[82%] rounded-2xl rounded-tl-sm bg-[#222436] px-3.5 py-2.5 text-xs text-white/90">
          {compact ? 'who took 47 pics?' : 'wait who uploaded 47 blurry pics from last night 😭'}
        </div>
        {!compact && (
          <>
            <div className="self-end max-w-[78%] rounded-2xl rounded-tr-sm bg-[#7C4DFF] px-3.5 py-2.5 text-xs text-white">
              my phone literally says 99% storage full rn
            </div>
            <div className="self-start max-w-[82%] rounded-2xl rounded-tl-sm bg-[#222436] px-3.5 py-2.5 text-xs text-white/90">
              delete the duplicates pls lol 💀
            </div>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`w-full h-full flex items-center justify-center ${compact ? 'p-2.5' : 'p-6'}`}>
      <div className="w-full rounded-2xl bg-[#1C1A26]/95 border border-white/10 p-4 shadow-2xl font-mono">
        <div className="flex items-center justify-between text-white/60 text-[10px] mb-3">
          <span>DIGITAL RECEIPT</span>
          <Receipt className="w-4 h-4 text-[#FF3366]" />
        </div>
        {!compact ? (
          <div className="space-y-2 text-xs text-white/80">
            <div className="flex justify-between">
              <span>Iced Matcha Oat</span>
              <span>$6.75</span>
            </div>
            <div className="flex justify-between">
              <span>Almond Croissant</span>
              <span>$5.50</span>
            </div>
            <div className="flex justify-between">
              <span>Spicy Rigatoni</span>
              <span>$19.00</span>
            </div>
            <div className="border-t border-dashed border-white/20 pt-2 mt-2 flex justify-between font-bold text-white">
              <span>SPLIT TOTAL</span>
              <span className="text-[#FFAB00]">$34.50</span>
            </div>
          </div>
        ) : (
          <div className="text-xs font-bold text-[#FFAB00]">$34.50</div>
        )}
      </div>
    </div>
  );
}
