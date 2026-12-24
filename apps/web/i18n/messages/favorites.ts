/** Bilingual copy for saving favorite components across catalog cards and DemoBench. */
const vi = {
  tierSaved: 'Đã lưu',
  emptySaved:
    'Chưa có component nào được lưu. Nhấn biểu tượng trái tim trên thẻ để lưu vào danh sách yêu thích.',
  saveLabel: 'Lưu',
  savedLabel: 'Đã lưu',
  saveComponent: (name: string) => `Lưu ${name} vào yêu thích`,
  unsaveComponent: (name: string) => `Bỏ lưu ${name} khỏi yêu thích`,
}

const en: typeof vi = {
  tierSaved: 'Saved',
  emptySaved: 'No saved components yet. Tap the heart on any card to build your favorites list.',
  saveLabel: 'Save',
  savedLabel: 'Saved',
  saveComponent: (name: string) => `Save ${name} to favorites`,
  unsaveComponent: (name: string) => `Remove ${name} from favorites`,
}

export const favoritesCopy = { vi, en }
