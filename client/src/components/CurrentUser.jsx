// src/components/CurrentUser.jsx
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import API from "../services/api";
import { setUser } from "../slices/userSlice";

function CurrentUser() {
  const dispatch = useDispatch();
  const currentUser = useSelector((state) => state.user.currentUser);

  useEffect(() => {
    const fetchCurrentUser = async () => {
      try {
        const res = await API.get("/user/me");
        if (res.data.success) {
          dispatch(setUser(res.data.user));
        }
      } catch (error) {
        console.error("Failed to fetch current user:", error);
      }
    };

    fetchCurrentUser();
  }, [dispatch]);

  return (
    <div>
      Current User Id: {currentUser ? currentUser._id : "Not logged in"}
    </div>
  );
}

export default CurrentUser;
