import { ArrowLeft } from 'lucide-react'
import { SUBJECTS, formatDate } from '../utils/storage'
import './StudentDetail.css'

export default function StudentDetail({ student, data, onBack }) {
  const lessonHistory = data.lessons
    .filter(lesson => lesson.studentNotes && lesson.studentNotes[student.id])
    .sort((a, b) => {
      if (!a.date) return 1
      if (!b.date) return -1
      return new Date(b.date) - new Date(a.date)
    })

  return (
    <div className="page student-detail-page">
      <button className="btn btn-secondary back-button" onClick={onBack}>
        <ArrowLeft size={20} />
        Back to Students
      </button>

      <div className="page-header">
        <h1 className="page-title">{student.name}</h1>
        <p className="page-subtitle">
          {lessonHistory.length} lesson{lessonHistory.length !== 1 ? 's' : ''} recorded
        </p>
      </div>

      {lessonHistory.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-state-text">No lesson history yet</p>
        </div>
      ) : (
        <div className="lesson-history">
          {lessonHistory.map(lesson => {
            const notes = lesson.studentNotes[student.id]
            return (
              <div key={lesson.id} className="card history-card">
                <div className="history-header">
                  <div>
                    <h3 className="history-title">
                      Lesson #{lesson.number} {lesson.title && `- ${lesson.title}`}
                    </h3>
                    <div className="history-date">{formatDate(lesson.date)}</div>
                  </div>
                </div>

                <div className="history-grid">
                  {SUBJECTS.map(subject => {
                    const key = subject.toLowerCase()
                    const level = notes[`${key}Level`]
                    const note = notes[`${key}Notes`]

                    if (!level && !note) return null

                    return (
                      <div key={subject} className="history-subject">
                        <div className="subject-header">
                          <strong>{subject}</strong>
                          {level && <span className="level-badge">Level {level}</span>}
                        </div>
                        {note && <p className="subject-note">{note}</p>}
                      </div>
                    )
                  })}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
