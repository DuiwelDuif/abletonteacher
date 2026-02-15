import { useState } from 'react'
import { Plus, Pin, Archive, Edit2, ArchiveRestore } from 'lucide-react'
import { generateId, SUBJECTS, getDemoTopics } from '../utils/storage'
import './TopicsPage.css'

export default function TopicsPage({ data, updateData, notify }) {
  const [selectedSubject, setSelectedSubject] = useState('All')
  const [showArchived, setShowArchived] = useState(false)
  const [newTopicSubject, setNewTopicSubject] = useState('Tech')
  const [newTopicName, setNewTopicName] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editName, setEditName] = useState('')

  const filteredTopics = data.topics.filter(t => {
    if (selectedSubject !== 'All' && t.subject !== selectedSubject) return false
    if (!showArchived && t.isArchived) return false
    return true
  }).sort((a, b) => {
    if (a.isPinned !== b.isPinned) return b.isPinned - a.isPinned
    return a.name.localeCompare(b.name)
  })

  const handleAdd = (e) => {
    e.preventDefault()
    
    const trimmedName = newTopicName.trim()
    
    if (!trimmedName) {
      notify('Topic name cannot be empty', 'error')
      return
    }
    
    if (trimmedName.length < 2) {
      notify('Topic name must be at least 2 characters', 'error')
      return
    }
    
    // Check if topic already exists for this subject
    const exists = data.topics.some(t =>
      t.subject === newTopicSubject && 
      t.name.toLowerCase() === trimmedName.toLowerCase()
    )
    
    if (exists) {
      notify(`Topic "${trimmedName}" already exists in ${newTopicSubject}`, 'error')
      return
    }

    const newTopic = {
      id: generateId(),
      subject: newTopicSubject,
      name: trimmedName,
      isArchived: false,
      isPinned: false
    }

    updateData({ topics: [...data.topics, newTopic] })
    setNewTopicName('')
    notify('Topic added')
  }

  const handleTogglePin = (topic) => {
    updateData({
      topics: data.topics.map(t =>
        t.id === topic.id ? { ...t, isPinned: !t.isPinned } : t
      )
    })
    notify(topic.isPinned ? 'Topic unpinned' : 'Topic pinned')
  }

  const handleArchive = (topic) => {
    updateData({
      topics: data.topics.map(t =>
        t.id === topic.id ? { ...t, isArchived: true } : t
      )
    })
    notify('Topic archived')
  }

  const handleUnarchive = (topic) => {
    updateData({
      topics: data.topics.map(t =>
        t.id === topic.id ? { ...t, isArchived: false } : t
      )
    })
    notify('Topic restored')
  }

  const handleStartEdit = (topic) => {
    setEditingId(topic.id)
    setEditName(topic.name)
  }

  const handleSaveEdit = (topic) => {
    const trimmedName = editName.trim()
    
    if (!trimmedName) {
      notify('Topic name cannot be empty', 'error')
      setEditingId(null)
      return
    }
    
    if (trimmedName.length < 2) {
      notify('Topic name must be at least 2 characters', 'error')
      setEditingId(null)
      return
    }
    
    // Check if name already exists for this subject (excluding current topic)
    const exists = data.topics.some(t =>
      t.id !== topic.id && 
      t.subject === topic.subject && 
      t.name.toLowerCase() === trimmedName.toLowerCase()
    )
    
    if (exists) {
      notify(`Topic "${trimmedName}" already exists in ${topic.subject}`, 'error')
      setEditingId(null)
      return
    }
    
    updateData({
      topics: data.topics.map(t =>
        t.id === topic.id ? { ...t, name: trimmedName } : t
      )
    })
    setEditingId(null)
    notify('Topic renamed')
  }

  const handleLoadDemo = () => {
    if (data.topics.length > 0) {
      if (!confirm('This will add demo topics. Continue?')) return
    }
    updateData({ topics: [...data.topics, ...getDemoTopics()] })
    notify('Demo topics loaded')
  }

  return (
    <div className="page topics-page">
      <div className="page-header">
        <h1 className="page-title">Topics</h1>
        <p className="page-subtitle">Organize your teaching content</p>
      </div>

      <div className="card">
        <form onSubmit={handleAdd} className="add-form">
          <select
            value={newTopicSubject}
            onChange={(e) => setNewTopicSubject(e.target.value)}
            className="subject-select"
          >
            {SUBJECTS.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          <input
            type="text"
            placeholder="Topic name..."
            value={newTopicName}
            onChange={(e) => setNewTopicName(e.target.value)}
            className="add-input"
          />
          <button type="submit" className="btn btn-primary">
            <Plus size={20} />
            Add Topic
          </button>
        </form>

        {data.topics.length === 0 && (
          <button className="btn btn-secondary load-demo-btn" onClick={handleLoadDemo}>
            Load Demo Topics
          </button>
        )}
      </div>

      <div className="topics-controls">
        <div className="subject-filter">
          <button
            className={`filter-btn ${selectedSubject === 'All' ? 'active' : ''}`}
            onClick={() => setSelectedSubject('All')}
          >
            All
          </button>
          {SUBJECTS.map(subject => (
            <button
              key={subject}
              className={`filter-btn ${selectedSubject === subject ? 'active' : ''}`}
              onClick={() => setSelectedSubject(subject)}
            >
              {subject}
            </button>
          ))}
        </div>

        <label className="checkbox-label">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
          />
          Show archived
        </label>
      </div>

      {filteredTopics.length === 0 ? (
        <div className="card empty-state">
          <p className="empty-state-text">No topics match your filters</p>
        </div>
      ) : (
        <div className="topics-list">
          {filteredTopics.map(topic => (
            <div key={topic.id} className={`topic-card ${topic.isArchived ? 'archived' : ''}`}>
              <div className="topic-main">
                <span className="topic-subject">{topic.subject}</span>
                {editingId === topic.id ? (
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    onBlur={() => handleSaveEdit(topic)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSaveEdit(topic)}
                    autoFocus
                    className="edit-input"
                  />
                ) : (
                  <span className="topic-name">{topic.name}</span>
                )}
                {topic.isPinned && <Pin size={16} className="pin-icon" />}
                {topic.isArchived && <span className="archived-badge">Archived</span>}
              </div>

              <div className="topic-actions">
                {!topic.isArchived && (
                  <>
                    <button
                      className={`btn btn-small ${topic.isPinned ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => handleTogglePin(topic)}
                    >
                      <Pin size={14} />
                    </button>
                    <button
                      className="btn btn-small btn-secondary"
                      onClick={() => handleStartEdit(topic)}
                    >
                      <Edit2 size={14} />
                    </button>
                    <button
                      className="btn btn-small btn-secondary"
                      onClick={() => handleArchive(topic)}
                    >
                      <Archive size={14} />
                    </button>
                  </>
                )}
                {topic.isArchived && (
                  <button
                    className="btn btn-small btn-success"
                    onClick={() => handleUnarchive(topic)}
                  >
                    <ArchiveRestore size={14} />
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
