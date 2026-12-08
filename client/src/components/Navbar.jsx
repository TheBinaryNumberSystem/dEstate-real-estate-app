import { useState } from "react";
import { FaSearch } from "react-icons/fa";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import Loader from "./Loader";

function Navbar() {
  const [search, setSearch] = useState("");
  const { currentUser, authLoading } = useSelector((state) => state.user);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (search.trim() !== "") {
      navigate(`/global-search?query=${encodeURIComponent(search)}`);
    }
  };

  const handleChange = (e) => {
    const value = e.target.value;
    setSearch(value);

    if (value.trim() === "") {
      // input is empty → remove query param
      navigate("/global-search", { replace: true });
    } else {
      // input has text → update query param
      navigate(`/global-search?query=${encodeURIComponent(value)}`, {
        replace: true,
      });
    }
  };

  // const handleChange = (e) => {
  //   const value = e.target.value;
  //   setSearch(value);

  //   if (value.trim() !== "") {
  //     // Redirect immediately as user types
  //     navigate(`/global-search?query=${encodeURIComponent(value)}`);
  //   }
  // };

  return (
    <nav className="w-full bg-gray-300 shadow-md shrink-0">
      <div className="flex justify-between items-center gap-2 sm:gap-4 max-w-6xl mx-auto px-3 sm:px-6 py-3">
        {/* Logo */}
        <Link to="/" className="shrink-0">
          <h1 className="font-bold text-base sm:text-xl">
            <span className="text-slate-500">d</span>
            <span className="text-slate-700">Estate</span>
          </h1>
        </Link>

        {/* Search bar */}
        <form
          onSubmit={handleSubmit}
          className="bg-slate-100 px-3 py-2 sm:p-3 rounded-lg flex items-center flex-1 max-w-[200px] sm:max-w-xs md:max-w-sm"
        >
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent focus:outline-none w-full min-w-0 text-sm sm:text-base"
            value={search}
            name="search"
            onChange={handleChange}
          />
          <button type="submit" aria-label="Search" className="shrink-0 ml-2">
            <FaSearch className="text-slate-600" />
          </button>
        </form>

        {/* Right section */}
        <div className="flex items-center shrink-0">
          {authLoading ? (
            <div className="h-9 w-9 flex items-center justify-center">
              <Loader inline size="sm" colorClass="text-slate-600" />
            </div>
          ) : currentUser ? (
            // ✅ Show profile image when logged in
            <Link to="/profile" className="flex items-center gap-2">
              <img
                className="rounded-full h-9 w-9 object-cover"
                src={currentUser.avatar}
                alt={currentUser.username}
              />
            </Link>
          ) : (
            // ✅ Show login button if not logged in
            <Link
              to="/login"
              className="px-3 py-1.5 sm:px-4 sm:py-2 text-sm sm:text-base font-bold bg-black text-white flex items-center justify-center rounded-lg whitespace-nowrap"
            >
              Log in
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;

// import { useState } from "react";
// import { FaSearch } from "react-icons/fa";
// import { useSelector } from "react-redux";
// import { Link } from "react-router-dom";

// function Navbar() {
//   const [search, setSearch] = useState("");
//   const currentUser = useSelector((state) => state.user.currentUser);

//   console.log(currentUser);

//   const handleSubmit = (e) => {
//     e.preventDefault();
//     console.log("Searching for:", search);
//   };

//   return (
//     <nav className="w-full bg-gray-300 shadow-md">
//       <div className="flex justify-between items-center max-w-6xl mx-auto p-3">
//         <Link to="/">
//           <h1 className="font-bold text-sm sm:text-xl">
//             <span className="text-slate-500">d</span>
//             <span className="text-slate-700">Estate</span>
//           </h1>
//         </Link>

//         <form
//           onSubmit={handleSubmit}
//           className="bg-slate-100 p-3 rounded-lg flex items-center"
//         >
//           <input
//             type="text"
//             placeholder="Search..."
//             className="bg-transparent focus:outline-none w-24 sm:w-64"
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//           />
//           <button type="submit">
//             <FaSearch className="text-slate-600" />
//           </button>
//         </form>

//         <Link to="/profile" className="flex items-center gap-2">
//           <img
//             className="rounded-full h-9 w-9 object-cover"
//             src="https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQu2whjzwoBz71waeE07wh1L_sfjpdm6IIf7g&s"
//             alt="profile"
//           />
//         </Link>
//         <Link
//           to="/login"
//           className="w-16 h-8 font-bold bg-black text-white flex items-center justify-center rounded-lg"
//         >
//           Log in
//         </Link>
//       </div>
//     </nav>
//   );
// }

// export default Navbar;
