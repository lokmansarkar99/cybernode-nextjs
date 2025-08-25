// lib/blog-utils.js

// --- Helper functions ---

// Generate a URL-friendly slug from a title
export const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9 -]/g, "") // remove invalid chars
    .replace(/\s+/g, "-")        // replace spaces with -
    .replace(/-+/g, "-")         // collapse multiple -
    .trim()
}

// Generate an excerpt from content (strips HTML)
export const generateExcerpt = (content, maxLength = 150) => {
  if (!content) return ""
  const plainText = content.replace(/<[^>]*>/g, "")
  return plainText.length > maxLength ? plainText.substring(0, maxLength) + "..." : plainText
}

// Return list of blog categories
export const getCategories = () => [
  "Technology",
  "Lifestyle",
  "Travel",
  "Food",
  "Health",
  "Business",
  "Education",
  "Entertainment",
  "Sports",
  "Science",
]

// --- MongoDB / API fetch functions ---

// Helper to get base URL (server vs client)
const getBaseUrl = () => {
  if (typeof window !== "undefined") return "" // client-side relative URLs
  return process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000" // server-side
}

// Fetch a single blog post by ID
export const getBlogPost = async (id) => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/blog/${id}`, {
      cache: "no-store", // always fetch fresh
    })
    if (!res.ok) {
      console.error("Failed to fetch post:", res.status, res.statusText)
      return null
    }
    return await res.json()
  } catch (err) {
    console.error("Error fetching post:", err)
    return null
  }
}

// Fetch all blog posts with optional filters
export const getBlogPosts = async (filters = {}) => {
  try {
    const query = new URLSearchParams(filters)
    const res = await fetch(`${getBaseUrl()}/api/blog?${query.toString()}`, {
      cache: "no-store",
    })
    if (!res.ok) {
      console.error("Failed to fetch posts:", res.status, res.statusText)
      return [] // return empty array if fetch fails
    }
    const data = await res.json()
    return Array.isArray(data) ? data : [] // always return an array
  } catch (err) {
    console.error("Error fetching posts:", err)
    return [] // fallback empty array
  }
}

// Increment view count for a post
export const incrementViews = async (id) => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/blog/${id}/view`, { method: "POST" })
    if (!res.ok) console.error("Failed to increment views")
  } catch (err) {
    console.error("Error incrementing views:", err)
  }
}

// Toggle like for a post (returns new like count)
export const toggleLike = async (id, userId) => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/blog/${id}/like`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId }),
    })
    if (!res.ok) {
      console.error("Failed to toggle like")
      return 0
    }
    const data = await res.json()
    return typeof data === "number" ? data : 0
  } catch (err) {
    console.error("Error toggling like:", err)
    return 0
  }
}

// Save a new blog post
export const saveBlogPost = async (postData) => {
  try {
    const res = await fetch(`${getBaseUrl()}/api/blog`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(postData),
    })
    if (!res.ok) {
      console.error("Failed to save post:", res.status, res.statusText)
      return null
    }
    return await res.json()
  } catch (err) {
    console.error("Error saving post:", err)
    return null
  }
}
