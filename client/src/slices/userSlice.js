import { createSlice } from "@reduxjs/toolkit";

// Initial state
const initialState = {
  currentUser: null,
};

// Create slice
const userSlice = createSlice({
  name: "user",
  initialState,
  reducers: {
    // Action to set user (on login or fetch current user)
    setUser: (state, action) => {
      state.currentUser = action.payload;
    },
    // Action to clear user (on logout)
    clearUser: (state) => {
      state.currentUser = null;
    },
  },
});

// Export actions
export const { setUser, clearUser } = userSlice.actions;

// Export reducer (to add in store.js)
export default userSlice.reducer;
