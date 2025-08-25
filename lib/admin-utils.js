// Utility functions for admin operations

export const getAllUsers = () => {
  return JSON.parse(localStorage.getItem("blogUsers") || "[]")
}

export const updateUserRole = (userId, newRole) => {
  const users = JSON.parse(localStorage.getItem("blogUsers") || "[]")
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex !== -1) {
    users[userIndex].role = newRole
    localStorage.setItem("blogUsers", JSON.stringify(users))
    return users[userIndex]
  }

  return null
}

export const deleteUser = (userId) => {
  const users = JSON.parse(localStorage.getItem("blogUsers") || "[]")
  const filteredUsers = users.filter((u) => u.id !== userId)
  localStorage.setItem("blogUsers", JSON.stringify(filteredUsers))

  // Also remove user's posts and comments
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const filteredPosts = posts.filter((p) => p.authorId !== userId)

  // Remove user's comments from all posts
  const updatedPosts = filteredPosts.map((post) => ({
    ...post,
    comments: (post.comments || []).filter((c) => c.authorId !== userId),
  }))

  localStorage.setItem("blogPosts", JSON.stringify(updatedPosts))
  return true
}

export const deletePost = (postId) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const filteredPosts = posts.filter((p) => p.id !== postId)
  localStorage.setItem("blogPosts", JSON.stringify(filteredPosts))
  return true
}

export const getSystemStats = () => {
  const users = JSON.parse(localStorage.getItem("blogUsers") || "[]")
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")

  const totalComments = posts.reduce((sum, post) => sum + (post.comments || []).length, 0)
  const totalViews = posts.reduce((sum, post) => sum + (post.views || 0), 0)
  const totalLikes = posts.reduce((sum, post) => sum + (post.likes || []).length, 0)

  const recentUsers = users.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  const recentPosts = posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5)

  const categoryStats = posts.reduce((acc, post) => {
    if (post.category) {
      acc[post.category] = (acc[post.category] || 0) + 1
    }
    return acc
  }, {})

  return {
    totalUsers: users.length,
    totalPosts: posts.length,
    totalComments,
    totalViews,
    totalLikes,
    adminUsers: users.filter((u) => u.role === "admin").length,
    recentUsers,
    recentPosts,
    categoryStats,
  }
}

export const getAllComments = () => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const allComments = []

  posts.forEach((post) => {
    if (post.comments && post.comments.length > 0) {
      post.comments.forEach((comment) => {
        allComments.push({
          ...comment,
          postId: post.id,
          postTitle: post.title,
        })
      })
    }
  })

  return allComments.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
}

export const deleteCommentAdmin = (postId, commentId) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const postIndex = posts.findIndex((p) => p.id === postId)

  if (postIndex !== -1 && posts[postIndex].comments) {
    posts[postIndex].comments = posts[postIndex].comments.filter((c) => c.id !== commentId)
    localStorage.setItem("blogPosts", JSON.stringify(posts))
    return true
  }

  return false
}
