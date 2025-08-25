// Utility functions for comment management

export const addComment = (postId, commentData) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const postIndex = posts.findIndex((p) => p.id === postId)

  if (postIndex !== -1) {
    if (!posts[postIndex].comments) {
      posts[postIndex].comments = []
    }

    const newComment = {
      id: Date.now().toString(),
      ...commentData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      likes: [],
    }

    posts[postIndex].comments.unshift(newComment)
    localStorage.setItem("blogPosts", JSON.stringify(posts))
    return newComment
  }

  return null
}

export const updateComment = (postId, commentId, updatedData) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const postIndex = posts.findIndex((p) => p.id === postId)

  if (postIndex !== -1 && posts[postIndex].comments) {
    const commentIndex = posts[postIndex].comments.findIndex((c) => c.id === commentId)
    if (commentIndex !== -1) {
      posts[postIndex].comments[commentIndex] = {
        ...posts[postIndex].comments[commentIndex],
        ...updatedData,
        updatedAt: new Date().toISOString(),
      }
      localStorage.setItem("blogPosts", JSON.stringify(posts))
      return posts[postIndex].comments[commentIndex]
    }
  }

  return null
}

export const deleteComment = (postId, commentId) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const postIndex = posts.findIndex((p) => p.id === postId)

  if (postIndex !== -1 && posts[postIndex].comments) {
    posts[postIndex].comments = posts[postIndex].comments.filter((c) => c.id !== commentId)
    localStorage.setItem("blogPosts", JSON.stringify(posts))
    return true
  }

  return false
}

export const toggleCommentLike = (postId, commentId, userId) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const postIndex = posts.findIndex((p) => p.id === postId)

  if (postIndex !== -1 && posts[postIndex].comments) {
    const commentIndex = posts[postIndex].comments.findIndex((c) => c.id === commentId)
    if (commentIndex !== -1) {
      const likes = posts[postIndex].comments[commentIndex].likes || []
      const userLikeIndex = likes.indexOf(userId)

      if (userLikeIndex !== -1) {
        likes.splice(userLikeIndex, 1)
      } else {
        likes.push(userId)
      }

      posts[postIndex].comments[commentIndex].likes = likes
      localStorage.setItem("blogPosts", JSON.stringify(posts))
      return likes.length
    }
  }

  return 0
}

export const getComments = (postId) => {
  const posts = JSON.parse(localStorage.getItem("blogPosts") || "[]")
  const post = posts.find((p) => p.id === postId)
  return post?.comments || []
}
