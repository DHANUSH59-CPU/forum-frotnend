import { PostCard } from "./post-card"
import { useAppSelector } from "@/store/appStore"
import { Loader } from "./loader"
import { MessageSquare } from "lucide-react"

export function PostList() {
  const { posts, loading, error } = useAppSelector((state) => state.postSlice)

  if (loading && posts.length === 0) {
    return (
      <div className="flex justify-center items-center py-12">
        <Loader title="Loading posts..." />
      </div>
    )
  }

  if (error) {
    return (
      <div className="p-4 rounded-lg border border-destructive bg-destructive/10">
        <p className="text-destructive">{error}</p>
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="text-center py-12 space-y-4">
        <MessageSquare className="h-12 w-12 mx-auto text-muted-foreground" />
        <div>
          <h3 className="text-lg font-semibold mb-2">No posts yet</h3>
          <p className="text-muted-foreground">
            Be the first to share your thoughts and start a discussion!
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-lg border border-border/40 p-6">
      {posts.map((post) => (
        <PostCard key={post._id} post={post} />
      ))}
    </div>
  )
}

