import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useAppDispatch, useAppSelector } from "@/store/appStore"
import { addReply, type Reply } from "@/store/postSlice"
import { MessageSquare, Send, X } from "lucide-react"
import { formatDistanceToNow } from "date-fns"

interface ReplySectionProps {
  postId: string
  replies: Reply[]
  isExpanded: boolean
  onToggle: () => void
}

export function ReplySection({
  postId,
  replies,
  isExpanded,
  onToggle,
}: ReplySectionProps) {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.authSlice)
  const { loading } = useAppSelector((state) => state.postSlice)

  const [replyContent, setReplyContent] = useState("")
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!replyContent.trim()) {
      setError("Reply content is required")
      return
    }

    try {
      await dispatch(
        addReply({
          postId,
          content: replyContent.trim(),
        })
      ).unwrap()

      setReplyContent("")
      setError("")
    } catch (err: any) {
      const errorMessage = err?.message || (typeof err === "string" ? err : "Failed to add reply")
      setError(errorMessage)
    }
  }

  // Collapsed state - just show reply button
  if (!isExpanded) {
    return (
      <Button
        variant="ghost"
        size="sm"
        onClick={onToggle}
        className="text-sm text-muted-foreground hover:text-foreground h-8 px-3 -mr-3"
      >
        <MessageSquare className="h-4 w-4 mr-1.5" />
        <span>{replies.length}</span>
      </Button>
    )
  }

  // Expanded state - show replies and form
  return (
    <div className="mt-6 border-t border-border/40 pt-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold text-foreground">
          {replies.length} {replies.length === 1 ? "Reply" : "Replies"}
        </h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="h-7 w-7 p-0 text-muted-foreground hover:text-foreground"
          aria-label="Close replies"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      {/* Replies List */}
      <div className="space-y-4 mb-4">
        {replies.length === 0 ? (
          <p className="text-muted-foreground text-sm py-2">No replies yet. Be the first to reply!</p>
        ) : (
          replies.map((reply) => {
            const replyUserName = reply.user?.name || reply.user?.email || "Unknown User"
            const replyInitials = replyUserName
              .split(" ")
              .map((n) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)
            
            return (
              <div
                key={reply._id}
                className="flex gap-3 pl-4 border-l-2 border-border/20"
              >
                {/* Reply Avatar */}
                <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary text-xs font-medium flex-shrink-0 mt-0.5">
                  {replyInitials}
                </div>
                
                {/* Reply Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium text-sm text-foreground">{replyUserName}</span>
                    {reply.createdAt && (
                      <>
                        <span className="text-muted-foreground text-xs">·</span>
                        <span className="text-muted-foreground text-xs">
                          {formatDistanceToNow(new Date(reply.createdAt), {
                            addSuffix: true,
                          })}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm text-foreground/90 leading-relaxed">{reply.content}</p>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Reply Form */}
      {user && (
        <div className="pl-4 border-l-2 border-border/20">
          <form onSubmit={handleSubmit} className="space-y-3">
            <Textarea
              id={`reply-${postId}`}
              placeholder="Write your reply..."
              value={replyContent}
              onChange={(e) => {
                setReplyContent(e.target.value)
                setError("")
              }}
              rows={3}
              className="resize-none"
              required
            />
            {error && (
              <p className="text-destructive text-sm">{error}</p>
            )}
            <div className="flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onToggle}
                className="text-sm"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                size="sm" 
                disabled={loading || !replyContent.trim()}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <span className="animate-spin">⏳</span>
                    Posting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4" />
                    Reply
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}