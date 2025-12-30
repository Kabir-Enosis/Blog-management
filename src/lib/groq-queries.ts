
export const ALL_POSTS_QUERY = `
  *[_type == "post"] | order(publishedAt desc) {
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
      title
    }
  }
`

export const SINGLE_POST_QUERY = `
  *[_type == "post" && slug.current == $slug][0] {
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
      _id,
      title
    },
    body
  }
`


export const RELATED_POSTS_QUERY = `
  *[_type == "post" && _id != $postId && categories[]._ref in $categoryIds] | order(publishedAt desc)[0...3] {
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
  }
`


export const POSTS_BY_CATEGORY_QUERY = `
  *[_type == "post" && $categoryTitle in categories[].title] | order(publishedAt desc) {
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
  }
`

export const POSTS_BY_AUTHOR_QUERY = `
  *[_type == "post" && author->name == $authorName] | order(publishedAt desc) {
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
    publishedAt
  }
`

export const SEARCH_POSTS_QUERY = `
  *[_type == "post" && (title match $searchTerm || pt::text(body) match $searchTerm)] | order(publishedAt desc) {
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
    publishedAt
  }
`

export const RECENT_POSTS_QUERY = `
  *[_type == "post"] | order(publishedAt desc)[0...$limit] {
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
    publishedAt
  }
`


export const ALL_AUTHORS_QUERY = `
  *[_type == "author"] {
    _id,
    name,
    image{
      asset->{
        _id,
        url
      }
    },
    bio
  }
`

export const AUTHOR_WITH_POSTS_QUERY = `
  *[_type == "author" && name == $authorName][0] {
    _id,
    name,
    image{
      asset->{
        _id,
        url
      }
    },
    bio,
    "postCount": count(*[_type == "post" && author._ref == ^._id])
  }
`

// CATEGORY QUERIES

export const ALL_CATEGORIES_QUERY = `
  *[_type == "category"] {
    _id,
    title,
    "postCount": count(*[_type == "post" && categories[]._ref == ^._id])
  } | order(title asc)
`

// STATISTICS QUERIES
export const BLOG_STATS_QUERY = `
  {
    "totalPosts": count(*[_type == "post"]),
    "totalAuthors": count(*[_type == "author"]),
    "totalCategories": count(*[_type == "category"]),
    "recentPost": *[_type == "post"] | order(publishedAt desc)[0] {
      title,
      publishedAt
    }
  }
`


export default {
  ALL_POSTS_QUERY,
  SINGLE_POST_QUERY,
  RELATED_POSTS_QUERY,
  POSTS_BY_CATEGORY_QUERY,
  POSTS_BY_AUTHOR_QUERY,
  SEARCH_POSTS_QUERY,
  RECENT_POSTS_QUERY,
  ALL_AUTHORS_QUERY,
  AUTHOR_WITH_POSTS_QUERY,
  ALL_CATEGORIES_QUERY,
  BLOG_STATS_QUERY,
}
