import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { client } from '../lib/sanity'
import { deleteAuthor } from '../lib/mutations'
import './ManagePosts.css'

interface Author {
  _id: string
  name: string
  bio?: string
}

export default function ManageAuthors() {
  const navigate = useNavigate()
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchAuthors()
  }, [])

  const fetchAuthors = async () => {
    try {
      setLoading(true)
      const query = `*[_type == "author"] | order(name asc) {
        _id,
        name,
        bio
      }`
      const data = await client.fetch(query)
      setAuthors(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch authors')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this author?')) return

    try {
      await deleteAuthor(id)
      setAuthors(authors.filter((a) => a._id !== id))
      alert('Author deleted successfully')
    } catch (err) {
      alert('Error deleting author: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  return (
    <div className="manage-authors">
      <div className="manage-header">
        <h2>Manage Authors</h2>
        <div className="manage-actions">
          <button onClick={() => navigate('/admin')} className="btn-back">
            ← Back
          </button>
          <button onClick={() => navigate('/manage/authors/create')} className="btn-create">
            + New Author
          </button>
        </div>
      </div>

      {loading && <div className="loading">Loading authors...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && authors.length === 0 && (
        <div className="empty">No authors found. Create your first author!</div>
      )}

      {!loading && authors.length > 0 && (
        <div className="posts-table">
          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Bio</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {authors.map((author) => (
                <tr key={author._id}>
                  <td className="title">{author.name}</td>
                  <td>{author.bio ? author.bio.substring(0, 50) + '...' : 'No bio'}</td>
                  <td className="actions">
                    <button
                      onClick={() => navigate(`/manage/authors/edit/${author._id}`)}
                      className="btn-edit"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(author._id)} className="btn-delete">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
