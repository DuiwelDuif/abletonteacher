// Storage utilities for persistent data with export/import
const STORAGE_KEY = 'amp-teacher-data';
const STORAGE_VERSION = 1;

export const SUBJECTS = ['Tech', 'Listening', 'Performance', 'Artist'];

// Default data structure
const getDefaultData = () => ({
  version: STORAGE_VERSION,
  students: [],
  topics: [],
  lessons: [],
  lastUpdate: new Date().toISOString()
});

// Load data from localStorage
export const loadData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return getDefaultData();
    
    const data = JSON.parse(stored);
    
    // Migrate if needed
    if (data.version !== STORAGE_VERSION) {
      return migrateData(data);
    }
    
    return data;
  } catch (error) {
    console.error('Error loading data:', error);
    return getDefaultData();
  }
};

// Save data to localStorage with quota handling
export const saveData = (data) => {
  try {
    data.lastUpdate = new Date().toISOString();
    const stringified = JSON.stringify(data);
    
    // Warn if approaching localStorage limit (5MB)
    const sizeInMB = new Blob([stringified]).size / 1024 / 1024;
    if (sizeInMB > 4) {
      console.warn(`Data size is ${sizeInMB.toFixed(2)}MB - approaching localStorage limit!`);
    }
    
    localStorage.setItem(STORAGE_KEY, stringified);
    return true;
  } catch (error) {
    // Handle quota exceeded error specifically
    if (error.name === 'QuotaExceededError' || error.code === 22) {
      console.error('localStorage quota exceeded! Data size too large.');
      console.error('Consider exporting your data and starting fresh, or archiving old lessons.');
      // Try to notify user through a more visible means
      alert('Storage quota exceeded! Your data is too large. Please export your data and consider archiving old lessons.');
      return false;
    }
    console.error('Error saving data:', error);
    return false;
  }
};

// Export data as JSON file
export const exportData = (data) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `amp-teacher-backup-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

// Import data from JSON file
export const importData = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const imported = JSON.parse(e.target.result);
        // Validate basic structure
        if (!imported.students || !imported.topics || !imported.lessons) {
          throw new Error('Invalid data format');
        }
        resolve(imported);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

// Migrate data between versions
const migrateData = (oldData) => {
  // Add migration logic here when version changes
  return { ...getDefaultData(), ...oldData, version: STORAGE_VERSION };
};

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

// Create a new lesson with proper structure
export const createLesson = (number, title = '', date = '') => ({
  id: generateId(),
  number,
  title,
  date,
  isArchived: false,
  plannedTopics: [],
  coveredTopics: [],
  studentsPresent: [],  // Array of student IDs who attended
  reflection: {
    intentions: '',
    reflection: '',
    energy: null,
    nextTime: ''
  },
  studentNotes: {}
});

// Date utilities with error handling
export const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  } catch (error) {
    console.error('Date formatting error:', error);
    return 'Invalid Date';
  }
};

export const getWeekNumber = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 0;
    const firstDayOfYear = new Date(date.getFullYear(), 0, 1);
    const pastDaysOfYear = (date - firstDayOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + firstDayOfYear.getDay() + 1) / 7);
  } catch (error) {
    console.error('Week number error:', error);
    return 0;
  }
};

export const getMonthYear = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long' });
  } catch (error) {
    console.error('Month/year formatting error:', error);
    return 'Invalid Date';
  }
};

export const getYear = (dateString) => {
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Unknown';
    return date.getFullYear().toString();
  } catch (error) {
    console.error('Year formatting error:', error);
    return 'Unknown';
  }
};

// Grouping utilities
export const groupLessons = (lessons, groupBy) => {
  const groups = {};
  
  lessons.forEach(lesson => {
    if (!lesson.date) {
      if (!groups['No Date']) groups['No Date'] = [];
      groups['No Date'].push(lesson);
      return;
    }
    
    let key;
    switch (groupBy) {
      case 'week':
        const weekNum = getWeekNumber(lesson.date);
        const year = new Date(lesson.date).getFullYear();
        key = `Week ${weekNum}, ${year}`;
        break;
      case 'month':
        key = getMonthYear(lesson.date);
        break;
      case 'year':
        key = getYear(lesson.date);
        break;
      default:
        key = 'All Lessons';
    }
    
    if (!groups[key]) groups[key] = [];
    groups[key].push(lesson);
  });
  
  // Sort lessons within groups by date (newest first)
  Object.keys(groups).forEach(key => {
    groups[key].sort((a, b) => {
      if (!a.date) return 1;
      if (!b.date) return -1;
      return new Date(b.date) - new Date(a.date);
    });
  });
  
  return groups;
};

// Seed demo topics
export const getDemoTopics = () => [
  // Tech
  { id: generateId(), subject: 'Tech', name: 'Compression & EQ', isArchived: false, isPinned: true },
  { id: generateId(), subject: 'Tech', name: 'MIDI Mapping', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Tech', name: 'Audio Routing', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Tech', name: 'Sample Manipulation', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Tech', name: 'Automation', isArchived: false, isPinned: false },
  
  // Listening
  { id: generateId(), subject: 'Listening', name: 'Critical Listening', isArchived: false, isPinned: true },
  { id: generateId(), subject: 'Listening', name: 'Genre Analysis', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Listening', name: 'Sound Design Elements', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Listening', name: 'Mix Balance', isArchived: false, isPinned: false },
  
  // Performance
  { id: generateId(), subject: 'Performance', name: 'Live Session Flow', isArchived: false, isPinned: true },
  { id: generateId(), subject: 'Performance', name: 'Clip Launching', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Performance', name: 'Transitions', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Performance', name: 'Controller Technique', isArchived: false, isPinned: false },
  
  // Artist
  { id: generateId(), subject: 'Artist', name: 'Creative Process', isArchived: false, isPinned: true },
  { id: generateId(), subject: 'Artist', name: 'Arrangement Concepts', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Artist', name: 'Project Organization', isArchived: false, isPinned: false },
  { id: generateId(), subject: 'Artist', name: 'Finishing Tracks', isArchived: false, isPinned: false },
];
