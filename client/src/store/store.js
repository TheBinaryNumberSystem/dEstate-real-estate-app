import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../slices/userSlice";
import listingsReducer from "../slices/listingsSlice";

const store = configureStore({
  reducer: {
    user: userReducer,
    listings: listingsReducer,
  },
});

export default store;
