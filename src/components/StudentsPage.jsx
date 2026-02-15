import { useState } from 'react'
import { Plus, Archive, Edit2, Eye, ArchiveRestore } from 'lucide-react'
import { generateId } from '../utils/storage'
import './StudentsPage.css'

export default function StudentsPage({ data, updateData, onViewStudent, notify }) {
  const [newStudentName, setNewStudentName] = useState('')
  const [showArchived, setShowArchived] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  const students = data.students.filter(s => showArchived || !s.isArchived)

  const handleAdd = (e) => {
    e.preventDefault()
    
    const trimmedName = newStudentName.trim()
    
    if (!trimmedName) {
      notify('Student name cannot be empty', 'error')
      return
    }
    
    if (trimmedName.length < 2) {
      notify('Student name must be at least 2 characters', 'error')
      return
    }

    const exists = data.students.some(s => 
      s.name.toLowerCase() === trimmedName.toLowerCase()
    )

    if (exists) {
      notify('Student already exists', 'error')
      return
    }

    const newStudent = {
      id: generateId(),
      name: trimmedName,
      isArchived: false
    }

    updateData({ students: [...data.students, newStudent] })
    setNewStudentName('')
    notify('Student added')
  }

  const handleArchive = (student) => {
    updateData({
      students: data.students.map(s =>
        s.id === student.id ? { ...s, isArchived: true } : s
      )
    })
    notify('Student archived')
  }

  const handleUnarchive = (student) => {
    updateData({
      students: data.students.map(s =>
        s.id === student.id ? { ...s, isArchived: false } : s
      )
    })
    notify('Student restored')
  }

  const handleStartEdit = (student) => {
    setEditingId(student.id)
    setEditName(student.name)
  }

  const handleSaveEdit = (student) => {
    const trimmedName = editName.trim()
    
    if (!trimmedName) {
      notify('Student name cannot be empty', 'error')
      setEditingId(null)
      return
    }
    
    if (trimmedName.length < 2) {
      notify('Student name must be at least 2 characters', 'error')
      setEditingId(null)
      return
    }
    
    // Check if name already exists (excluding current student)
    const exists = data.students.some(s => 
      s.id !== student.id && s.name.toLowerCase() === trimmedName.toLowerCase()
    )
    
    if (exists) {
      notify('Another student already has this name', 'error')
      setEditingId(null)
      return
    }

    updateData({
      students: data.students.map(s =>
        s.id === student.id ? { ...s, name: trimmedName } : s
      )
    })
    setEditingId(null)
    notify('Student renamed')
  }

  return (
    <div className="page students-page">
      <div className="page-header">
        <h1 className="page-title">Students</h1>
        <p className="page-subtitle">Manage your student roster</p>
      </div>

      <div className="card">
        <form onSubmit={handleAdd} className="add-form">
          <input
            type="text"
            placeholder="Student name..."
            value={newStudentName}
            onChange={(e) => setNewStudentName(e.target.value)}
            className="add-input"
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={20} />
            Add Student
          </button>
        </form>
      </div>

      <div className="students-controls">
        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived
        </label>
      </div>

      {students.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-state-text">
            {showArchived ? 'No archived students' : 'No students yet. Add one above!'}
          </p>
        </div>
      ) : (
        <div className="students-grid">
          {students.map(student => (
            <div key={student.id} className={`student-card ${student.isArchived ? 'archived' : ''}`}>
              {editingId === student.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={() => handleSaveEdit(student)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(student)}
                  autoFocus
                  className="edit-input"
                />
              ) : (
                <h3 className="student-name">{student.name}</h3>
              )}
              
              {student.isArchived && <span className="archived-badge">Archived</span>}
              
              <div className="student-actions">
                <button
                  className="btn btn-small btn-secondary"
                  onClick={() => onViewStudent(student)}
                >
                  <Eye size={16} />
                  View
                </button>
                {!student.isArchived && (
                  <>
                    <button
                      className="btn btn-small btn-secondary"
                      onClick={() => handleStartEdit(student)}
                    >
                      <Edit2 size={16} />
                      Rename
                    </button>
                    <button
                      className="btn btn-small btn-secondary"
                      onClick={() => handleArchive(student)}
                    >
                      <Archive size={16} />
                      Archive
                    </button>
                  </>
                )}
                {student.isArchived && (
                  <button
                    className="btn btn-small btn-success"
                    onClick={() => handleUnarchive(student)}
                  >
                    <ArchiveRestore size={16} />
                    Restore
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
