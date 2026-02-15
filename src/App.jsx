import { useState, useEffect, useCallback, useRef } from 'react'
import { Home, Users, BookOpen, FileText, Download, Upload, Menu, X, Keyboard } from 'lucide-react'
import HomePage from './components/HomePage'
import StudentsPage from './components/StudentsPage'
import StudentDetail from './components/StudentDetail'
import TopicsPage from './components/TopicsPage'
import LessonsPage from './components/LessonsPage'
import LessonDetail from './components/LessonDetail'
import LessonPrint from './components/LessonPrint'
import { loadData, saveData, exportData, importData } from './utils/storage'
import { SHORTCUTS, matchesShortcut, formatShortcut } from './utils/shortcuts'
import './App.css'

function App() {
  const [data, setData] = useState(() => loadData())
  const [currentView, setCurrentView] = useState('home')
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [selectedLesson, setSelectedLesson] = useState(null)
  const [showMenu, setShowMenu] = useState(false)
  const [showShortcuts, setShowShortcuts] = useState(false)
  const [notification, setNotification] = useState(null)
  const [isImporting, setIsImporting] = useState(false)
  const notificationTimerRef = useRef(null)

  // Save data whenever it changes
  useEffect(() => {
    saveData(data)
  }, [data])

  // Cleanup notification timer on unmount
  useEffect(() => {
    return () => {
      if (notificationTimerRef.current) {
        clearTimeout(notificationTimerRef.current)
      }
    }
  }, [])

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event) => {
      // Don't trigger shortcuts when typing in inputs
      if (event.target.tagName === 'INPUT' || 
          event.target.tagName === 'TEXTAREA' || 
          event.target.isContentEditable) {
        return;
      }

      if (matchesShortcut(event, SHORTCUTS.GO_HOME)) {
        event.preventDefault();
        navigate('home');
      } else if (matchesShortcut(event, SHORTCUTS.GO_STUDENTS)) {
        event.preventDefault();
        navigate('students');
      } else if (matchesShortcut(event, SHORTCUTS.GO_TOPICS)) {
        event.preventDefault();
        navigate('topics');
      } else if (matchesShortcut(event, SHORTCUTS.GO_LESSONS)) {
        event.preventDefault();
        navigate('lessons');
      } else if (matchesShortcut(event, SHORTCUTS.EXPORT)) {
        event.preventDefault();
        try {
          exportData(data)
          notify('Data exported successfully')
        } catch (error) {
          notify('Export failed: ' + error.message, 'error')
        }
      } else if (event.key === '?' && !event.ctrlKey && !event.metaKey) {
        event.preventDefault();
        setShowShortcuts(true);
      } else if (event.key === 'Escape') {
        setShowShortcuts(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data])

  // Show notification with proper timer cleanup
  const notify = useCallback((message, type = 'success') => {
    // Clear any existing notification timer
    if (notificationTimerRef.current) {
      clearTimeout(notificationTimerRef.current)
    }
    
    setNotification({ message, type })
    
    // Set new timer and store reference
    notificationTimerRef.current = setTimeout(() => {
      setNotification(null)
      notificationTimerRef.current = null
    }, 3000)
  }, [])

  // Navigation - memoized to prevent keyboard shortcut listener recreation
  const navigate = useCallback((view, params = {}) => {
    setCurrentView(view)
    setSelectedStudent(params.student || null)
    setSelectedLesson(params.lesson || null)
    setShowMenu(false)
    window.scrollTo(0, 0)
  }, [])

  // Data operations
  const updateData = (updates) => {
    setData(prev => ({ ...prev, ...updates }))
  }

  // Export/Import
  const handleExport = useCallback(() => {
    try {
      exportData(data)
      notify('Data exported successfully')
    } catch (error) {
      notify('Export failed: ' + error.message, 'error')
    }
  }, [data, notify])

  const handleImport = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setIsImporting(true)
    notify('Importing data...', 'info')

    try {
      const imported = await importData(file)
      setData(imported)
      notify('Data imported successfully! Reloading...')
      // Brief delay to show success message before reload
      setTimeout(() => window.location.reload(), 1000)
    } catch (error) {
      notify('Failed to import data: ' + error.message, 'error')
    } finally {
      setIsImporting(false)
      event.target.value = ''
    }
  }

  // Render current view
  const renderView = () => {
    if (currentView === 'lesson-print' && selectedLesson) {
      return <LessonPrint lesson={selectedLesson} data={data} onBack={() => navigate('lesson-detail', { lesson: selectedLesson })} />
    }

    if (currentView === 'lesson-detail' && selectedLesson) {
      return <LessonDetail lesson={selectedLesson} data={data} updateData={updateData} onBack={() => navigate('lessons')} onPrint={() => navigate('lesson-print', { lesson: selectedLesson })} notify={notify} />
    }

    if (currentView === 'student-detail' && selectedStudent) {
      return <StudentDetail student={selectedStudent} data={data} onBack={() => navigate('students')} />
    }

    switch (currentView) {
      case 'students':
        return <StudentsPage data={data} updateData={updateData} onViewStudent={(student) => navigate('student-detail', { student })} notify={notify} />
      case 'topics':
        return <TopicsPage data={data} updateData={updateData} notify={notify} />
      case 'lessons':
        return <LessonsPage data={data} updateData={updateData} onViewLesson={(lesson) => navigate('lesson-detail', { lesson })} notify={notify} />
      default:
        return <HomePage data={data} updateData={updateData} onNavigate={navigate} notify={notify} />
    }
  }

  const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'topics', label: 'Topics', icon: BookOpen },
    { id: 'lessons', label: 'Lessons', icon: FileText },
  ]

  return (
    <div className="app">
      {/* Notification */}
      {notification && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      {/* Header */}
      <header className="app-header no-print">
        <div className="header-content">
          <div className="header-left">
            <button className="menu-toggle" onClick={() => setShowMenu(!showMenu)}>
              {showMenu ? <X size={24} /> : <Menu size={24} />}
            </button>
            <h1 className="app-title">AMP Teacher</h1>
          </div>
          
          <nav className={`main-nav ${showMenu ? 'show' : ''}`}>
            {navItems.map(item => (
              <button
                key={item.id}
                className={`nav-button ${currentView === item.id ? 'active' : ''}`}
                onClick={() => navigate(item.id)}
              >
                <item.icon size={20} />
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="header-actions">
            <button 
              className="icon-button" 
              onClick={() => setShowShortcuts(true)} 
              title="Keyboard shortcuts (?)"
            >
              <Keyboard size={20} />
            </button>
            <button className="icon-button" onClick={handleExport} title="Export data">
              <Download size={20} />
            </button>
            <label className={`icon-button ${isImporting ? 'disabled' : ''}`} title={isImporting ? 'Importing...' : 'Import data'}>
              <Upload size={20} />
              <input type="file" accept=".json" onChange={handleImport} disabled={isImporting} style={{ display: 'none' }} />
            </label>
          </div>
        </div>
      </header>

      {/* Shortcuts modal */}
      {showShortcuts && (
        <div className="modal-overlay" onClick={() => setShowShortcuts(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Keyboard Shortcuts</h2>
              <button className="modal-close" onClick={() => setShowShortcuts(false)}>
                <X size={20} />
              </button>
            </div>
            <div className="shortcuts-list">
              <div className="shortcut-group">
                <h3>Navigation</h3>
                <div className="shortcut-item">
                  <span className="shortcut-key">{formatShortcut(SHORTCUTS.GO_HOME)}</span>
                  <span className="shortcut-desc">{SHORTCUTS.GO_HOME.description}</span>
                </div>
                <div className="shortcut-item">
                  <span className="shortcut-key">{formatShortcut(SHORTCUTS.GO_STUDENTS)}</span>
                  <span className="shortcut-desc">{SHORTCUTS.GO_STUDENTS.description}</span>
                </div>
                <div className="shortcut-item">
                  <span className="shortcut-key">{formatShortcut(SHORTCUTS.GO_TOPICS)}</span>
                  <span className="shortcut-desc">{SHORTCUTS.GO_TOPICS.description}</span>
                </div>
                <div className="shortcut-item">
                  <span className="shortcut-key">{formatShortcut(SHORTCUTS.GO_LESSONS)}</span>
                  <span className="shortcut-desc">{SHORTCUTS.GO_LESSONS.description}</span>
                </div>
              </div>
              <div className="shortcut-group">
                <h3>Actions</h3>
                <div className="shortcut-item">
                  <span className="shortcut-key">{formatShortcut(SHORTCUTS.EXPORT)}</span>
                  <span className="shortcut-desc">{SHORTCUTS.EXPORT.description}</span>
                </div>
                <div className="shortcut-item">
                  <span className="shortcut-key">?</span>
                  <span className="shortcut-desc">Show this help</span>
                </div>
                <div className="shortcut-item">
                  <span className="shortcut-key">Esc</span>
                  <span className="shortcut-desc">Close modals</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}
      <main className="app-main">
        {renderView()}
      </main>
    </div>
  )
}

export default App
