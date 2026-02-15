import { Plus, Copy, Calendar, Users, BookOpen } from 'lucide-react'
import { createLesson, formatDate } from '../utils/storage'
import './HomePage.css'

export default function HomePage({ data, updateData, onNavigate, notify }) {
  const recentLessons = data.lessons
    .filter(l => !l.isArchived)
    .sort((a, b) => {
      if (!a.date) return 1
      if (!b.date) return -1
      return new Date(b.date) - new Date(a.date)
    })
    .slice(0, 10)

  const handleNewLesson = () => {
    const nextNumber = data.lessons.length > 0 
      ? Math.max(...data.lessons.map(l => l.number)) + 1 
      : 1

    const newLesson = createLesson(
      nextNumber,
      '',
      new Date().toISOString().split('T')[0]
    )

    updateData({ lessons: [...data.lessons, newLesson] })
    notify('New lesson created')
    onNavigate('lesson-detail', { lesson: newLesson })
  }

  const handleDuplicateLast = () => {
    if (data.lessons.length === 0) {
      notify('No lessons to duplicate', 'error')
      return
    }

    const lastLesson = [...data.lessons]
      .sort((a, b) => b.number - a.number)[0]

    const nextNumber = Math.max(...data.lessons.map(l => l.number)) + 1

    const newLesson = createLesson(
      nextNumber,
      lastLesson.title,
      new Date().toISOString().split('T')[0]
    )
    
    // Copy planned topics from last lesson
    newLesson.plannedTopics = [...lastLesson.plannedTopics]

    updateData({ lessons: [...data.lessons, newLesson] })
    notify('Lesson duplicated from lesson ' + lastLesson.number)
    onNavigate('lesson-detail', { lesson: newLesson })
  }
  const stats = {
    students: data.students.filter(s => !s.isArchived).length,
    topics: data.topics.filter(t => !t.isArchived).length,
    lessons: data.lessons.filter(l => !l.isArchived).length
  }

  return (
    <div className="page home-page">
      <div className="page-header">
        <h1 className="page-title">Dashboard</h1>
        <p className="page-subtitle">Overview & Quick Actions</p>
      </div>

      <div className="home-grid">
        {/* Quick actions */}
        <div className="card quick-actions-card">
          <h2 className="card-title">Quick Actions</h2>
          <div className="quick-actions">
            <button className="btn btn-primary action-button" onClick={handleNewLesson}>
              <Plus size={20} />
              <div>
                <div className="action-label">New Lesson</div>
                <div className="action-hint">Start fresh</div>
              </div>
            </button>
            <button className="btn btn-secondary action-button" onClick={handleDuplicateLast}>
              <Copy size={20} />
              <div>
                <div className="action-label">Copy Last Lesson</div>
                <div className="action-hint">Reuse plan</div>
              </div>
            </button>
          </div>
        </div>

        {/* Stats Ticker - Full Width */}
        <div className="stats-ticker">
          <div className="ticker-item" onClick={() => onNavigate('students')}>
            <Users size={20} />
            <span className="ticker-count">{stats.students}</span>
            <span className="ticker-label">Students</span>
          </div>
          <div className="ticker-separator"></div>
          <div className="ticker-item" onClick={() => onNavigate('topics')}>
            <BookOpen size={20} />
            <span className="ticker-count">{stats.topics}</span>
            <span className="ticker-label">Topics</span>
          </div>
          <div className="ticker-separator"></div>
          <div className="ticker-item" onClick={() => onNavigate('lessons')}>
            <Calendar size={20} />
            <span className="ticker-count">{stats.lessons}</span>
            <span className="ticker-label">Lessons</span>
          </div>
          <div className="ticker-separator"></div>
          <div className="ticker-item">
            <Calendar size={20} />
            <span className="ticker-count">{recentLessons.length > 0 ? formatDate(recentLessons[0].date) : 'None'}</span>
            <span className="ticker-label">Last Lesson</span>
          </div>
        </div>

        {/* Recent lessons */}
        <div className="card recent-lessons-card">
          <h2 className="card-title">Recent Lessons</h2>
          {recentLessons.length === 0 ? (
            <div className="empty-state">
              <p className="empty-state-text">No lessons yet. Create your first one!</p>
            </div>
          ) : (
            <div className="recent-lessons-list">
              {recentLessons.map(lesson => (
                <div key={lesson.id} className="recent-lesson-item" onClick={() => onNavigate('lesson-detail', { lesson })}>
                  <div className="lesson-number">#{lesson.number}</div>
                  <div className="lesson-info">
                    <div className="lesson-title">{lesson.title || 'Untitled Lesson'}</div>
                    <div className="lesson-date">{formatDate(lesson.date)}</div>
                  </div>
                  <Calendar size={16} className="lesson-icon" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
