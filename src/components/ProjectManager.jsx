import React, { useState } from 'react';
import { db, createProject } from '../db';

function ProjectManager({ projects, currentProjectId, onSwitch, onRefresh }) {
  const [isAdding, setIsAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleCreate = async () => {
    if (!newName.trim()) return;
    const id = await createProject(newName);
    setNewName('');
    setIsAdding(false);
    onSwitch(id);
    onRefresh();
  };

  const handleDelete = async (id, name, e) => {
    e.stopPropagation();
    if (projects.length <= 1) {
      alert('請至少保留一個專案。');
      return;
    }
    if (confirm(`確定要刪除專案「${name}」嗎？此動作不可復原。`)) {
      await db.projects.delete(id);
      await db.records.where('projectId').equals(id).delete();
      if (currentProjectId === id) {
        const remaining = projects.find(p => p.id !== id);
        onSwitch(remaining.id);
      }
      onRefresh();
    }
  };

  const handleRename = async (id, currentName, e) => {
    e.stopPropagation();
    const name = prompt('請輸入新的專案名稱：', currentName);
    if (name && name.trim() !== currentName) {
      await db.projects.update(id, { name: name.trim(), lastModified: Date.now() });
      onRefresh();
    }
  };

  return (
    <div className="glass-panel no-print" style={{ marginBottom: '1.5rem', padding: '1rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
        <h3 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>專案管理庫</h3>
        {!isAdding ? (
          <button 
            onClick={() => setIsAdding(true)}
            style={{
              background: 'var(--accent-blue)', color: 'white', border: 'none',
              padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.9rem'
            }}
          >
            + 新增專案
          </button>
        ) : (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <input 
              type="text" 
              value={newName} 
              onChange={(e) => setNewName(e.target.value)}
              placeholder="輸入專案名稱..."
              style={{ padding: '0.4rem', borderRadius: '4px', border: '1px solid var(--border-color)', background: 'var(--bg-secondary)', color: 'white' }}
              autoFocus
            />
            <button onClick={handleCreate} style={{ background: 'var(--accent-green)', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer' }}>儲存</button>
            <button onClick={() => setIsAdding(false)} style={{ background: 'var(--bg-tertiary)', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '6px', cursor: 'pointer' }}>取消</button>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '0.75rem' }}>
        {projects.map(p => (
          <div 
            key={p.id}
            onClick={() => onSwitch(p.id)}
            style={{
              padding: '0.75rem',
              borderRadius: '8px',
              background: currentProjectId === p.id ? 'var(--bg-accent-faded)' : 'var(--bg-tertiary)',
              border: `2px solid ${currentProjectId === p.id ? 'var(--accent-blue)' : 'transparent'}`,
              cursor: 'pointer',
              transition: 'all 0.2s',
              position: 'relative',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between'
            }}
          >
            <div style={{ fontWeight: 600, marginBottom: '0.5rem', color: currentProjectId === p.id ? 'var(--accent-blue)' : 'var(--text-primary)' }}>
              {p.name}
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
              最後修改: {new Date(p.lastModified).toLocaleDateString()}
            </div>
            
            <div style={{ display: 'flex', gap: '0.4rem', marginTop: '0.5rem', justifyContent: 'flex-end' }}>
              <button 
                onClick={(e) => handleRename(p.id, p.name, e)}
                title="重新命名"
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem', padding: '2px' }}
              >
                ✏️
              </button>
              <button 
                onClick={(e) => handleDelete(p.id, p.name, e)}
                title="刪除"
                style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', fontSize: '0.8rem', padding: '2px' }}
              >
                🗑️
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default ProjectManager;
