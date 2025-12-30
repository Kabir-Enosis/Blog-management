import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { client, urlFor } from '../lib/sanity'
import './Home.css'

interface Post {
  _id: string
  title: string
  slug: { current: string }
  mainImage?: any
  author?: { name: string }
  publishedAt: string
  categories?: Array<{ _id: string; title: string }>
}

interface Category {
  _id: string
  title: string
}

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [allPosts, setAllPosts] = useState<Post[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchPostsAndCategories()
  }, [])

  useEffect(() => {
    filterPosts()
  }, [selectedCategory, allPosts])

  const fetchPostsAndCategories = async () => {
    try {
      setLoading(true)
      const postsQuery = `*[_type == "post"] | order(publishedAt desc) {
        _id,
        title,
        slug,
        mainImage{
          asset->{
            _id,
            url
          }
        },
        author->{
          name,
          image
        },
        publishedAt,
        categories[]->{
          _id,
          title
        }
      }`

      const categoriesQuery = `*[_type == "category"] | order(title asc) {
        _id,
        title
      }`

      const [postsData, categoriesData] = await Promise.all([
        client.fetch(postsQuery),
        client.fetch(categoriesQuery),
      ])

      setAllPosts(postsData)
      setCategories(categoriesData)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch posts')
      console.error('Error:', err)
    } finally {
      setLoading(false)
    }
  }

  const filterPosts = () => {
    if (selectedCategory === 'all') {
      setPosts(allPosts)
    } else {
      const filtered = allPosts.filter((post) =>
        post.categories?.some((cat) => cat._id === selectedCategory)
      )
      setPosts(filtered)
    }
  }

  return (
    <div className="home">
      <header className="home-header">
        <div className="header-content">
          <h1>📝 Blog Posts</h1>
          <p>Explore our latest articles</p>
        </div>
      </header>

      <main className="home-main">
        <div className="filters-section">
          <div className="filter-group">
            <label>Filter by Category:</label>
            <div className="filter-buttons">
              <button
                className={`filter-btn ${selectedCategory === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedCategory('all')}
              >
                All Posts ({allPosts.length})
              </button>
              {categories.map((cat) => {
                const count = allPosts.filter((p) =>
                  p.categories?.some((c) => c._id === cat._id)
                ).length
                return (
                  <button
                    key={cat._id}
                    className={`filter-btn ${selectedCategory === cat._id ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(cat._id)}
                  >
                    {cat.title} ({count})
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        {loading && <div className="loading">Loading posts...</div>}

        {error && <div className="error">❌ Error: {error}</div>}

        {!loading && posts.length === 0 && (
          <div className="empty">No posts found. Start writing!</div>
        )}

        {!loading && posts.length > 0 && (
          <div className="posts-grid">
            {posts.map((post) => (
              <Link
                key={post._id}
                to={`/post/${post.slug.current}`}
                className="post-card-link"
              >
                <article className="post-card">
                  {post.mainImage && (
                    <div className="post-image">
                      <img
                        src={urlFor(post.mainImage).width(500).height(300).url()}
                        alt={post.title}
                      />
                    </div>
                  )}

                  <div className="post-content">
                    <div className="post-meta">
                      {post.categories && post.categories.length > 0 && (
                        <div className="categories">
                          {post.categories.map((cat) => (
                            <Link
                              key={cat.title}
                              to={`/category/${encodeURIComponent(cat.title)}`}
                              className="category-tag"
                              onClick={(e: React.MouseEvent<HTMLAnchorElement>) => e.stopPropagation()}
                            >
                              {cat.title}
                            </Link>
                          ))}
                        </div>
                      )}
                      {post.publishedAt && (
                        <time className="publish-date">
                          {new Date(post.publishedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'long',
                            day: 'numeric',
                          })}
                        </time>
                      )}
                    </div>

                    <h2>{post.title}</h2>

                    {post.author && (
                      <div className="post-author">
                        <span>By {post.author.name}</span>
                      </div>
                    )}
                  </div>
                </article>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
