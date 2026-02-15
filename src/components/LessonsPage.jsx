import { useState } from 'react'
import { Plus, Eye, Printer, Archive, Trash2 } from 'lucide-react'
import { createLesson, groupLessons, formatDate } from '../utils/storage'
import './LessonsPage.css'

export default function LessonsPage({ data, updateData, onViewLesson, notify }) {
  const [groupBy, setGroupBy] = useState('month')
  const [newLessonTitle, setNewLessonTitle] = useState('')
  const [newLessonDate, setNewLessonDate] = useState(new Date().toISOString().split('T')[0])

  const activeLessons = data.lessons.filter(l => !l.isArchived)
  const groups = groupLessons(activeLessons, groupBy)
  const groupKeys = Object.keys(groups).sort().reverse()

  const handleAddLesson = (e) => {
    e.preventDefault()
    
    const nextNumber = data.lessons.length > 0 
      ? Math.max(...data.lessons.map(l => l.number)) + 1 
      : 1

    const newLesson = createLesson(
      nextNumber,
      newLessonTitle.trim(),
      newLessonDate
    )

    updateData({ lessons: [...data.lessons, newLesson] })
    setNewLessonTitle('')
    notify('Lesson created')
    onViewLesson(newLesson)
  }

  const handleArchive = (lesson) => {
    updateData({
      lessons: data.lessons.map(l =>
        l.id === lesson.id ? { ...l, isArchived: true } : l
      )
    })
    notify('Lesson archived')
  }

  const handleDelete = (lesson) => {
    if (!confirm(`Delete lesson #${lesson.number}? This cannot be undone.`)) return

    updateData({
      lessons: data.lessons.filter(l => l.id !== lesson.id)
    })
    notify('Lesson deleted')
  }

  return (
    <div className="page lessons-page">
      <div className="page-header">
        <h1 className="page-title">Lessons</h1>
        <p className="page-subtitle">Plan and track your teaching sessions</p>
      </div>

      <div className="card">
        <form onSubmit={handleAddLesson} className="add-lesson-form">
          <input
            type="text"
            placeholder="Lesson title (optional)..."
            value={newLessonTitle}
            onChange={(e) => setNewLessonTitle(e.target.value)}
            className="lesson-title-input"
          />
          <input
            type="date"
            value={newLessonDate}
            onChange={(e) => setNewLessonDate(e.target.value)}
            className="lesson-date-input"
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={20} />
            Add Lesson
          </button>
        </form>
      </div>

      <div className="lessons-controls">
        <div className="group-selector">
          <label>Group by:</label>
          <select value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
            <option value="week">Week</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
        </div>
      </div>

      {activeLessons.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-state-text">No lessons yet. Add one above!</p>
        </div>
      ) : (
        <div className="lessons-groups">
          {groupKeys.map(groupKey => (
            <div key={groupKey} className="lesson-group">
              <h2 className="group-title">{groupKey}</h2>
              <div className="group-lessons">
                {groups[groupKey].map(lesson => (
                  <div key={lesson.id} className="lesson-card">
                    <div className="lesson-info">
                      <div className="lesson-number">#{lesson.number}</div>
                      <div className="lesson-details">
                        <div className="lesson-title">{lesson.title || 'Untitled'}</div>
                        <div className="lesson-date">{formatDate(lesson.date)}</div>
                      </div>
                    </div>

                    <div className="lesson-actions">
                      <button
                        className="btn btn-small btn-primary"
                        onClick={() => onViewLesson(lesson)}
                      >
                        <Eye size={16} />
                        Open
                      </button>
                      <button
                        className="btn btn-small btn-secondary"
                        onClick={() => handleArchive(lesson)}
                      >
                        <Archive size={16} />
                      </button>
                      <button
                        className="btn btn-small btn-danger"
                        onClick={() => handleDelete(lesson)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
