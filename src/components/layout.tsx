import { Outlet, Link, useNavigate } from "react-router-dom"
import { ThemeToggle } from "./theme-toggle"
import { Button } from "./ui/button"
import { useAppDispatch, useAppSelector } from "@/store/appStore"
import { logoutUser } from "@/store/authSlice"
import { LogOut, User } from "lucide-react"

export default function Layout() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAppSelector((state) => state.authSlice)

  const handleLogout = async () => {
    try {
      await dispatch(logoutUser()).unwrap()
      navigate("/")
    } catch (error) {
      console.error("Logout failed:", error)
      // Even if logout fails on backend, clear local state
      navigate("/")
    }
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <Link to="/" className="text-xl font-bold hover:opacity-80 transition-opacity">
            Learnato Forum
          </Link>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>{user?.name || user?.email}</span>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="gap-2"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button variant="default" size="sm">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </div>
  )
}

