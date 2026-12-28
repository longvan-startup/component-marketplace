/** Deprecation badge on catalog cards and the notice in the component popup. */
const vi = {
  badge: 'Ngừng hỗ trợ',
  fallback:
    'Component này đã ngừng hỗ trợ. Bạn vẫn cài được, nhưng nên chọn component khác cho dự án mới.',
}

const en: typeof vi = {
  badge: 'Deprecated',
  fallback:
    'This component is deprecated. You can still install it, but pick another one for new projects.',
}

export const deprecation = { vi, en }
