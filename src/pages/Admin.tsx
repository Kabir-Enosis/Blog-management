import { useNavigate } from 'react-router-dom'
import './Admin.css'

export default function Admin() {
  const navigate = useNavigate()


  return (
    <div className="admin-panel">

      <div className="admin-nav">
        <button onClick={() => navigate('/manage/posts')} className="nav-btn">
          📝 Manage Posts
        </button>
        <button onClick={() => navigate('/manage/authors')} className="nav-btn">
          👤 Manage Authors
        </button>
        <button onClick={() => navigate('/manage/categories')} className="nav-btn">
          🏷️ Manage Categories
        </button>
      </div>

      <div className="admin-content">
        <div className="welcome-card">
          <h2>Welcome to the Admin Panel</h2>
          <p>Use the navigation above to manage your blog content:</p>
          <ul>
            <li><strong>Manage Posts</strong> - Create, edit, and delete blog posts</li>
            <li><strong>Manage Authors</strong> - Create and manage author profiles</li>
            <li><strong>Manage Categories</strong> - Organize your content with categories</li>
          </ul>
        </div>
      </div>
    </div>
  )
}
