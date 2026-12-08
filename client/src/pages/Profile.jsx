import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import Modal from "../components/Modal";
import { clearUser } from "../slices/userSlice";
import { useDispatch } from "react-redux";
import MyListings from "../components/MyListings";
import Loader from "../components/Loader";

function Profile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    phone: "",
    avatar: null, // file object
  });
  const [preview, setPreview] = useState(null); // preview for avatar
  const [message, setMessage] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [originalData, setOriginalData] = useState({}); //last change
  const [myListings, setMyListings] = useState([]);
  const [listingsLoading, setListingsLoading] = useState(true);
  const dispatch = useDispatch();

  useEffect(() => {
    const controller = new AbortController();
    const signal = controller.signal;

    const fetchUser = async () => {
      try {
        setLoading(true);
        setListingsLoading(true);

        const res = await API.get("/user/me", {
          withCredentials: true,
          signal,
        });

        console.log("USER DATA:", res.data.user);

        if (res.data.success && res.data.user) {
          const user = res.data.user;

          setUser(user);

          const userData = {
            name: user.name,
            userType: user.userType,
            username: user.username,
            email: user.email,
            phone: user.phone,
            avatar: null, // keep null for new uploads
          };

          // 🔥 Save both formData and originalData
          setFormData(userData);
          setOriginalData({
            ...userData,
            avatarUrl: user.avatar || null, // store actual server image
          });
          setPreview(user.avatar || null);
        }

        if (!signal.aborted) {
          setLoading(false);
        }

        // API-2: Fetch user's listings
        const myListingsRes = await API.get("/listing/get-my-listings", {
          withCredentials: true,
          signal,
        });
        console.log(myListingsRes.data?.listings);
        if (myListingsRes.data.success) {
          setMyListings(myListingsRes.data.listings || []);
        }
      } catch (err) {
        if (err.name === "CanceledError" || signal.aborted) return;
        if (err.response?.status === 401) {
          dispatch(clearUser());
          navigate("/login");
        }
      } finally {
        if (!signal.aborted) {
          setLoading(false);
          setListingsLoading(false);
        }
      }
    };

    fetchUser();

    return () => {
      controller.abort();
    };
  }, [navigate, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Select avatar but don’t upload immediately
  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setFormData({ ...formData, avatar: file });
      setPreview(URL.createObjectURL(file)); // local preview
    }
  };

  // Update user details + avatar
  const updateUserDetails = async () => {
    try {
      setUpdating(true);

      const data = new FormData();
      data.append("name", formData.name);
      data.append("userType", formData.userType);
      data.append("username", formData.username);
      data.append("email", formData.email);
      data.append("phone", formData.phone);
      if (formData.avatar) {
        data.append("avatar", formData.avatar);
      }

      await API.put("/user/update", data, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      showMessage("Profile updated successfully!", "success");
    } catch (err) {
      const rawMsg = err.response?.data?.message || "Something went wrong!";
      const cleanMsg = rawMsg.includes(":")
        ? rawMsg.split(":").slice(-1)[0].trim()
        : rawMsg;
      showMessage(cleanMsg, "error");
      //last change
      setFormData({
        ...originalData,
        avatar: null, // reset local file
      });

      setPreview(originalData.avatarUrl || null);
    } finally {
      setUpdating(false);
    }
  };

  const showMessage = (text, type) => {
    setMessage({ text, type });
    setTimeout(() => setMessage(null), 3000);
  };

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await API.post("/user/logout", {}, { withCredentials: true });
      dispatch(clearUser());
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      navigate("/login");
    } finally {
      setLoggingOut(false);
    }
  };

  const handleDeleteAccount = async () => {
    try {
      setDeleting(true);
      await API.delete("/user/delete", { withCredentials: true });
      dispatch(clearUser());
      navigate("/login");
    } catch (error) {
      console.error("Account deletion failed:", error);
      showMessage("Account deletion failed", "error");
    } finally {
      setDeleting(false);
      setShowEditModal(false);
    }
  };

  if (loading) {
    return <Loader fullPage label="Loading profile..." />;
  }

  if (!user) return null;

  return (
    <div className="px-4 py-6 sm:py-10">
      <div className="max-w-md mx-auto p-5 sm:p-6 bg-white rounded-lg shadow-lg">
        <div className="flex flex-col items-center">
          {/* Avatar Upload */}
          <label htmlFor="avatarUpload" className="cursor-pointer relative">
            <img
              src={
                preview ||
                "https://cdn.pixabay.com/photo/2015/10/05/22/37/blank-profile-picture-973460_1280.png"
              }
              alt="User Avatar"
              className="w-28 h-28 rounded-full mb-4 border-4 border-blue-500 object-cover"
            />
            <input
              id="avatarUpload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </label>

          {/* Name → opens modal */}
          <h2
            className="text-xl font-bold hover:cursor-pointer"
            onClick={
              () => setShowEditModal({ type: "profile" }) // 👈 open profile modal
            }
          >
            {formData.name || user.username}
          </h2>

          {/* UserType → opens modal */}
          <p
            className="text-gray-600 mb-4 first-letter:capitalize hover:cursor-pointer"
            onClick={
              () => setShowEditModal({ type: "profile" }) // 👈 same modal for name + userType
            }
          >
            <span>I'm </span>
            {formData.userType || user.userType}
          </p>

          {showEditModal?.type === "profile" && (
            <Modal
              show={!!showEditModal}
              onClose={() => setShowEditModal(false)}
              title="Edit Profile Info"
              onSave={() => {
                updateUserDetails();
                setShowEditModal(false); // close modal after saving
              }}
            >
              <div>
                <label className="block text-sm font-semibold mb-1">Name</label>
                <input
                  name="name"
                  type="text"
                  value={formData.name || ""}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded mb-3"
                />

                <label className="block text-sm font-semibold mb-1">
                  User Type
                </label>
                <select
                  name="userType"
                  value={formData.userType || ""}
                  onChange={handleChange}
                  className="w-full p-2 border border-gray-300 rounded"
                >
                  <option value="" disabled hidden>
                    Select a user type
                  </option>
                  <option value="renter">Renter</option>
                  <option value="buyer">Buyer</option>
                  <option value="seller">Seller (Owner)</option>
                  <option value="broker">Broker</option>
                </select>
              </div>
            </Modal>
          )}

          {showEditModal?.type === "delete" && (
            <Modal
              show={!!showEditModal}
              onClose={() => setShowEditModal(false)}
              title="Confirm Account Deletion"
              onSave={handleDeleteAccount}
              cancelText="No"
              saveText="Yes"
              loading={deleting}
              loadingText="Deleting..."
            >
              <p className="text-center text-gray-700">
                Are you sure you want to delete your account?
              </p>
            </Modal>
          )}

          {/* Username & Email inline inputs */}
          <div className="w-full">
            <label className="block text-sm font-semibold mb-1">Username</label>
            <input
              name="username"
              type="text"
              value={formData.username}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded mb-3"
            />

            <label className="block text-sm font-semibold mb-1">Email</label>
            <input
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded"
            />

            <label className="block text-sm font-semibold mt-3 mb-1">
              Phone
            </label>
            <input
              name="phone"
              type="phone"
              value={formData.phone}
              onChange={handleChange}
              className="w-full p-2 border border-gray-300 rounded"
            />
          </div>

          {/* Message */}
          {message && (
            <div
              className={`mt-4 w-full text-center px-4 py-2 rounded ${
                message.type === "success"
                  ? "bg-green-100 text-green-700 border border-green-400"
                  : "bg-red-100 text-red-700 border border-red-400"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Buttons */}
          <div className="flex flex-col items-center w-full">
            <div className="flex justify-center items-center gap-4 w-full mb-4 mt-6">
              <button
                onClick={updateUserDetails}
                disabled={updating || loggingOut || deleting}
                className={`flex-1 px-4 py-2 rounded shadow text-white ${
                  updating || loggingOut || deleting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-blue-500 hover:bg-blue-600"
                }`}
              >
                {updating ? (
                  <Loader inline size="sm" label="Updating..." />
                ) : (
                  "Update"
                )}
              </button>
              <button
                onClick={handleLogout}
                disabled={updating || loggingOut || deleting}
                className={`flex-1 px-4 py-2 rounded shadow text-white ${
                  updating || loggingOut || deleting
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-red-500 hover:bg-red-600"
                }`}
              >
                {loggingOut ? (
                  <Loader inline size="sm" label="Logging out..." />
                ) : (
                  "Logout"
                )}
              </button>
            </div>

            <Link
              className="px-6 py-2 rounded shadow text-white w-full mb-4 bg-green-500 hover:bg-green-600 text-center font-medium tracking-wider"
              to="/create-listing"
            >
              Create Listing
            </Link>

            {/* Delete → opens modal instead of direct delete */}
            <button
              onClick={() => setShowEditModal({ type: "delete" })} // 👈 delete modal
              disabled={updating || loggingOut || deleting}
              className={`px-6 py-2 rounded shadow text-white w-full ${
                updating || loggingOut || deleting
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-red-500 hover:bg-red-600"
              }`}
            >
              {deleting ? (
                <Loader inline size="sm" label="Deleting..." />
              ) : (
                "Delete My Account"
              )}
            </button>
          </div>
        </div>
      </div>
      <h3 className="text-center text-green-400 font-bold text-xl p-6">
        My Listings
      </h3>
      <MyListings listings={myListings} loading={listingsLoading} />
    </div>
  );
}

export default Profile;
