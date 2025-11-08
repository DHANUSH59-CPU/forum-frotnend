import { Button } from "@/components/ui/button"
import { ChevronUp } from "lucide-react"
import { useAppDispatch, useAppSelector } from "@/store/appStore"
import { upvotePost } from "@/store/postSlice"

interface VoteButtonProps {
  postId: string
  votes: number
  upvotedBy?: string[]
  className?: string
}

export function VoteButton({ postId, votes, upvotedBy = [], className }: VoteButtonProps) {
  const dispatch = useAppDispatch()
  const { user } = useAppSelector((state) => state.authSlice)
  const { loading } = useAppSelector((state) => state.postSlice)

  const hasUpvoted = user?._id && upvotedBy.includes(user._id)

  const handleUpvote = async () => {
    if (!user || hasUpvoted || loading) {
      return
    }

    try {
      await dispatch(upvotePost(postId)).unwrap()
    } catch (error) {
      console.error("Failed to upvote post:", error)
    }
  }

  if (!user) {
    return (
      <div className="flex flex-col items-center">
        <div className="h-8 w-8 rounded hover:bg-accent flex items-center justify-center">
          <ChevronUp className="h-5 w-5 text-muted-foreground" />
        </div>
        <span className="text-xs font-medium mt-0.5 text-muted-foreground">
          {votes}
        </span>
      </div>
    )
  }

  return (
    <div className={`flex flex-col items-center ${className || ""}`}>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleUpvote}
        disabled={hasUpvoted || loading}
        className={`h-8 w-8 p-0 rounded hover:bg-accent ${
          hasUpvoted 
            ? "text-primary bg-primary/10 hover:bg-primary/20" 
            : "text-muted-foreground hover:text-foreground"
        }`}
      >
        <ChevronUp className={`h-5 w-5 ${hasUpvoted ? "fill-current" : ""}`} />
      </Button>
      <span className={`text-xs font-medium mt-0.5 ${hasUpvoted ? "text-primary" : "text-muted-foreground"}`}>
        {votes}
      </span>
    </div>
  )
}

