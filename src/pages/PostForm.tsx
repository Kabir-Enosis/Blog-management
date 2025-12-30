import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { client } from '../lib/sanity'
import { createPost, updatePost, uploadImage } from '../lib/mutations'
import './PostForm.css'

interface Author {
  _id: string
  name: string
}

interface Category {
  _id: string
  title: string
}

interface PostData {
  description: string | number | readonly string[] | undefined
  _id?: string
  title: string
  slug: { current: string }
  author?: { _ref: string }
  mainImage?: any
  categories: Array<{ _ref: string }>
  publishedAt: string
  body: any[]
}

export default function PostForm() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [formData, setFormData] = useState<PostData>({
    title: '',
    slug: { current: '' },
    categories: [],
    publishedAt: new Date().toISOString().split('T')[0],
    body: [],
    description: '',
  })

  const [authors, setAuthors] = useState<Author[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(isEdit)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    fetchAuthorsAndCategories()
    if (isEdit) {
      fetchPost()
    }
  }, [])

  const fetchAuthorsAndCategories = async () => {
    try {
      const [authorsData, categoriesData] = await Promise.all([
        client.fetch('*[_type == "author"] { _id, name }'),
        client.fetch('*[_type == "category"] { _id, title }'),
      ])
      setAuthors(authorsData)
      setCategories(categoriesData)
    } catch (err) {
      console.error('Error fetching data:', err)
    }
  }

  const fetchPost = async () => {
    try {
      const post = await client.fetch(`*[_type == "post" && _id == $id][0]`, { id })
      if (post) {
        setFormData(post)
        setSelectedCategories(post.categories?.map((c: any) => c._ref) || [])
        if (post.mainImage?.asset?._ref) {
          const imageQuery = `*[_id == $ref][0].url`
          try {
            const url = await client.fetch(imageQuery, { ref: post.mainImage.asset._ref })
            setImagePreview(url)
          } catch (e) {
            console.log('Could not fetch image URL')
          }
        }
      }
    } catch (err) {
      setError('Failed to load post')
    } finally {
      setLoading(false)
    }
  }

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^\w\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
  }

  const handleTitleChange = (value: string) => {
    setFormData({
      ...formData,
      title: value,
      slug: { current: generateSlug(value) },
    })
  }

  const handleDescriptionChange = (value: string) => {
    setFormData({
      ...formData,
      description: value,
    })
  }

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    try {
      setSubmitting(true)
      const uploaded = await uploadImage(file)
      setFormData({
        ...formData,
        mainImage: {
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

  const handleCategoryToggle = (categoryId: string) => {
    setSelectedCategories((prev) =>
      prev.includes(categoryId) ? prev.filter((c) => c !== categoryId) : [...prev, categoryId]
    )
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

      const postData: any = {
        title: formData.title,
        slug: formData.slug,
        publishedAt: formData.publishedAt,
        categories: selectedCategories.map((catId) => ({ _ref: catId })),
        body: formData.description,
      }

      if (formData.author?.['_ref']) {
        postData.author = { _ref: formData.author._ref }
      }

      if (formData.mainImage?.asset?._ref) {
        postData.mainImage = formData.mainImage
      }

      if (isEdit && id) {
        await updatePost(id, postData)
        alert('Post updated successfully')
      } else {
        await createPost(postData)
        alert('Post created successfully')
      }

      navigate('/manage/posts')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error saving post')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading...</div>
  }

  return (
    <div className="post-form-container">
      <div className="form-header">
        <h2>{isEdit ? 'Edit Post' : 'Create New Post'}</h2>
        <button onClick={() => navigate('/manage/posts')} className="btn-back-form">
          ← Back
        </button>
      </div>

      <form onSubmit={handleSubmit} className="post-form">
        {error && <div className="error">{error}</div>}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            value={formData.title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="Enter post title"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="slug">Slug</label>
          <input
            id="slug"
            type="text"
            value={formData.slug.current}
            onChange={(e) => setFormData({ ...formData, slug: { current: e.target.value } })}
            placeholder="post-slug"
          />
          <small>Auto-generated from title</small>
        </div>

        <div className="form-group">
          <label htmlFor="author">Author</label>
          <select
            id="author"
            value={formData.author?.['_ref'] || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                author: e.target.value ? { _ref: e.target.value } : undefined,
              })
            }
          >
            <option value="">Select an author</option>
            {authors.map((author) => (
              <option key={author._id} value={author._id}>
                {author.name}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="publishedAt">Published Date</label>
          <input
            id="publishedAt"
            type="date"
            value={formData.publishedAt.split('T')[0]}
            onChange={(e) =>
              setFormData({
                ...formData,
                publishedAt: new Date(e.target.value).toISOString(),
              })
            }
          />
        </div>

        <div className="form-group">
          <label htmlFor="mainImage">Featured Image</label>
          {imagePreview && (
            <div className="image-preview">
              <img src={imagePreview} alt="Preview" />
            </div>
          )}
          <input
            id="mainImage"
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            disabled={submitting}
          />
          <small>Upload a featured image for your post</small>
        </div>

        <div className="form-group">
          <label>Categories</label>
          <div className="categories-list">
            {categories.map((category) => (
              <label key={category._id} className="checkbox-label">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(category._id)}
                  onChange={() => handleCategoryToggle(category._id)}
                />
                <span>{category.title}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label>Description</label>
          <div className="categories-list">
            <input
              id="description"
              type="text"
              value={formData.description}
              onChange={(e) => handleDescriptionChange(e.target.value)}
              placeholder="Enter post description"
            />
          </div>
        </div>

        <div className="form-actions">
          <button
            type="button"
            onClick={() => navigate('/manage/posts')}
            className="btn-cancel"
            disabled={submitting}
          >
            Cancel
          </button>
          <button type="submit" className="btn-submit" disabled={submitting}>
            {submitting ? 'Saving...' : isEdit ? 'Update Post' : 'Create Post'}
          </button>
        </div>
      </form>
    </div>
  )
}
