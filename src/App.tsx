import "./App.css";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ThemeProvider } from "./components/theme-provider";
import Layout from "./components/layout";
import Home from "./pages/Home";
import Login from "./pages/Login";
import { SignupFormPage } from "./pages/Signup";
import Posts from "./pages/Posts";
import { useAppDispatch, useAppSelector } from "@/store/appStore";
import { authenticateUser } from "@/store/authSlice";
import { Loader } from "./components/loader";

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading } = useAppSelector((s) => s.authSlice);
  const [authChecked, setAuthChecked] = useState(false);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        await dispatch(authenticateUser()).unwrap();
      } catch (error) {
        // Auth check failed - user is not authenticated, which is fine
        console.log("User not authenticated");
      } finally {
        setAuthChecked(true);
      }
    };
    checkAuth();
  }, [dispatch]);

  return (
    <ThemeProvider>
      <BrowserRouter>
        {loading || !authChecked ? (
          <div className="flex min-h-[60vh] items-center justify-center">
            <Loader title="Checking your session..." subtitle="Loading" />
          </div>
        ) : (
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Home />} />
              <Route
                path="/login"
                element={
                  isAuthenticated ? <Navigate to="/" replace /> : <Login />
                }
              />
              <Route
                path="/signup"
                element={
                  isAuthenticated ? (
                    <Navigate to="/" replace />
                  ) : (
                    <SignupFormPage />
                  )
                }
              />
              <Route
                path="/posts"
                element={
                  isAuthenticated ? <Posts /> : <Navigate to="/login" replace />
                }
              />
            </Route>
          </Routes>
        )}
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;
