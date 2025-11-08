import { useEffect } from "react"
import { PostForm } from "@/components/post-form"
import { PostList } from "@/components/post-list"
import { useAppDispatch, useAppSelector } from "@/store/appStore"
import { fetchPosts, addNewPost, addReplyToPost, updatePostVotes } from "@/store/postSlice"
import { initializeSocket } from "@/utils/socket"
import { type Post, type Reply } from "@/store/postSlice"

export default function Posts() {
  const dispatch = useAppDispatch()
  const { isAuthenticated } = useAppSelector((state) => state.authSlice)

  // Fetch posts on mount
  useEffect(() => {
    if (isAuthenticated) {
      dispatch(fetchPosts())
    }
  }, [dispatch, isAuthenticated])

  // Initialize Socket.io and set up real-time listeners
  useEffect(() => {
    if (!isAuthenticated) {
      return
    }

    // Initialize socket connection
    const socket = initializeSocket()

    // Listen for new posts
    socket.on("newPost", (post: Post) => {
      console.log("📨 New post received:", post)
      dispatch(addNewPost(post))
    })

    // Listen for new replies
    socket.on("replyAdded", (data: { postId: string; reply: Reply }) => {
      console.log("💬 New reply received:", data)
      dispatch(addReplyToPost(data))
    })

    // Listen for vote updates
    socket.on("voteUpdated", (data: { postId: string; votes: number }) => {
      console.log("⬆️ Vote updated:", data)
      dispatch(updatePostVotes(data))
    })

    // Cleanup on unmount
    return () => {
      socket.off("newPost")
      socket.off("replyAdded")
      socket.off("voteUpdated")
    }
  }, [dispatch, isAuthenticated])

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto p-8 text-center">
        <p className="text-muted-foreground">Please log in to view posts.</p>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-4 md:p-8 max-w-3xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Forum Posts</h1>
        <p className="text-muted-foreground">
          Share your thoughts and join the conversation
        </p>
      </div>

      <PostForm />
      <PostList />
    </div>
  )
}
