import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { client } from '../lib/sanity'
import { deletePost } from '../lib/mutations'
import './ManagePosts.css'

interface Post {
  _id: string
  title: string
  slug: { current: string }
  author?: { _id: string; name: string }
  publishedAt: string
}

export default function ManagePosts() {
  const navigate = useNavigate()
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPosts()
  }, [])

  const fetchPosts = async () => {
    try {
      setLoading(true)
      const query = `*[_type == "post"] | order(publishedAt desc) {
        _id,
        title,
        slug,
        author->{ _id, name },
        publishedAt
      }`
      const data = await client.fetch(query)
      setPosts(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts')
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deletePost(id)
      setPosts(posts.filter((p) => p._id !== id))
      alert('Post deleted successfully')
    } catch (err) {
      alert('Error deleting post: ' + (err instanceof Error ? err.message : 'Unknown error'))
    }
  }

  return (
    <div className="manage-posts">
      <div className="manage-header">
        <h2>Manage Posts</h2>
        <div className="manage-actions">
          <button onClick={() => navigate('/admin')} className="btn-back">
            ← Back
          </button>
          <button onClick={() => navigate('/manage/posts/create')} className="btn-create">
            + New Post
          </button>
        </div>
      </div>

      {loading && <div className="loading">Loading posts...</div>}
      {error && <div className="error">{error}</div>}

      {!loading && posts.length === 0 && (
        <div className="empty">No posts found. Create your first post!</div>
      )}

      {!loading && posts.length > 0 && (
        <div className="posts-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Author</th>
                <th>Published</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {posts.map((post) => (
                <tr key={post._id}>
                  <td className="title">{post.title}</td>
                  <td>{post.author?.name || 'Unknown'}</td>
                  <td>
                    {new Date(post.publishedAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="actions">
                    <button
                      onClick={() => navigate(`/manage/posts/edit/${post._id}`)}
                      className="btn-edit"
                    >
                      Edit
                    </button>
                    <button onClick={() => handleDelete(post._id)} className="btn-delete">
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
