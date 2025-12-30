import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { client, urlFor } from '../lib/sanity'
import './Post.css'

interface PostData {
  _id: string
  title: string
  slug: { current: string }
  mainImage?: any
  author?: {
    name: string
    image?: any
    bio?: string
  }
  publishedAt: string
  categories?: Array<{ title: string }>
  body?: any[]
}


export default function Post() {
  const { slug } = useParams<{ slug: string }>()
  const navigate = useNavigate()
  const [post, setPost] = useState<PostData | null>(null)
  const [relatedPosts, setRelatedPosts] = useState<PostData[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return

    const fetchPost = async () => {
      try {
        setLoading(true)
        const query = `*[_type == "post" && slug.current == $slug][0] {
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
            image,
            bio
          },
          publishedAt,
          categories[]->{
            title
          },
          body
        }`

        const data = await client.fetch(query, { slug })
        setPost(data)

        if (data?.categories && data.categories.length > 0) {
          const categoryIds = data.categories.map((c: any) => c._id)
          const relatedQuery = `*[_type == "post" && _id != $postId && categories[]._ref in $categoryIds] | order(publishedAt desc)[0...3] {
            _id,
            title,
            slug,
            mainImage{
              asset->{
                _id,
                url
              }
            },
            publishedAt,
            categories[]->{
              title
            }
          }`

          const related = await client.fetch(relatedQuery, {
            postId: data._id,
            categoryIds,
          })
          setRelatedPosts(related)
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to fetch post')
        console.error('Error:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [slug])

  if (loading) {
    return <div className="post-loading">Loading post...</div>
  }

  if (error || !post) {
    return (
      <div className="post-error">
        <h2>Post not found</h2>
        <p>{error || 'This post could not be loaded.'}</p>
        <button onClick={() => navigate('/')} className="back-button">
          ← Back to Posts
        </button>
      </div>
    )
  }

  return (
    <article className="post-page">
      <button onClick={() => navigate('/')} className="back-button">
        ← Back to Posts
      </button>

      <header className="post-header">
        {post.mainImage && (
          <div className="post-hero-image">
            <img src={urlFor(post.mainImage).width(1200).height(600).url()} alt={post.title} />
          </div>
        )}

        <div className="post-header-content">
          {post.categories && post.categories.length > 0 && (
            <div className="post-categories">
              {post.categories.map((cat) => (
                <span key={cat.title} className="post-category">
                  {cat.title}
                </span>
              ))}
            </div>
          )}

          <h1 className="post-title">{post.title}</h1>

          <div className="post-header-meta">
            <div className="post-meta-info">
              {post.publishedAt && (
                <time className="post-date">
                  {new Date(post.publishedAt).toLocaleDateString('en-US', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </time>
              )}
              {post.author && <span className="post-author-name">{post.author.name}</span>}
            </div>

            {post.author && (
              <div className="author-info">
                {post.author.image && (
                  <img
                    src={urlFor(post.author.image).width(48).height(48).url()}
                    alt={post.author.name}
                    className="author-avatar"
                  />
                )}
                <div>
                  <div className="author-name">By {post.author.name}</div>
                  {post.author.bio && <div className="author-bio">{post.author.bio}</div>}
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="post-container">
        <main className="post-body">
          {post.body ? (
            <div>{post.body}</div>
          ) : (
            <p>No content available</p>
          )}
        </main>

        <aside className="post-sidebar">
          {relatedPosts.length > 0 && (
            <div className="related-posts">
              <h3>Related Posts</h3>
              <div className="related-list">
                {relatedPosts.map((relPost) => (
                  <a
                    key={relPost._id}
                    href={`/post/${relPost.slug.current}`}
                    className="related-post-link"
                  >
                    <div className="related-post-item">
                      {relPost.mainImage && (
                        <img
                          src={urlFor(relPost.mainImage).width(150).height(100).url()}
                          alt={relPost.title}
                        />
                      )}
                      <div>
                        <h4>{relPost.title}</h4>
                        <small>
                          {new Date(relPost.publishedAt).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                          })}
                        </small>
                      </div>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </article>
  )
}
