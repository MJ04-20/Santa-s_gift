export interface MemoryPhoto {
  id: number;
  src: string;
  title: string;
  caption: string;
  dateLabel: string;
  accentColor: string;
}

const BASE = import.meta.env.BASE_URL;

/**
 * Centralized 18-photo memory gallery manifest for Act 3.
 * Ordered as a storytelling arc from playful arrivals to sunlit bridge shadows.
 */
export const MEMORY_PHOTOS: MemoryPhoto[] = [
  {
    id: 1,
    src: `${BASE}images/photo-1.jpg`,
    title: 'Twin Frames',
    caption: 'Matching glasses, soft smiles, and the folk-art wall that kicked off our day.',
    dateLabel: 'Chapter I',
    accentColor: '#f5be5b',
  },
  {
    id: 2,
    src: `${BASE}images/photo-2.jpg`,
    title: 'Amber Glow',
    caption: 'Warm golden light on woven bamboo — calm, cozy, and completely in our own world.',
    dateLabel: 'Chapter II',
    accentColor: '#f3a683',
  },
  {
    id: 3,
    src: `${BASE}images/photo-3.jpg`,
    title: 'Main Character Energy',
    caption: 'How you turn even a pink gallery wall into the funniest pose of the day.',
    dateLabel: 'Chapter III',
    accentColor: '#e87a90',
  },
  {
    id: 4,
    src: `${BASE}images/photo-4.jpg`,
    title: 'Upside-Down Goofiness',
    caption: 'Only you could lean in upside down and still make the best selfie ever.',
    dateLabel: 'Chapter IV',
    accentColor: '#7ec8e3',
  },
  {
    id: 5,
    src: `${BASE}images/photo-5.jpg`,
    title: 'That Sideways Smile',
    caption: 'I gave a calm thumbs-up while you looked over like you already knew my heart.',
    dateLabel: 'Chapter V',
    accentColor: '#f7d794',
  },
  {
    id: 6,
    src: `${BASE}images/photo-6.jpg`,
    title: 'Head in the Clouds',
    caption: 'Doodles, little hearts, and clouds — somehow still not as cute as this frame.',
    dateLabel: 'Chapter VI',
    accentColor: '#cf6a87',
  },
  {
    id: 7,
    src: `${BASE}images/photo-7.jpg`,
    title: 'One Busy Human',
    caption: 'Even in the middle of busy days, pausing beside you makes everything quiet down.',
    dateLabel: 'Chapter VII',
    accentColor: '#95afc0',
  },
  {
    id: 8,
    src: `${BASE}images/photo-8.jpg`,
    title: 'Sunlit Pavilion',
    caption: 'Sunlight filtering through the leaves while you leaned right in — pure peace.',
    dateLabel: 'Chapter VIII',
    accentColor: '#f5be5b',
  },
  {
    id: 9,
    src: `${BASE}images/photo-9.jpg`,
    title: 'Side by Side',
    caption: 'Looking out at the glowing lights together — my favorite place is right beside you.',
    dateLabel: 'Chapter IX',
    accentColor: '#ff7979',
  },
  {
    id: 10,
    src: `${BASE}images/photo-10.jpg`,
    title: 'Our Own Little World',
    caption: 'Carved timber, painted murals, and the quiet way everything fades when we look at each other.',
    dateLabel: 'Chapter X',
    accentColor: '#f3a683',
  },
  {
    id: 11,
    src: `${BASE}images/photo-11.jpg`,
    title: 'Warmest Hug',
    caption: 'Wrapped around you under the glowing branches — a moment I never wanted to rush.',
    dateLabel: 'Chapter XI',
    accentColor: '#e87a90',
  },
  {
    id: 12,
    src: `${BASE}images/photo-12.jpg`,
    title: 'One Whole Heart',
    caption: 'Two halves coming together under the colorful lights — effortless, just like us.',
    dateLabel: 'Chapter XII',
    accentColor: '#ff7979',
  },
  {
    id: 13,
    src: `${BASE}images/photo-13.jpg`,
    title: 'Close & Cozy',
    caption: 'Heads leaning together, fingers quietly tangled — my favorite kind of closeness.',
    dateLabel: 'Chapter XIII',
    accentColor: '#f7d794',
  },
  {
    id: 14,
    src: `${BASE}images/photo-14.jpg`,
    title: 'Cheek to Cheek',
    caption: 'No filters, no noise, just that soft smile right next to mine.',
    dateLabel: 'Chapter XIV',
    accentColor: '#cf6a87',
  },
  {
    id: 15,
    src: `${BASE}images/photo-15.jpg`,
    title: 'Tied Together',
    caption: 'Red and golden threads on both our wrists — a tiny promise carried everywhere.',
    dateLabel: 'Chapter XV',
    accentColor: '#ff7979',
  },
  {
    id: 16,
    src: `${BASE}images/photo-16.jpg`,
    title: 'Holding On',
    caption: 'Rose-gold watch, sacred thread, and fingers laced tightly — never letting go.',
    dateLabel: 'Chapter XVI',
    accentColor: '#f5be5b',
  },
  {
    id: 17,
    src: `${BASE}images/photo-17.jpg`,
    title: 'High-Five Shadows',
    caption: 'Long afternoon light stretching across the bridge as we celebrated the simplest joy.',
    dateLabel: 'Chapter XVII',
    accentColor: '#7ec8e3',
  },
  {
    id: 18,
    src: `${BASE}images/photo-18.jpg`,
    title: 'Even Our Shadows',
    caption: 'Merry Christmas, Mahima — even our shadows know how to make a heart together.',
    dateLabel: 'Chapter XVIII',
    accentColor: '#e87a90',
  },
];
