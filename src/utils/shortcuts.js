// Keyboard shortcuts utility
export const SHORTCUTS = {
  NEW_LESSON: { key: 'n', ctrl: true, description: 'Create new lesson' },
  SAVE: { key: 's', ctrl: true, description: 'Save current lesson' },
  SEARCH: { key: 'k', ctrl: true, description: 'Quick search (coming soon)' },
  EXPORT: { key: 'e', ctrl: true, shift: true, description: 'Export data' },
  IMPORT: { key: 'i', ctrl: true, shift: true, description: 'Import data' },
  GO_HOME: { key: 'h', ctrl: true, description: 'Go to home' },
  GO_STUDENTS: { key: '1', ctrl: true, description: 'Go to students' },
  GO_TOPICS: { key: '2', ctrl: true, description: 'Go to topics' },
  GO_LESSONS: { key: '3', ctrl: true, description: 'Go to lessons' },
};

// Helper to check if a keyboard event matches a shortcut
export const matchesShortcut = (event, shortcut) => {
  const ctrlKey = event.ctrlKey || event.metaKey;
  
  if (shortcut.ctrl && !ctrlKey) return false;
  if (shortcut.shift && !event.shiftKey) return false;
  if (event.key.toLowerCase() !== shortcut.key.toLowerCase()) return false;
  
  return true;
};

// Format shortcut for display
export const formatShortcut = (shortcut) => {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  const parts = [];
  
  if (shortcut.ctrl) parts.push(isMac ? '⌘' : 'Ctrl');
  if (shortcut.shift) parts.push('Shift');
  parts.push(shortcut.key.toUpperCase());
  
  return parts.join('+');
};
