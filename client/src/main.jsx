import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import App from "./App.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import "./index.css";
import Profile from "./pages/Profile.jsx";
import Register from "./pages/Register.jsx";
import SendOtp from "./pages/SendOtp.jsx";
import VerifyOtp from "./pages/VerifyOtp.jsx";
import ResetPassword from "./pages/ResetPassword.jsx";
import CreateListing from "./pages/CreateListing.jsx";
import MyListings from "./pages/MyListings.jsx";
import EachListing from "./pages/EachListing.jsx";
import store from "./store/store.js";
import { Provider } from "react-redux";
import SearchPage from "./pages/SearchPage.jsx";
import BlurListingCard from "./components/BlurListingCard.jsx";
import UpdateListing from "./pages/UpdateListing.jsx";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <Routes>
          <Route path="/*" element={<App />}>
            <Route index element={<Home />} />
            <Route path="login" element={<Login />} />
            <Route path="profile" element={<Profile />} />
            <Route path="register" element={<Register />} />
            <Route path="send-otp" element={<SendOtp />} />
            <Route path="verify-otp" element={<VerifyOtp />} />
            <Route path="reset-password" element={<ResetPassword />} />
            <Route path="create-listing" element={<CreateListing />} />
            <Route path="my-listings" element={<MyListings />} />
            <Route path="listing/:id" element={<EachListing />} />
            <Route path="global-search" element={<SearchPage />} />
            <Route path="blurcard" element={<BlurListingCard />} />
            <Route path="update-listing/:id" element={<UpdateListing />} />
          </Route>
        </Routes>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
