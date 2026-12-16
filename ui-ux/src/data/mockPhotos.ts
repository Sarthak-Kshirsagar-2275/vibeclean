export type MediaFilter = 'All Photos' | 'Screenshots' | 'WhatsApp' | 'Large Videos';

export type AlbumId = 'camera' | 'screenshots' | 'downloads' | 'instagram' | 'whatsapp' | 'videos';

export interface PhotoItem {
  id: string;
  title: string;
  fileName: string;
  albumId: AlbumId;
  albumName: string;
  category: MediaFilter;
  dateLabel: string;
  sizeMb: number;
  imageUrl: string;
  /** Subtle CSS object-position & filter so curated shots feel varied across bursts/folders */
  imageStyle?: string;
  fallbackGradient: string;
  resolution: string;
  isVideo?: boolean;
  duration?: string;
  /** Optional authentic screenshot overlay treatment for screenshot folder items */
  screenshotVariant?: 'boarding' | 'receipt' | 'playlist' | 'chat';
  /** Start pre-staged in trash so Trash Bin screen is immediately rich to explore */
  initialTrashed?: boolean;
}

export interface AlbumMeta {
  id: AlbumId;
  name: string;
  subtitle: string;
  category: MediaFilter;
  coverUrl: string;
  accentGradient: string;
}

const IMG_ROOFTOP = '/src/assets/images/camera_rooftop_sunset_1795852051095.jpg';
const IMG_MATCHA = '/src/assets/images/camera_iced_matcha_1795852053142.jpg';
const IMG_PUPPY = '/src/assets/images/camera_golden_puppy_1795852053459.jpg';
const IMG_CONCERT = '/src/assets/images/camera_concert_stage_1795852056883.jpg';
const IMG_COAST = '/src/assets/images/camera_coastal_boardwalk_1795852054648.jpg';
const IMG_RECEIPT = '/src/assets/images/camera_blurry_receipt_1795852055759.jpg';

export const ALBUM_METADATA: AlbumMeta[] = [
  {
    id: 'camera',
    name: 'Camera',
    subtitle: 'DCIM · Burst & HDR',
    category: 'All Photos',
    coverUrl: IMG_ROOFTOP,
    accentGradient: 'from-[#FF3366]/40 to-[#7C4DFF]/40',
  },
  {
    id: 'screenshots',
    name: 'Screenshots',
    subtitle: 'Old receipts & memes',
    category: 'Screenshots',
    coverUrl: IMG_RECEIPT,
    accentGradient: 'from-[#7C4DFF]/45 to-[#00E676]/30',
  },
  {
    id: 'downloads',
    name: 'Downloads',
    subtitle: 'Saved web & clips',
    category: 'Large Videos',
    coverUrl: IMG_COAST,
    accentGradient: 'from-[#FFAB00]/40 to-[#FF3366]/35',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    subtitle: 'Stories & drafts',
    category: 'All Photos',
    coverUrl: IMG_MATCHA,
    accentGradient: 'from-[#FF3366]/45 to-[#FFAB00]/35',
  },
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    subtitle: 'Group chat dumps',
    category: 'WhatsApp',
    coverUrl: IMG_PUPPY,
    accentGradient: 'from-[#00E676]/40 to-[#7C4DFF]/35',
  },
  {
    id: 'videos',
    name: 'Large Videos',
    subtitle: '4K 60fps clips',
    category: 'Large Videos',
    coverUrl: IMG_CONCERT,
    accentGradient: 'from-[#7C4DFF]/50 to-[#FF3366]/40',
  },
];

export const INITIAL_PHOTOS: PhotoItem[] = [
  {
    id: 'p-01',
    title: 'Golden Hour Rooftop',
    fileName: 'PXL_20261124_184210.jpg',
    albumId: 'camera',
    albumName: 'Camera',
    category: 'All Photos',
    dateLabel: 'Nov 24 · 6:42 PM',
    sizeMb: 14.8,
    imageUrl: IMG_ROOFTOP,
    fallbackGradient: 'from-rose-500 via-fuchsia-600 to-indigo-800',
    resolution: '4032 × 3024',
  },
  {
    id: 'p-02',
    title: 'Accidental Desk Shot',
    fileName: 'PXL_20261123_110512_BURST.jpg',
    albumId: 'screenshots',
    albumName: 'Screenshots',
    category: 'Screenshots',
    dateLabel: 'Nov 23 · 11:05 AM',
    sizeMb: 48.2,
    imageUrl: IMG_RECEIPT,
    fallbackGradient: 'from-slate-700 via-zinc-800 to-neutral-900',
    resolution: '3024 × 4032',
  },
  {
    id: 'p-03',
    title: 'Matcha & Almond Croissant',
    fileName: 'IMG_20261122_141802.jpg',
    albumId: 'instagram',
    albumName: 'Instagram',
    category: 'All Photos',
    dateLabel: 'Nov 22 · 2:18 PM',
    sizeMb: 11.4,
    imageUrl: IMG_MATCHA,
    fallbackGradient: 'from-emerald-600 via-teal-700 to-stone-900',
    resolution: '3024 × 4032',
  },
  {
    id: 'p-04',
    title: 'Indie Live Encore (4K)',
    fileName: 'VID_20261120_223410_4K.mp4',
    albumId: 'videos',
    albumName: 'Large Videos',
    category: 'Large Videos',
    dateLabel: 'Nov 20 · 10:34 PM',
    sizeMb: 642.5,
    imageUrl: IMG_CONCERT,
    fallbackGradient: 'from-violet-600 via-pink-600 to-slate-950',
    resolution: '4K · 60fps',
    isVideo: true,
    duration: '02:18',
  },
  {
    id: 'p-05',
    title: 'Milo at Golden Park',
    fileName: 'IMG-20261119-WA0042.jpg',
    albumId: 'whatsapp',
    albumName: 'WhatsApp',
    category: 'WhatsApp',
    dateLabel: 'Nov 19 · 4:50 PM',
    sizeMb: 8.6,
    imageUrl: IMG_PUPPY,
    fallbackGradient: 'from-amber-500 via-lime-600 to-emerald-900',
    resolution: '2400 × 3200',
  },
  {
    id: 'p-06',
    title: 'Pacific Sunset Walk',
    fileName: 'VID_20261118_175500.mp4',
    albumId: 'downloads',
    albumName: 'Downloads',
    category: 'Large Videos',
    dateLabel: 'Nov 18 · 5:55 PM',
    sizeMb: 486.0,
    imageUrl: IMG_COAST,
    fallbackGradient: 'from-orange-500 via-cyan-600 to-blue-900',
    resolution: '4K · 30fps',
    isVideo: true,
    duration: '01:44',
  },
  {
    id: 'p-07',
    title: 'Flight Boarding Pass',
    fileName: 'Screenshot_20261117-0722.png',
    albumId: 'screenshots',
    albumName: 'Screenshots',
    category: 'Screenshots',
    dateLabel: 'Nov 17 · 7:22 AM',
    sizeMb: 34.5,
    imageUrl: '',
    screenshotVariant: 'boarding',
    fallbackGradient: 'from-[#1F1B3A] via-[#2B1F54] to-[#12121B]',
    resolution: '1080 × 2400',
  },
  {
    id: 'p-08',
    title: 'Rooftop Burst #04',
    fileName: 'PXL_20261124_184214_RAW.dng',
    albumId: 'camera',
    albumName: 'Camera',
    category: 'All Photos',
    dateLabel: 'Nov 24 · 6:42 PM',
    sizeMb: 82.4,
    imageUrl: IMG_ROOFTOP,
    imageStyle: 'scale-110 object-right-top brightness-95',
    fallbackGradient: 'from-pink-600 via-purple-700 to-slate-900',
    resolution: '4032 × 3024 RAW',
  },
  {
    id: 'p-09',
    title: 'Late Night Playlist Snap',
    fileName: 'Screenshot_20261116-0114.png',
    albumId: 'screenshots',
    albumName: 'Screenshots',
    category: 'Screenshots',
    dateLabel: 'Nov 16 · 1:14 AM',
    sizeMb: 26.8,
    imageUrl: '',
    screenshotVariant: 'playlist',
    fallbackGradient: 'from-[#182B24] via-[#131A26] to-[#0F0F14]',
    resolution: '1080 × 2400',
  },
  {
    id: 'p-10',
    title: 'Soundcheck Crowd Clip',
    fileName: 'VID_20261115_210819_4K.mp4',
    albumId: 'videos',
    albumName: 'Large Videos',
    category: 'Large Videos',
    dateLabel: 'Nov 15 · 9:08 PM',
    sizeMb: 518.2,
    imageUrl: IMG_CONCERT,
    imageStyle: 'scale-115 object-top saturate-125',
    fallbackGradient: 'from-fuchsia-600 via-violet-800 to-black',
    resolution: '4K · 60fps',
    isVideo: true,
    duration: '01:52',
  },
  {
    id: 'p-11',
    title: 'Group Chat Meme Spam',
    fileName: 'IMG-20261114-WA0118.png',
    albumId: 'whatsapp',
    albumName: 'WhatsApp',
    category: 'WhatsApp',
    dateLabel: 'Nov 14 · 8:31 PM',
    sizeMb: 54.0,
    imageUrl: '',
    screenshotVariant: 'chat',
    fallbackGradient: 'from-[#1D2434] via-[#1B182E] to-[#11111A]',
    resolution: '1080 × 1920',
  },
  {
    id: 'p-12',
    title: 'Cafe Aesthetic Draft',
    fileName: 'IG_EXPORT_20261113_992.jpg',
    albumId: 'instagram',
    albumName: 'Instagram',
    category: 'All Photos',
    dateLabel: 'Nov 13 · 3:04 PM',
    sizeMb: 19.5,
    imageUrl: IMG_MATCHA,
    imageStyle: 'scale-110 object-left contrast-105',
    fallbackGradient: 'from-lime-700 via-emerald-900 to-stone-950',
    resolution: '2160 × 2700',
  },
  {
    id: 'p-13',
    title: 'Ocean Drone Export',
    fileName: 'DL_BEACH_CLIP_4K.mp4',
    albumId: 'downloads',
    albumName: 'Downloads',
    category: 'Large Videos',
    dateLabel: 'Nov 12 · 6:19 PM',
    sizeMb: 712.4,
    imageUrl: IMG_COAST,
    imageStyle: 'scale-110 object-right',
    fallbackGradient: 'from-sky-500 via-amber-500 to-slate-900',
    resolution: '4K · 60fps',
    isVideo: true,
    duration: '02:41',
  },
  {
    id: 'p-14',
    title: 'Park Zoomies Burst',
    fileName: 'IMG-20261111-WA0089.jpg',
    albumId: 'whatsapp',
    albumName: 'WhatsApp',
    category: 'WhatsApp',
    dateLabel: 'Nov 11 · 5:12 PM',
    sizeMb: 38.4,
    imageUrl: IMG_PUPPY,
    imageStyle: 'scale-115 object-center',
    fallbackGradient: 'from-emerald-500 via-yellow-600 to-stone-900',
    resolution: '3024 × 4032',
  },
  {
    id: 'p-15',
    title: 'Split Bill Receipt',
    fileName: 'Screenshot_20261110-2045.png',
    albumId: 'screenshots',
    albumName: 'Screenshots',
    category: 'Screenshots',
    dateLabel: 'Nov 10 · 8:45 PM',
    sizeMb: 41.2,
    imageUrl: '',
    screenshotVariant: 'receipt',
    fallbackGradient: 'from-[#2A1925] via-[#1B1929] to-[#0F0F14]',
    resolution: '1080 × 2400',
  },
  // Pre-staged in Trash so Trash Review & live "freed" counter are immediately rich & interactive
  {
    id: 'p-16',
    title: 'Blurry Coffee Receipt',
    fileName: 'PXL_20261109_091204_BLUR.jpg',
    albumId: 'camera',
    albumName: 'Camera',
    category: 'All Photos',
    dateLabel: 'Nov 09 · 9:12 AM',
    sizeMb: 46.8,
    imageUrl: IMG_RECEIPT,
    imageStyle: 'scale-110 blur-[0.6px]',
    fallbackGradient: 'from-rose-900 via-zinc-900 to-black',
    resolution: '4032 × 3024',
    initialTrashed: true,
  },
  {
    id: 'p-17',
    title: 'Accidental Pocket Video',
    fileName: 'VID_20261108_192011.mp4',
    albumId: 'videos',
    albumName: 'Large Videos',
    category: 'Large Videos',
    dateLabel: 'Nov 08 · 7:20 PM',
    sizeMb: 482.6,
    imageUrl: IMG_CONCERT,
    imageStyle: 'brightness-75 scale-125',
    fallbackGradient: 'from-purple-950 via-zinc-900 to-black',
    resolution: '4K · 60fps',
    isVideo: true,
    duration: '01:36',
    initialTrashed: true,
  },
  {
    id: 'p-18',
    title: 'Duplicate WA Forward',
    fileName: 'VID-20261107-WA0201.mp4',
    albumId: 'whatsapp',
    albumName: 'WhatsApp',
    category: 'WhatsApp',
    dateLabel: 'Nov 07 · 12:04 PM',
    sizeMb: 196.4,
    imageUrl: IMG_COAST,
    imageStyle: 'brightness-90 saturate-75',
    fallbackGradient: 'from-slate-800 via-teal-950 to-black',
    resolution: '1080p · 30fps',
    isVideo: true,
    duration: '00:54',
    initialTrashed: true,
  },
];

export function formatStorage(mb: number): string {
  if (mb <= 0) return '0 MB';
  if (mb >= 1000) {
    return `${(mb / 1000).toFixed(1)} GB`;
  }
  return `${Math.round(mb)} MB`;
}
