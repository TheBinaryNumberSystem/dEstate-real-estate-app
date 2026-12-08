import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { setAuthLoading, setUser, clearUser } from "./slices/userSlice";
import API from "./services/api";
import Layout from "./components/Layout";
import { Routes, Route } from "react-router-dom";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import SendOtp from "./pages/SendOtp";
import VerifyOtp from "./pages/VerifyOtp";
import Profile from "./pages/Profile";
import EachListing from "./pages/EachListing";
import Search from "./pages/Search";
import CreateListing from "./pages/CreateListing";
import SearchPage from "./pages/SearchPage";
import BlurListingCard from "./components/BlurListingCard";
import {
  setListingsLoading,
  setListings,
  setListingsError,
} from "./slices/listingsSlice";
import UpdateListing from "./pages/UpdateListing";
import ResetPassword from "./pages/ResetPassword";
import MyListings from "./pages/MyListings";

function App() {
  const dispatch = useDispatch();

  // Fetch current user
  useEffect(() => {
    const fetchCurrentUser = async () => {
      dispatch(setAuthLoading(true));
      try {
        const res = await API.get("/user/me", { withCredentials: true });
        if (res.data.success) {
          dispatch(setUser(res.data.user));
        } else {
          dispatch(clearUser());
        }
      } catch (error) {
        console.error("Failed to fetch current user:", error);
        dispatch(clearUser());
      }
    };

    fetchCurrentUser();
  }, [dispatch]);

  // Fetch all listings
  useEffect(() => {
    const fetchListings = async () => {
      dispatch(setListingsLoading(true));
      try {
        const res = await API.get("/listing/get-all-listings");
        if (res.data.success) {
          dispatch(setListings(res.data.data));
        } else {
          dispatch(setListingsError("Failed to fetch listings."));
        }
      } catch (error) {
        console.error("Failed to fetch listings:", error);
        dispatch(
          setListingsError("Unable to load listings. Please try again later.")
        );
      }
    };

    fetchListings();
  }, [dispatch]);

  return (
    <div className="min-h-screen bg-gray-200">
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/send-otp" element={<SendOtp />} />
          <Route path="/verify-otp" element={<VerifyOtp />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="listing/:id" element={<EachListing />} />
          <Route path="/search" element={<Search />} />
          <Route path="/create-listing" element={<CreateListing />} />
          <Route path="/my-listings" element={<MyListings />} />
          <Route path="/global-search" element={<SearchPage />} />
          <Route path="/blurcard" element={<BlurListingCard />} />
          <Route path="/update-listing/:id" element={<UpdateListing />} />
        </Route>
      </Routes>
    </div>
  );
}

export default App;
