import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { PayloadAction } from "@reduxjs/toolkit";
import axiosClient from "@/utils/axios";

// 🧩 Types
export interface Reply {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  } | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Post {
  _id: string;
  user: {
    _id: string;
    name: string;
    email: string;
  } | null;
  title: string;
  content: string;
  votes: number;
  upvotedBy?: string[];
  replies: Reply[];
  createdAt: string;
  updatedAt: string;
}

export interface PostState {
  posts: Post[];
  selectedPost: Post | null;
  loading: boolean;
  error: string | null;
}

// Input types
export interface CreatePostData {
  title: string;
  content: string;
}

export interface AddReplyData {
  postId: string;
  content: string;
}

// 🧠 Initial state
const initialState: PostState = {
  posts: [],
  selectedPost: null,
  loading: false,
  error: null,
};

// ✅ Fetch all posts
export const fetchPosts = createAsyncThunk<Post[], void, { rejectValue: string }>(
  "posts/fetchPosts",
  async (_, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get("/api/posts");
      return response.data.data || response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch posts"
      );
    }
  }
);

// ✅ Create new post
export const createPost = createAsyncThunk<Post, CreatePostData, { rejectValue: string }>(
  "posts/createPost",
  async (postData, { rejectWithValue }) => {
    try {
      const response = await axiosClient.post("/api/posts", postData);
      return response.data.data || response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to create post"
      );
    }
  }
);

// ✅ Get post by ID
export const getPostById = createAsyncThunk<Post, string, { rejectValue: string }>(
  "posts/getPostById",
  async (postId, { rejectWithValue }) => {
    try {
      const response = await axiosClient.get(`/api/posts/${postId}`);
      return response.data.data || response.data;
    } catch (error: any) {
      return rejectWithValue(
        error.response?.data?.message || "Failed to fetch post"
      );
    }
  }
);

// ✅ Add reply to post
export const addReply = createAsyncThunk<
  { postId: string; reply: Reply },
  AddReplyData,
  { rejectValue: string }
>("posts/addReply", async ({ postId, content }, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post(`/api/posts/${postId}/reply`, {
      content,
    });
    return {
      postId,
      reply: response.data.data || response.data,
    };
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to add reply"
    );
  }
});

// ✅ Upvote post
export const upvotePost = createAsyncThunk<
  { postId: string; votes: number },
  string,
  { rejectValue: string }
>("posts/upvotePost", async (postId, { rejectWithValue }) => {
  try {
    const response = await axiosClient.post(`/api/posts/${postId}/upvote`);
    return {
      postId,
      votes: response.data.votes,
    };
  } catch (error: any) {
    return rejectWithValue(
      error.response?.data?.message || "Failed to upvote post"
    );
  }
});

// 🧩 Slice
const postSlice = createSlice({
  name: "posts",
  initialState,
  reducers: {
    // Real-time: Add new post
    addNewPost: (state, action: PayloadAction<Post>) => {
      // Check if post already exists
      const exists = state.posts.some((post) => post._id === action.payload._id);
      if (!exists) {
        state.posts.unshift(action.payload); // Add to beginning
      }
    },
    // Real-time: Add reply to post
    addReplyToPost: (state, action: PayloadAction<{ postId: string; reply: Reply }>) => {
      const post = state.posts.find((p) => p._id === action.payload.postId);
      if (post) {
        // Check if reply already exists
        const exists = post.replies.some((r) => r._id === action.payload.reply._id);
        if (!exists) {
          post.replies.push(action.payload.reply);
        }
      }
      if (state.selectedPost?._id === action.payload.postId) {
        const exists = state.selectedPost.replies.some(
          (r) => r._id === action.payload.reply._id
        );
        if (!exists) {
          state.selectedPost.replies.push(action.payload.reply);
        }
      }
    },
    // Real-time: Update vote count
    updatePostVotes: (state, action: PayloadAction<{ postId: string; votes: number }>) => {
      const post = state.posts.find((p) => p._id === action.payload.postId);
      if (post) {
        post.votes = action.payload.votes;
      }
      if (state.selectedPost?._id === action.payload.postId) {
        state.selectedPost.votes = action.payload.votes;
      }
    },
    // Clear selected post
    clearSelectedPost: (state) => {
      state.selectedPost = null;
    },
    // Clear error
    clearError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch posts
      .addCase(fetchPosts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchPosts.fulfilled, (state, action) => {
        state.loading = false;
        state.posts = action.payload;
      })
      .addCase(fetchPosts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      // Create post
      .addCase(createPost.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(createPost.fulfilled, (state, action) => {
        state.loading = false;
        // Post will be added via socket event, but add optimistically
        const exists = state.posts.some((p) => p._id === action.payload._id);
        if (!exists) {
          state.posts.unshift(action.payload);
        }
      })
      .addCase(createPost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      // Get post by ID
      .addCase(getPostById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPostById.fulfilled, (state, action) => {
        state.loading = false;
        state.selectedPost = action.payload;
      })
      .addCase(getPostById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      // Add reply
      .addCase(addReply.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(addReply.fulfilled, (state) => {
        state.loading = false;
        // Reply will be added via socket event
      })
      .addCase(addReply.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      })
      // Upvote post
      .addCase(upvotePost.pending, (state) => {
        state.loading = true;
      })
      .addCase(upvotePost.fulfilled, (state) => {
        state.loading = false;
        // Vote will be updated via socket event
      })
      .addCase(upvotePost.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload || null;
      });
  },
});

export const {
  addNewPost,
  addReplyToPost,
  updatePostVotes,
  clearSelectedPost,
  clearError,
} = postSlice.actions;

export default postSlice.reducer;

