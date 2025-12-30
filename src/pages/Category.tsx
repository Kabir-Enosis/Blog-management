import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { client, urlFor } from '../lib/sanity'
import './Category.css'

interface Post {
  _id: string
  title: string
  slug: { current: string }
  mainImage?: any
  author?: { name: string }
  publishedAt: string
  body: string
}

interface Category {
  _id: string
  title: string
  postCount: number
}

export default function Category() {
  const { categoryTitle } = useParams<{ categoryTitle: string }>()
  const [posts, setPosts] = useState<Post[]>([])
  const [category, setCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!categoryTitle) return

    const fetchPosts = async () => {
      try {
        setLoading(true)
        const decodedCategory = decodeURIComponent(categoryTitle)

        const query = `*[_type == "post" && $categoryTitle in categories[].title] | order(publishedAt desc) {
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
            name
          },
          publishedAt,
          categories[]->{
            title
          }
        }`

        const categoryQuery = `*[_type == "category" && title == $categoryTitle][0] {
          _id,
          title,
          "postCount": count(*[_type == "post" && categories[]._ref == ^._id])
        }`

        const [postsData, categoryData] = await Promise.all([
          client.fetch(query, { categoryTitle: decodedCategory }),
          client.fetch(categoryQuery, { categoryTitle: decodedCategory }),
        ])

        setPosts(postsData)
        setCategory(categoryData)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch category')
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPosts()
  }, [categoryTitle])

  return (
    <div className="category-page">
      <Link to="/" className="back-link">
        ← Back to Posts
      </Link>

      <header className="category-header">
        <h1>{category?.title || 'Category'}</h1>
        <p>{posts.length} article(s)</p>
      </header>

      <main className="category-main">
        {loading && <div className="loading">Loading articles...</div>}

        {error && <div className="error">❌ Error: {error}</div>}

        {!loading && posts.length === 0 && (
          <div className="empty">No posts found in this category.</div>
        )}

        {!loading && posts.length > 0 && (
          <div className="posts-list">
            {posts.map((post) => (
              <Link
                key={post._id}
                to={`/post/${post.slug.current}`}
                className="post-item-link"
              >
                <article className="post-item">
                  {post.mainImage && (
                    <div className="post-item-image">
                      <img
                        src={urlFor(post.mainImage).width(300).height(200).url()}
                        alt={post.title}
                      />
                    </div>
                  )}

                  <div className="post-item-content">
                    <h2>{post.title}</h2>

                    <div className="post-item-meta">
                      {post.publishedAt && (
                        <time className="post-item-date">
                          {new Date(post.publishedAt).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </time>
                      )}
                      {post.author && (
                        <span className="post-item-author">By {post.author.name}</span>
                      )}
                    </div>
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
