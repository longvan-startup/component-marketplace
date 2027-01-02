import type { DemoGuide } from '../../../../features/demo/demo-manifest'

const vi: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Chạy `npx luva-ui add spectrum-audio-player` rồi import `<AudioSpectrumPlayer />`.',
  usage: `'use client'

import { AudioSpectrumPlayer } from '@/components/luva/spectrum-audio-player/spectrum-audio-player'

export function MusicDeck() {
  return (
    <AudioSpectrumPlayer
      barCount={24}
      palette="violet"
      onPlayChange={(playing) => console.log('Playing:', playing)}
    />
  )
}`,
  props: [
    {
      name: 'tracks',
      type: 'readonly SpectrumTrack[]',
      defaultValue: '3 bản mẫu synth',
      description: 'Danh sách bài nhạc gồm tiêu đề, nghệ sĩ, BPM và dãy nốt synth.',
    },
    {
      name: 'barCount',
      type: 'number',
      defaultValue: '24',
      description: 'Số lượng cột sóng âm thanh nhảy lên xuống (12 đến 32 cột).',
    },
    {
      name: 'palette',
      type: "'violet' | 'emerald' | 'sunset'",
      defaultValue: "'violet'",
      description: 'Bảng màu gradient cho dãy cột sóng âm thanh.',
    },
  ],
  behavior: [
    'Bấm Phát nhạc để kích hoạt bộ phân tích tần số Web Audio AnalyserNode FFT thời gian thực.',
    '24 cột sóng âm thanh nhảy lên theo nhịp bass/giai điệu kèm các đỉnh peak-hold rơi theo trọng lực.',
    'Tự dừng vòng lặp khung hình về 0% CPU khi tạm dừng phát nhạc.',
  ],
  license: 'MIT',
}

const en: DemoGuide = {
  requirements: ['React 19', 'Tailwind CSS v4'],
  install: 'Run `npx luva-ui add spectrum-audio-player` and import `<AudioSpectrumPlayer />`.',
  usage: `'use client'

import { AudioSpectrumPlayer } from '@/components/luva/spectrum-audio-player/spectrum-audio-player'

export function MusicDeck() {
  return (
    <AudioSpectrumPlayer
      barCount={24}
      palette="violet"
      onPlayChange={(playing) => console.log('Playing:', playing)}
    />
  )
}`,
  props: [
    {
      name: 'tracks',
      type: 'readonly SpectrumTrack[]',
      defaultValue: '3 sample tracks',
      description: 'Track list with title, artist, BPM, duration, and synth sequence.',
    },
    {
      name: 'barCount',
      type: 'number',
      defaultValue: '24',
      description: 'Number of bouncing vertical equalizer columns (12 to 32).',
    },
    {
      name: 'palette',
      type: "'violet' | 'emerald' | 'sunset'",
      defaultValue: "'violet'",
      description: 'Color gradient theme for the live spectrum columns.',
    },
  ],
  behavior: [
    'Press Play to drive live Web Audio playback through a real AnalyserNode FFT pipeline.',
    'Vertical volume columns react to bass kicks and melodies with smooth gravity peak-hold caps.',
    'Sleeps to 0% idle CPU immediately when paused.',
  ],
  license: 'MIT',
}

export const spectrumAudioPlayerGuide = { vi, en }
