import { ArrowLeft, Printer } from 'lucide-react'
import { SUBJECTS, formatDate } from '../utils/storage'
import './LessonPrint.css'

export default function LessonPrint({ lesson, data, onBack }) {
  // Get fresh lesson data from the data store in case it was updated
  const freshLesson = data.lessons.find(l => l.id === lesson.id) || lesson
  
  const coveredTopics = data.topics.filter(t => freshLesson.coveredTopics?.includes(t.id))
  const students = data.students.filter(s => freshLesson.studentNotes && freshLesson.studentNotes[s.id])

  const handlePrint = () => {
    window.print()
  }

  return (
    <div className="lesson-print-page">
      <div className="no-print print-controls">
        <button className="btn btn-secondary" onClick={onBack}>
          <ArrowLeft size={20} />
          Back
        </button>
        <button className="btn btn-primary" onClick={handlePrint}>
          <Printer size={20} />
          Print
        </button>
      </div>

      <div className="print-content">
        <header className="print-header">
          <h1>Lesson #{freshLesson.number}</h1>
          {freshLesson.title && <h2>{freshLesson.title}</h2>}
          <p className="print-date">{formatDate(freshLesson.date)}</p>
        </header>

        {freshLesson.reflection && (freshLesson.reflection.intentions || freshLesson.reflection.reflection) && (
          <section className="print-section">
            <h3>Teacher Reflection</h3>
            
            {freshLesson.reflection.intentions && (
              <div className="reflection-block">
                <h4>Intentions / What Worked</h4>
                <p>{freshLesson.reflection.intentions}</p>
              </div>
            )}
            
            {freshLesson.reflection.reflection && (
              <div className="reflection-block">
                <h4>Reflection / What Didn't</h4>
                <p>{freshLesson.reflection.reflection}</p>
              </div>
            )}
            
            {freshLesson.reflection.energy && (
              <div className="reflection-block">
                <h4>Energy Level</h4>
                <p>{freshLesson.reflection.energy} / 5</p>
              </div>
            )}
            
            {freshLesson.reflection.nextTime && (
              <div className="reflection-block">
                <h4>Next Time</h4>
                <p>{freshLesson.reflection.nextTime}</p>
              </div>
            )}
          </section>
        )}

        {coveredTopics.length > 0 && (
          <section className="print-section">
            <h3>Topics Covered</h3>
            {SUBJECTS.map(subject => {
              const subjectTopics = coveredTopics.filter(t => t.subject === subject)
              if (subjectTopics.length === 0) return null

              return (
                <div key={subject} className="topic-list">
                  <h4>{subject}</h4>
                  <ul>
                    {subjectTopics.map(topic => (
                      <li key={topic.id}>{topic.name}</li>
                    ))}
                  </ul>
                </div>
              )
            })}
          </section>
        )}

        {students.length > 0 && (
          <section className="print-section">
            <h3>Student Notes</h3>
            {students.map(student => {
              const notes = freshLesson.studentNotes[student.id]
              
              return (
                <div key={student.id} className="student-print-block">
                  <h4>{student.name}</h4>
                  
                  {SUBJECTS.map(subject => {
                    const key = subject.toLowerCase()
                    const level = notes[`${key}Level`]
                    const note = notes[`${key}Notes`]
                    
                    if (!level && !note) return null
                    
                    return (
                      <div key={subject} className="subject-print-block">
                        <strong>{subject}</strong>
                        {level && <span className="level-badge"> (Level {level})</span>}
                        {note && <p>{note}</p>}
                      </div>
                    )
                  })}
                </div>
              )
            })}
          </section>
        )}
      </div>
    </div>
  )
}
