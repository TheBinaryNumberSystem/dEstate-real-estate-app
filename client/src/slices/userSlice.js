import { createSlice } from "@reduxjs/toolkit";

// Initial state
const initialState = {
  currentUser: null,
  authLoading: true,
};

// Create slice
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    setAuthLoading: (state, action) => {
      state.authLoading = action.payload;
    },
    // Action to set user (on login or fetch current user)
    setUser: (state, action) => {
      state.currentUser = action.payload;
      state.authLoading = false;
    },
    // Action to clear user (on logout)
    clearUser: (state) => {
      state.currentUser = null;
      state.authLoading = false;
    },
  },
});

// Export actions
export const { setAuthLoading, setUser, clearUser } = userSlice.actions;

// Export reducer (to add in store.js)
export default userSlice.reducer;
