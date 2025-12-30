import { client } from './sanity'


interface CreatePostData {
  title: string
  slug: { current: string }
  author?: { _ref: string }
  mainImage?: { asset: { _ref: string } }
  categories?: Array<{ _ref: string }>
  publishedAt: string
  body?: any[]
}

export async function createPost(data: CreatePostData) {
  try {
    console.log('Creating post with data:', data)
    const result = await client.create({
      _type: 'post',
      ...data,
    })
    console.log('Post created successfully:', result)
    return result
  } catch (error: any) {
    console.error('Error creating post:', error)
    throw error
  }
}

export async function updatePost(id: string, data: Partial<CreatePostData>) {
  try {
    console.log('Updating post:', id, 'with data:', data)
    const result = await client.patch(id).set(data).commit()
    console.log('Post updated successfully:', result)
    return result
  } catch (error: any) {
    console.error('Error updating post:', error)
    throw error
  }
}

export async function deletePost(id: string) {
  try {
    console.log('Deleting post:', id)
    await client.delete(id)
    return true
  } catch (error: any) {
    console.error('Error deleting post:', error)
    throw error
  }
}


interface CreateAuthorData {
  name: string
  image?: { asset: { _ref: string } }
  bio?: string
}

export async function createAuthor(data: CreateAuthorData) {
  try {
    const result = await client.create({
      _type: 'author',
      ...data,
    })
    return result
  } catch (error) {
    console.error('Error creating author:', error)
    throw error
  }
}

export async function updateAuthor(id: string, data: Partial<CreateAuthorData>) {
  try {
    const result = await client.patch(id).set(data).commit()
    return result
  } catch (error) {
    console.error('Error updating author:', error)
    throw error
  }
}

export async function deleteAuthor(id: string) {
  try {
    await client.delete(id)
    return true
  } catch (error) {
    console.error('Error deleting author:', error)
    throw error
  }
}


interface CreateCategoryData {
  title: string
}

export async function createCategory(data: CreateCategoryData) {
  try {
    const result = await client.create({
      _type: 'category',
      ...data,
    })
    return result
  } catch (error) {
    console.error('Error creating category:', error)
    throw error
  }
}

export async function updateCategory(id: string, data: Partial<CreateCategoryData>) {
  try {
    const result = await client.patch(id).set(data).commit()
    return result
  } catch (error) {
    console.error('Error updating category:', error)
    throw error
  }
}

export async function deleteCategory(id: string) {
  try {
    await client.delete(id)
    return true
  } catch (error) {
    console.error('Error deleting category:', error)
    throw error
  }
}



export async function uploadImage(file: File) {
  try {
    const result = await client.assets.upload('image', file)
    return result
  } catch (error) {
    console.error('Error uploading image:', error)
    throw error
  }
}
