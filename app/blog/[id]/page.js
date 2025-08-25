"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import { useAuth } from "../../../contexts/auth-context"
import Navbar from "../../../components/navbar"
import { Button } from "../../../components/ui/button"
import { Card, CardContent } from "../../../components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "../../../components/ui/avatar"
import { Badge } from "../../../components/ui/badge"
import { Separator } from "../../../components/ui/separator"
import { getBlogPost, incrementViews, toggleLike } from "../../../lib/blog-utils"
import { Calendar, Eye, Heart, MessageCircle, Share2, Edit, ArrowLeft } from "lucide-react"
import CommentsSection from "../../../components/comments-section"

export default function BlogPostPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const router = useRouter()

  const [post, setPost] = useState(null)
  const [loading, setLoading] = useState(true)
  const [liked, setLiked] = useState(false)
  const [likeCount, setLikeCount] = useState(0)

  useEffect(() => {
    if (!id) {
      setLoading(false)
      return
    }

    const fetchPost = async () => {
      try {
        const blogPost = await getBlogPost(id)
        setPost(blogPost)
        setLikeCount(blogPost?.likes?.length || 0)
        setLiked(user ? blogPost?.likes?.includes(user.id) : false)

        // Increment views asynchronously (don't wait)
        incrementViews(id)
      } catch (err) {
        console.error("Failed to fetch post:", err)
        setPost(null) // Make sure to set post to null on error
      } finally {
        setLoading(false)
      }
    }

    fetchPost()
  }, [id, user])

  const handleLike = async () => {
    if (!user) {
      router.push("/login")
      return
    }

    try {
      const newCount = await toggleLike(id, user.id)
      setLikeCount(newCount)
      setLiked((prev) => !prev)
    } catch (err) {
      console.error("Failed to toggle like:", err)
    }
  }

  const handleShare = async () => {
    if (!post) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: post.title,
          text: post.excerpt,
          url: window.location.href,
        })
      } catch (err) {
        console.log("Error sharing:", err)
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
      alert("Post URL copied to clipboard!")
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading post...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Post not found</h1>
          <p className="text-gray-600 mb-8">The post you're looking for doesn't exist or has been removed.</p>
          <Link href="/blogs">
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              Browse All Posts
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back button */}
        <div className="mb-6">
          <Button variant="ghost" onClick={() => router.back()} className="flex items-center">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <article>
          {/* Featured Image */}
          {post.featuredImage && (
            <div className="aspect-video overflow-hidden rounded-lg mb-8">
              <img src={post.featuredImage} alt={post.title} className="w-full h-full object-cover" />
            </div>
          )}

          {/* Header */}
          <header className="mb-8">
            <div className="flex items-center justify-between mb-4">
              {post.category && <Badge className="mb-2">{post.category}</Badge>}
              {user && user.id === post.authorId && (
                <Link href={`/edit/${post._id}`}>
                  <Button variant="outline" size="sm">
                    <Edit className="w-4 h-4 mr-2" />
                    Edit
                  </Button>
                </Link>
              )}
            </div>

            <h1 className="text-4xl font-bold text-gray-900 mb-4 leading-tight">{post.title}</h1>

            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center space-x-3">
                <Avatar className="h-10 w-10">
                  <AvatarImage src={post.authorAvatar || "/placeholder.svg"} alt={post.authorName} />
                  <AvatarFallback>{post.authorName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium text-gray-900">{post.authorName}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span className="flex items-center">
                      <Calendar className="w-3 h-3 mr-1" />
                      {new Date(post.createdAt).toLocaleDateString("en-US", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      })}
                    </span>
                    <span className="flex items-center">
                      <Eye className="w-3 h-3 mr-1" />
                      {post.views || 0} views
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLike}
                  className={liked ? "text-red-600 border-red-200 bg-red-50" : ""}
                >
                  <Heart className={`w-4 h-4 mr-2 ${liked ? "fill-current" : ""}`} />
                  {likeCount}
                </Button>
                <Button variant="outline" size="sm">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  {(post.comments || []).length}
                </Button>
                <Button variant="outline" size="sm" onClick={handleShare}>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>
          </header>

          <Separator className="mb-8" />

          {/* Content */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="prose prose-lg max-w-none">
                <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">{post.content}</div>
              </div>
            </CardContent>
          </Card>

          {/* Tags */}
          {post.tags?.length > 0 && (
            <div className="mb-8">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Tags</h3>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag) => (
                  <Badge key={tag} variant="secondary">
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Author bio */}
          <Card className="mb-8">
            <CardContent className="pt-6">
              <div className="flex items-start space-x-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={post.authorAvatar || "/placeholder.svg"} alt={post.authorName} />
                  <AvatarFallback className="text-lg">{post.authorName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-gray-900 mb-1">About {post.authorName}</h3>
                  <p className="text-gray-600">
                    A passionate writer sharing insights and stories with the BlogSpace community.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Comments */}
          <CommentsSection postId={id} />
        </article>
      </div>
    </div>
  )
}