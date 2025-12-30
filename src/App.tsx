import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import './App.css'
import Home from './pages/Home'
import Post from './pages/Post'
import Category from './pages/Category'
import ManagePosts from './pages/ManagePosts'
import PostForm from './pages/PostForm'
import ManageAuthors from './pages/ManageAuthors'
import AuthorForm from './pages/AuthorForm'
import ManageCategories from './pages/ManageCategories'
import CategoryForm from './pages/CategoryForm'

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="navbar-content">
            <a href="/" className="logo">
              📝 Blog
            </a>
            <ul className="nav-links">
              <li>
                <a href="/">Home</a>
              </li>
              <li>
                <a href="/manage/posts">Manage Posts</a>
              </li>
              <li>
                <a href="/manage/authors">Manage Authors</a>
              </li>
              <li>
                <a href="/manage/categories">Manage Categories</a>
              </li>
            </ul>
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/post/:slug" element={<Post />} />
          <Route path="/category/:categoryTitle" element={<Category />} />

          <Route path="/manage/posts" element={<ManagePosts />} />
          <Route path="/manage/posts/create" element={<PostForm />} />
          <Route path="/manage/posts/edit/:id" element={<PostForm />} />
          <Route path="/manage/authors" element={<ManageAuthors />} />
          <Route path="/manage/authors/create" element={<AuthorForm />} />
          <Route path="/manage/authors/edit/:id" element={<AuthorForm />} />
          <Route path="/manage/categories" element={<ManageCategories />} />
          <Route path="/manage/categories/create" element={<CategoryForm />} />
          <Route path="/manage/categories/edit/:id" element={<CategoryForm />} />
        </Routes>
      </div>
    </Router>
  )
}

export default App
