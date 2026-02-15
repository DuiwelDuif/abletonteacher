import { useState, useEffect, useCallback } from 'react'
import { ArrowLeft, Printer, Save, AlertCircle } from 'lucide-react'
import { SUBJECTS } from '../utils/storage'
import './LessonDetail.css'

export default function LessonDetail({ lesson, data, updateData, onBack, onPrint, notify }) {
  const [title, setTitle] = useState(lesson.title || '')
  const [date, setDate] = useState(lesson.date || '')
  const [reflection, setReflection] = useState(lesson.reflection || {})
  const [studentNotes, setStudentNotes] = useState(lesson.studentNotes || {})
  const [selectedTopics, setSelectedTopics] = useState(lesson.coveredTopics || [])
  const [studentsPresent, setStudentsPresent] = useState(lesson.studentsPresent || [])
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false)
  const [lastSaved, setLastSaved] = useState(null)

  // Sync local state when lesson prop changes
  useEffect(() => {
    setTitle(lesson.title || '')
    setDate(lesson.date || '')
    setReflection(lesson.reflection || {})
    setStudentNotes(lesson.studentNotes || {})
    setSelectedTopics(lesson.coveredTopics || [])
    setStudentsPresent(lesson.studentsPresent || [])
    setHasUnsavedChanges(false)
  }, [lesson.id])

  // Mark as changed when any field updates
  useEffect(() => {
    if (lastSaved !== null) {
      setHasUnsavedChanges(true)
    }
  }, [title, date, reflection, studentNotes, selectedTopics, studentsPresent])

  // Auto-save with debouncing
  useEffect(() => {
    if (!hasUnsavedChanges) return

    const autoSaveTimer = setTimeout(() => {
      handleSave(true)
    }, 2000)

    return () => clearTimeout(autoSaveTimer)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hasUnsavedChanges])

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      if (hasUnsavedChanges) {
        e.preventDefault()
        e.returnValue = ''
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [hasUnsavedChanges])

  const activeStudents = data.students.filter(s => !s.isArchived)
  const activeTopics = data.topics.filter(t => !t.isArchived)

  const handleSave = useCallback((silent = false) => {
    const updated = data.lessons.map(l =>
      l.id === lesson.id
        ? { ...l, title, date, reflection, studentNotes, coveredTopics: selectedTopics, studentsPresent }
        : l
    )
    updateData({ lessons: updated })
    setHasUnsavedChanges(false)
    setLastSaved(new Date())
    if (!silent) {
      notify('Lesson saved')
    }
  }, [lesson.id, title, date, reflection, studentNotes, selectedTopics, studentsPresent, data.lessons, updateData, notify])

  const handleBackWithCheck = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved changes. Save before leaving?')) {
        handleSave()
        setTimeout(onBack, 100)
      } else {
        onBack()
      }
    } else {
      onBack()
    }
  }

  const handlePrintWithSave = () => {
    if (hasUnsavedChanges) {
      handleSave(true)
    }
    setTimeout(onPrint, 100)
  }

  const handleToggleTopic = (topicId) => {
    setSelectedTopics(prev =>
      prev.includes(topicId)
        ? prev.filter(id => id !== topicId)
        : [...prev, topicId]
    )
  }

  const handleToggleStudentPresent = (studentId) => {
    setStudentsPresent(prev =>
      prev.includes(studentId)
        ? prev.filter(id => id !== studentId)
        : [...prev, studentId]
    )
  }

  const handleStudentNote = (studentId, subject, field, value) => {
    setStudentNotes(prev => ({
      ...prev,
      [studentId]: {
        ...prev[studentId],
        [`${subject.toLowerCase()}${field}`]: value
      }
    }))
  }

  return (
    <div className="page lesson-detail-page">
      <div className="lesson-header">
        <button className="btn btn-secondary" onClick={handleBackWithCheck}>
          <ArrowLeft size={20} />
          Back
        </button>
        <div className="header-actions">
          {hasUnsavedChanges && (
            <span className="unsaved-indicator">
              <AlertCircle size={16} />
              Unsaved changes (auto-saving...)
            </span>
          )}
          {lastSaved && !hasUnsavedChanges && (
            <span className="saved-indicator">
              Saved at {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <button className="btn btn-secondary" onClick={handlePrintWithSave}>
            <Printer size={20} />
            Print
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => handleSave(false)}
            disabled={!hasUnsavedChanges}
          >
            <Save size={20} />
            {hasUnsavedChanges ? 'Save Now' : 'Saved'}
          </button>
        </div>
      </div>

      <div className="lesson-title-section">
        <input
          type="text"
          placeholder="Lesson title..."
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="title-input"
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="date-input"
        />
        <h1 className="lesson-number-display">Lesson #{lesson.number}</h1>
      </div>

      <div className="lesson-content">
        <div className="left-panel">
          <div className="card">
            <h2 className="section-title">Students</h2>
            
            {activeStudents.length === 0 ? (
              <p className="empty-text">No students. Add some first!</p>
            ) : (
              <>
                {/* Attendance Tracking */}
                <div className="attendance-section">
                  <h3 className="subsection-title">Attendance</h3>
                  <div className="attendance-list">
                    {activeStudents.map(student => (
                      <label key={student.id} className="attendance-item">
                        <input
                          type="checkbox"
                          checked={studentsPresent.includes(student.id)}
                          onChange={() => handleToggleStudentPresent(student.id)}
                        />
                        <span className="student-name-check">{student.name}</span>
                        <span className="attendance-count">
                          {studentsPresent.includes(student.id) ? '✓ Present' : ''}
                        </span>
                      </label>
                    ))}
                  </div>
                  <div className="attendance-summary">
                    {studentsPresent.length} of {activeStudents.length} present
                  </div>
                </div>

                {/* Student Notes */}
                <h3 className="subsection-title">Student Notes</h3>
                <div className="students-list">
                {activeStudents.map(student => (
                  <div key={student.id} className="student-section">
                    <h3 className="student-name">{student.name}</h3>
                    
                    <div className="student-subjects">
                      {SUBJECTS.map(subject => {
                        const key = subject.toLowerCase()
                        const notes = studentNotes[student.id] || {}
                        
                        return (
                          <div key={subject} className="subject-section">
                            <div className="subject-header">
                              <strong>{subject}</strong>
                              <select
                                value={notes[`${key}Level`] || ''}
                                onChange={(e) => handleStudentNote(student.id, subject, 'Level', e.target.value ? parseInt(e.target.value) : null)}
                                className="level-select"
                              >
                                <option value="">-</option>
                                {[1, 2, 3, 4, 5].map(n => (
                                  <option key={n} value={n}>Level {n}</option>
                                ))}
                              </select>
                            </div>
                            <textarea
                              placeholder="Notes..."
                              value={notes[`${key}Notes`] || ''}
                              onChange={(e) => handleStudentNote(student.id, subject, 'Notes', e.target.value)}
                              className="notes-textarea"
                            />
                          </div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
              </>
            )}
          </div>
        </div>

        <div className="right-panel">
          <div className="card">
            <h2 className="section-title">Reflection</h2>
            <div className="reflection-fields">
              <div className="field">
                <label>Intentions / What Worked</label>
                <textarea
                  value={reflection.intentions || ''}
                  onChange={(e) => setReflection(prev => ({ ...prev, intentions: e.target.value }))}
                  placeholder="What did you plan? What went well?"
                />
              </div>
              <div className="field">
                <label>Reflection / What Didn't</label>
                <textarea
                  value={reflection.reflection || ''}
                  onChange={(e) => setReflection(prev => ({ ...prev, reflection: e.target.value }))}
                  placeholder="What could be improved?"
                />
              </div>
              <div className="field">
                <label>Energy (1-5)</label>
                <select
                  value={reflection.energy || ''}
                  onChange={(e) => setReflection(prev => ({ ...prev, energy: e.target.value ? parseInt(e.target.value) : null }))}
                >
                  <option value="">-</option>
                  {[1, 2, 3, 4, 5].map(n => (
                    <option key={n} value={n}>{n}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label>Next Time</label>
                <textarea
                  value={reflection.nextTime || ''}
                  onChange={(e) => setReflection(prev => ({ ...prev, nextTime: e.target.value }))}
                  placeholder="Adjustments for next lesson"
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="section-title">Topics Covered</h2>
            {SUBJECTS.map(subject => {
              const subjectTopics = activeTopics.filter(t => t.subject === subject)
              if (subjectTopics.length === 0) return null

              return (
                <div key={subject} className="topic-group">
                  <h3 className="topic-subject-title">{subject}</h3>
                  <div className="topics-checkboxes">
                    {subjectTopics.map(topic => (
                      <label key={topic.id} className="topic-checkbox">
                        <input
                          type="checkbox"
                          checked={selectedTopics.includes(topic.id)}
                          onChange={() => handleToggleTopic(topic.id)}
                        />
                        <span>{topic.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
