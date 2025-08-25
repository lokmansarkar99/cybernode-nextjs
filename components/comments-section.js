"use client"

import { useState, useEffect } from "react"
import { useAuth } from "../contexts/auth-context"
import { Button } from "./ui/button"
import { Textarea } from "./ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar"
import { Alert, AlertDescription } from "./ui/alert"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "./ui/dropdown-menu"
import { addComment, updateComment, deleteComment, toggleCommentLike, getComments } from "../lib/comment-utils"
import { MessageCircle, Heart, MoreVertical, Edit, Trash2, Send } from "lucide-react"

export default function CommentsSection({ postId }) {
  const { user } = useAuth()
  const [comments, setComments] = useState([])
  const [newComment, setNewComment] = useState("")
  const [editingComment, setEditingComment] = useState(null)
  const [editContent, setEditContent] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    loadComments()
  }, [postId])

  const loadComments = () => {
    const postComments = getComments(postId)
    setComments(postComments)
  }

  const handleSubmitComment = async (e) => {
    e.preventDefault()
    if (!user) return

    if (!newComment.trim()) {
      setError("Comment cannot be empty")
      return
    }

    setSubmitting(true)
    setError("")

    try {
      const commentData = {
        content: newComment.trim(),
        authorId: user.id,
        authorName: user.name,
        authorAvatar: user.avatar,
      }

      const savedComment = addComment(postId, commentData)
      if (savedComment) {
        setComments((prev) => [savedComment, ...prev])
        setNewComment("")
      }
    } catch (err) {
      setError("Failed to post comment. Please try again.")
    }

    setSubmitting(false)
  }

  const handleEditComment = (comment) => {
    setEditingComment(comment.id)
    setEditContent(comment.content)
  }

  const handleUpdateComment = async (commentId) => {
    if (!editContent.trim()) {
      setError("Comment cannot be empty")
      return
    }

    setError("")

    try {
      const updatedComment = updateComment(postId, commentId, { content: editContent.trim() })
      if (updatedComment) {
        setComments((prev) => prev.map((c) => (c.id === commentId ? updatedComment : c)))
        setEditingComment(null)
        setEditContent("")
      }
    } catch (err) {
      setError("Failed to update comment. Please try again.")
    }
  }

  const handleDeleteComment = async (commentId) => {
    if (window.confirm("Are you sure you want to delete this comment?")) {
      try {
        const success = deleteComment(postId, commentId)
        if (success) {
          setComments((prev) => prev.filter((c) => c.id !== commentId))
        }
      } catch (err) {
        setError("Failed to delete comment. Please try again.")
      }
    }
  }

  const handleLikeComment = async (commentId) => {
    if (!user) return

    try {
      const newLikeCount = toggleCommentLike(postId, commentId, user.id)
      setComments((prev) =>
        prev.map((c) => {
          if (c.id === commentId) {
            const likes = c.likes || []
            const isLiked = likes.includes(user.id)
            return {
              ...c,
              likes: isLiked ? likes.filter((id) => id !== user.id) : [...likes, user.id],
            }
          }
          return c
        }),
      )
    } catch (err) {
      setError("Failed to like comment. Please try again.")
    }
  }

  const cancelEdit = () => {
    setEditingComment(null)
    setEditContent("")
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <MessageCircle className="w-5 h-5 mr-2" />
          Comments ({comments.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Comment Form */}
        {user ? (
          <form onSubmit={handleSubmitComment} className="space-y-4">
            <div className="flex items-start space-x-3">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
                <AvatarFallback className="text-sm">{user.name?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <Textarea
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  rows={3}
                  className="resize-none"
                />
                <div className="flex justify-end mt-2">
                  <Button
                    type="submit"
                    disabled={submitting || !newComment.trim()}
                    className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                  >
                    <Send className="w-4 h-4 mr-2" />
                    {submitting ? "Posting..." : "Post Comment"}
                  </Button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="text-center py-6 bg-gray-50 rounded-lg">
            <MessageCircle className="w-8 h-8 text-gray-400 mx-auto mb-2" />
            <p className="text-gray-600 mb-4">Sign in to join the conversation</p>
            <Button className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700">
              Sign In
            </Button>
          </div>
        )}

        {/* Comments List */}
        <div className="space-y-4">
          {comments.length === 0 ? (
            <div className="text-center py-8">
              <MessageCircle className="w-12 h-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">No comments yet. Be the first to share your thoughts!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="flex items-start space-x-3 p-4 bg-gray-50 rounded-lg">
                <Avatar className="h-8 w-8">
                  <AvatarImage src={comment.authorAvatar || "/placeholder.svg"} alt={comment.authorName} />
                  <AvatarFallback className="text-sm">{comment.authorName?.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-medium text-sm text-gray-900">{comment.authorName}</span>
                      <span className="text-xs text-gray-500">
                        {new Date(comment.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                      {comment.updatedAt !== comment.createdAt && (
                        <span className="text-xs text-gray-400">(edited)</span>
                      )}
                    </div>
                    {user && user.id === comment.authorId && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="h-6 w-6 p-0">
                            <MoreVertical className="h-3 w-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => handleEditComment(comment)}>
                            <Edit className="mr-2 h-3 w-3" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => handleDeleteComment(comment.id)} className="text-red-600">
                            <Trash2 className="mr-2 h-3 w-3" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>

                  {editingComment === comment.id ? (
                    <div className="space-y-2">
                      <Textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        rows={3}
                        className="resize-none"
                      />
                      <div className="flex space-x-2">
                        <Button size="sm" onClick={() => handleUpdateComment(comment.id)}>
                          Save
                        </Button>
                        <Button size="sm" variant="outline" onClick={cancelEdit}>
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <p className="text-sm text-gray-700 whitespace-pre-wrap">{comment.content}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleLikeComment(comment.id)}
                          className={`h-6 px-2 ${
                            user && (comment.likes || []).includes(user.id)
                              ? "text-red-600 hover:text-red-700"
                              : "text-gray-500 hover:text-gray-700"
                          }`}
                        >
                          <Heart
                            className={`w-3 h-3 mr-1 ${
                              user && (comment.likes || []).includes(user.id) ? "fill-current" : ""
                            }`}
                          />
                          {(comment.likes || []).length}
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  )
}
