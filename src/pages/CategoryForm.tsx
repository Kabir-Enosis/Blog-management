import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { client } from '../lib/sanity'
import { createCategory, updateCategory } from '../lib/mutations'
import './PostForm.css'

interface CategoryData {
  _id?: string
  title: string
}

export default function CategoryForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [formData, setFormData] = useState<CategoryData>({
    title: '',
  })

  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (isEdit) {
      fetchCategory()
    }
  }, [])

  const fetchCategory = async () => {
    try {
      const category = await client.fetch(`*[_type == "category" && _id == $id][0]`, { id })
      if (category) {
        setFormData(category)
      }
    } catch (err) {
      setError('Failed to load category')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.title.trim()) {
      setError('Title is required')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      if (isEdit && id) {
        await updateCategory(id, { title: formData.title })
        alert('Category updated successfully')
      } else {
        await createCategory({ title: formData.title })
        alert('Category created successfully')
      }

      navigate('/manage/categories')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving category')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="category-form-container">
      <div className="form-header">
        <h2>{isEdit ? 'Edit Category' : 'Create New Category'}</h2>
        <button onClick={() => navigate('/manage/categories')} className="btn-back-form">
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="category-form">
        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="Enter category title"
            required
          />
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/manage/categories')}
            className="btn-cancel"
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Update Category' : 'Create Category'}
          </button>
        </div>
      </form>
    </div>
  )
}
