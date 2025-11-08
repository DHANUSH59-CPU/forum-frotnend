import { useState, useEffect } from "react"
import { VoteButton } from "./vote-button"
import { ReplySection } from "./reply-section"
import { type Post } from "@/store/postSlice"
import { formatDistanceToNow } from "date-fns"
import { getSocket } from "@/utils/socket"

interface PostCardProps {
  post: Post
}

export function PostCard({ post }: PostCardProps) {
  const [isRepliesExpanded, setIsRepliesExpanded] = useState(false)

  // Join/leave post room when replies are expanded/collapsed
  useEffect(() => {
    const socket = getSocket()
    if (!socket) return

    if (isRepliesExpanded) {
      socket.emit("joinPost", post._id)
    } else {
      socket.emit("leavePost", post._id)
    }

    // Cleanup: leave room when component unmounts
    return () => {
      if (socket && isRepliesExpanded) {
        socket.emit("leavePost", post._id)
      }
    }
  }, [isRepliesExpanded, post._id])

  // Handle null/undefined user data
  const userName = post.user?.name || post.user?.email || "Unknown User"
  const userInitials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2)

  return (
    <div className="border-b border-border/40 py-6 first:pt-0 last:border-b-0">
      <div className="flex gap-4">
        {/* Left Sidebar - Vote Button */}
        <div className="flex flex-col items-center pt-1">
          <VoteButton
            postId={post._id}
            votes={post.votes}
            upvotedBy={post.upvotedBy || []}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1 min-w-0">
          {/* Post Title */}
          <h2 className="text-xl font-semibold mb-2 text-foreground leading-tight hover:text-primary/80 cursor-pointer">
            {post.title}
          </h2>

          {/* Post Content */}
          <div className="mb-4">
            <p className="text-foreground/90 whitespace-pre-wrap leading-relaxed">
              {post.content}
            </p>
          </div>

          {/* User Info and Actions */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {/* Avatar */}
              <div className="flex items-center justify-center w-7 h-7 rounded-full bg-primary/10 text-primary text-xs font-medium">
                {userInitials}
              </div>
              
              {/* User Name and Timestamp */}
              <div className="flex items-center gap-2 text-sm">
                <span className="text-foreground/80 font-medium">{userName}</span>
                {post.createdAt && (
                  <>
                    <span className="text-muted-foreground">·</span>
                    <span className="text-muted-foreground">
                      {formatDistanceToNow(new Date(post.createdAt), {
                        addSuffix: true,
                      })}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* Reply Button (only when collapsed) */}
            {!isRepliesExpanded && (
              <ReplySection
                postId={post._id}
                replies={post.replies}
                isExpanded={isRepliesExpanded}
                onToggle={() => setIsRepliesExpanded(!isRepliesExpanded)}
              />
            )}
          </div>

          {/* Replies Section (only when expanded) */}
          {isRepliesExpanded && (
            <ReplySection
              postId={post._id}
              replies={post.replies}
              isExpanded={isRepliesExpanded}
              onToggle={() => setIsRepliesExpanded(!isRepliesExpanded)}
            />
          )}
        </div>
      </div>
    </div>
  )
}

