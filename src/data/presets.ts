import sampleStudioImg from '../assets/images/sample_architectural_studio_1798126762740.jpg';
import sampleCeramicImg from '../assets/images/sample_artisan_ceramic_1798126763117.jpg';
import sampleAlpineImg from '../assets/images/sample_alpine_landscape_1798126763154.jpg';
import { OutputFormat, SamplePhoto, SocialPreset } from '../types/image';

export const FORMAT_META: Record<
  OutputFormat,
  { label: string; ext: string; mime: OutputFormat; lossy: boolean; note: string }
> = {
  'image/jpeg': {
    label: 'JPG',
    ext: 'jpg',
    mime: 'image/jpeg',
    lossy: true,
    note: 'Best for photography & small file sizes',
  },
  'image/png': {
    label: 'PNG',
    ext: 'png',
    mime: 'image/png',
    lossy: false,
    note: 'Lossless quality with transparency support',
  },
  'image/webp': {
    label: 'WEBP',
    ext: 'webp',
    mime: 'image/webp',
    lossy: true,
    note: 'Modern web format with superior compression',
  },
};

export const SOCIAL_PRESETS: SocialPreset[] = [
  { id: 'ig-square', platform: 'Instagram', label: 'Square Post', width: 1080, height: 1080 },
  { id: 'ig-portrait', platform: 'Instagram', label: 'Portrait Post', width: 1080, height: 1350 },
  { id: 'ig-story', platform: 'Instagram', label: 'Story / Reel', width: 1080, height: 1920 },
  { id: 'yt-thumb', platform: 'YouTube', label: 'Thumbnail', width: 1280, height: 720 },
  { id: 'li-banner', platform: 'LinkedIn', label: 'Cover Banner', width: 1584, height: 396 },
  { id: 'x-post', platform: 'X / Twitter', label: 'Feed Image', width: 1600, height: 900 },
  { id: 'fb-cover', platform: 'Facebook', label: 'Page Cover', width: 820, height: 312 },
  { id: 'og-share', platform: 'Web / SEO', label: 'Open Graph', width: 1200, height: 630 },
  { id: 'hd-1080', platform: 'Display', label: 'Full HD', width: 1920, height: 1080 },
];

export const SAMPLE_PHOTOS: SamplePhoto[] = [
  {
    id: 'studio',
    title: 'Minimalist Daylight Studio',
    category: 'Architecture',
    src: sampleStudioImg,
    filename: 'architectural-studio.jpg',
  },
  {
    id: 'ceramic',
    title: 'Matte Ceramic Carafe',
    category: 'Product Photography',
    src: sampleCeramicImg,
    filename: 'artisan-ceramic-carafe.jpg',
  },
  {
    id: 'alpine',
    title: 'Alpine Ridge at Golden Hour',
    category: 'Landscape',
    src: sampleAlpineImg,
    filename: 'alpine-golden-hour.jpg',
  },
];

export const FAQ_ITEMS = [
  {
    question: 'Are my images uploaded to a server?',
    answer:
      'No. CrispScale processes every image locally inside your browser using the HTML5 Canvas API. Your files never leave your device, making it safe for private photos, client assets, and confidential documents.',
  },
  {
    question: 'Which image formats are supported for upload and conversion?',
    answer:
      'You can upload JPG, JPEG, PNG, and WEBP files and convert between JPG, PNG, and WEBP in a single workflow without losing visual clarity.',
  },
  {
    question: 'How does CrispScale keep resized images sharp?',
    answer:
      'When shrinking an image by more than 50%, CrispScale applies progressive multi-step downsampling with high-quality bicubic smoothing instead of a single harsh resize pass, preserving fine edges and textures.',
  },
  {
    question: 'Why does the quality slider disable when PNG is selected?',
    answer:
      'PNG uses lossless compression, meaning pixel data is preserved identically at 100% fidelity. To reduce file size significantly while keeping transparency, convert your image to WEBP or adjust pixel dimensions.',
  },
  {
    question: 'What happens to transparent backgrounds when converting PNG to JPG?',
    answer:
      'Because the JPG format does not support transparency, CrispScale automatically composites transparent pixels onto a crisp white background so your exported image never turns black.',
  },
  {
    question: 'Is there any limit on image count or file size?',
    answer:
      'There are no daily quotas, accounts, or watermarks. You can resize as many images as your device memory supports, with an optimal browser processing range up to 50 MB per image.',
  },
];
