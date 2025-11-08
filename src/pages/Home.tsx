import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { MessageCircle } from "lucide-react";
import { useAppSelector } from "@/store/appStore";

export default function Home() {
  const { isAuthenticated } = useAppSelector((state) => state.authSlice);

  return (
    <div className="container mx-auto p-8">
      <div className="max-w-3xl mx-auto text-center">
        <h1 className="text-4xl font-bold mb-4">Welcome to Learnato Forum</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Your community learning platform. Join discussions, share knowledge, and connect with learners.
        </p>
        
        {isAuthenticated ? (
          <Link to="/posts">
            <Button size="lg" className="gap-2">
              <MessageCircle className="h-5 w-5" />
              Join Chat
            </Button>
          </Link>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Please log in to join the chat and participate in discussions.
            </p>
            <div className="flex gap-4 justify-center">
              <Link to="/login">
                <Button variant="outline" size="lg">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button size="lg">
                  Sign Up
                </Button>
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

