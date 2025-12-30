import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { client } from '../lib/sanity'
import { createAuthor, updateAuthor, uploadImage } from '../lib/mutations'
import './PostForm.css'

interface AuthorData {
  _id?: string
  name: string
  image?: any
  bio?: string
}

export default function AuthorForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [formData, setFormData] = useState<AuthorData>({
    name: '',
    bio: '',
  })

  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    if (isEdit) {
      fetchAuthor()
    }
  }, [])

  const fetchAuthor = async () => {
    try {
      const author = await client.fetch(`*[_type == "author" && _id == $id][0]`, { id })
      if (author) {
        setFormData(author)
        if (author.image?.asset?._ref) {
          try {
            const imageQuery = `*[_id == $ref][0].url`
            const url = await client.fetch(imageQuery, { ref: author.image.asset._ref })
            setImagePreview(url)
          } catch (e) {
            console.log('Could not fetch image URL')
          }
        }
      }
    } catch (err) {
      setError('Failed to load author')
    } finally {
      setLoading(false)
    }
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSubmitting(true)
      const uploaded = await uploadImage(file)
      setFormData({
        ...formData,
        image: {
          asset: { _ref: uploaded._id },
        },
      })
      setImagePreview(URL.createObjectURL(file))
    } catch (err) {
      alert('Error uploading image: ' + (err instanceof Error ? err.message : 'Unknown error'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!formData.name.trim()) {
      setError('Name is required')
      return
    }

    try {
      setSubmitting(true)
      setError(null)

      const authorData: any = {
        name: formData.name,
      }

      if (formData.bio) {
        authorData.bio = formData.bio
      }

      if (formData.image?.asset?._ref) {
        authorData.image = formData.image
      }

      if (isEdit && id) {
        await updateAuthor(id, authorData)
        alert('Author updated successfully')
      } else {
        await createAuthor(authorData)
        alert('Author created successfully')
      }

      navigate('/manage/authors')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving author')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="author-form-container">
      <div className="form-header">
        <h2>{isEdit ? 'Edit Author' : 'Create New Author'}</h2>
        <button onClick={() => navigate('/manage/authors')} className="btn-back-form">
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="author-form">
        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label htmlFor="name">Name *</label>
          <input
            id="name"
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter author name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="bio">Bio</label>
          <textarea
            id="bio"
            value={formData.bio || ''}
            onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
            placeholder="Enter author bio"
          />
        </div>

        <div className="form-group">
          <label htmlFor="image">Profile Image</label>
          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" />
            </div>
          )}
          <input
            id="image"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={submitting}
          />
          <small>Upload a profile picture</small>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/manage/authors')}
            className="btn-cancel"
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Update Author' : 'Create Author'}
          </button>
        </div>
      </form>
    </div>
  )
}
