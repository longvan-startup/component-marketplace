export interface GlyphCubeLabels {
  stageLabel: string
  modeSymbols: string
  modeNumbers: string
  modeBinary: string
  pulse: string
  hint: string
}

export const DEFAULT_GLYPH_CUBE_LABELS: GlyphCubeLabels = {
  stageLabel: 'Isometric 3D dot cube morphing into glyphs and digits on hover',
  modeSymbols: 'Symbols (#@%*)',
  modeNumbers: 'Digits (0-9)',
  modeBinary: 'Binary (01)',
  pulse: 'Sweep pulse',
  hint: 'Move across all three isometric faces to morph dots into symbols or digits',
}
