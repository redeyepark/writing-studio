import { SavedStyle } from '@/types/style';

const STORAGE_KEY = 'writing-studio-styles';

export function getSavedStyles(): SavedStyle[] {
  if (typeof window === 'undefined') return [];
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
}

export function saveStyle(style: SavedStyle): void {
  const styles = getSavedStyles();
  styles.unshift(style); // newest first
  localStorage.setItem(STORAGE_KEY, JSON.stringify(styles));
}

export function deleteStyle(id: string): void {
  const styles = getSavedStyles().filter(s => s.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(styles));
}

export function getStyleById(id: string): SavedStyle | undefined {
  return getSavedStyles().find(s => s.id === id);
}
