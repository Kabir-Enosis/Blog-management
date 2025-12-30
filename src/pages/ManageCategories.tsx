import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { client } from '../lib/sanity'
import { deleteCategory } from '../lib/mutations'
import './ManagePosts.css'

interface Category {
  _id: string
  title: string
  postCount?: number
}

export default function ManageCategories() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchCategories()
  }, [])

  const fetchCategories = async () => {
    try {
      setLoading(true)
      const query = `*[_type == "category"] | order(title asc) {
        _id,
        title,
        "postCount": count(*[_type == "post" && categories[]._ref == ^._id])
      }`
      const data = await client.fetch(query)
      setCategories(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch categories')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this category?')) return

    try {
      await deleteCategory(id)
      setCategories(categories.filter((c) => c._id !== id))
      alert('Category deleted successfully')
    } catch (err) {
      alert('Error deleting category: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  return (
    <div className="manage-categories">
      <div className="manage-header">
        <h2>Manage Categories</h2>
        <div className="manage-actions">
          <button onClick={() => navigate('/admin')} className="btn-back">
            ← Back
          </button>
          <button onClick={() => navigate('/manage/categories/create')} className="btn-create">
            + New Category
          </button>
        </div>
      </div>

      {loading && <div className="loading">Loading categories...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && categories.length === 0 && (
        <div className="empty">No categories found. Create your first category!</div>
      )}

      {!loading && categories.length > 0 && (
        <div className="posts-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Posts</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((category) => (
                <tr key={category._id}>
                  <td className="title">{category.title}</td>
                  <td>{category.postCount || 0}</td>
                  <td className="actions">
                    <button
                      onClick={() => navigate(`/manage/categories/edit/${category._id}`)}
                      className="btn-edit"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(category._id)} className="btn-delete">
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
