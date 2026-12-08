import { createSlice } from "@reduxjs/toolkit";

const listingsSlice = createSlice({
  name: "listings",
  initialState: {
    data: [], // all listings
    selectedListing: null, // 👈 for update page
    loading: false,
    error: null,
  },
  reducers: {
    // ⏳ set loading
    setListingsLoading: (state, action) => {
      state.loading = action.payload;
    },

    // ✅ set all listings
    setListings: (state, action) => {
      state.data = action.payload;
      state.loading = false;
      state.error = null;
    },

    // ✅ set a single listing (for update page)
    setSelectedListing: (state, action) => {
      state.selectedListing = action.payload;
      state.loading = false;
      state.error = null;
    },

    // ❌ handle error
    setListingsError: (state, action) => {
      state.error = action.payload;
      state.loading = false;
    },

    // 🧹 clear error
    clearListingsError: (state) => {
      state.error = null;
    },

    // 🗑️ remove listing by id
    removeListing: (state, action) => {
      state.data = state.data.filter(
        (listing) => listing._id !== action.payload
      );
    },

    // 🧼 clear selected listing (useful when leaving update page)
    clearSelectedListing: (state) => {
      state.selectedListing = null;
    },
  },
});

export const {
  setListingsLoading,
  setListings,
  setListingsError,
  clearListingsError,
  removeListing,
  setSelectedListing,
  clearSelectedListing,
} = listingsSlice.actions;

export default listingsSlice.reducer;

////////////////////////////////////////////////////////////////////////
// import { createSlice } from "@reduxjs/toolkit";

// const listingsSlice = createSlice({
//   name: "listings",
//   initialState: {
//     data: [],
//     loading: false,
//     error: null,
//   },
//   reducers: {
//     setListingsLoading: (state, action) => {
//       state.loading = action.payload;
//     },
//     setListings: (state, action) => {
//       state.data = action.payload;
//       state.loading = false;
//       state.error = null;
//     },
//     setListingsError: (state, action) => {
//       state.error = action.payload;
//       state.loading = false;
//     },
//     clearListingsError: (state) => {
//       state.error = null;
//     },
//     removeListing: (state, action) => {
//       state.data = state.data.filter(
//         (listing) => listing._id !== action.payload
//       );
//     },
//   },
// });

// export const {
//   setListingsLoading,
//   setListings,
//   setListingsError,
//   clearListingsError,
//   removeListing,
// } = listingsSlice.actions;

// export default listingsSlice.reducer;
