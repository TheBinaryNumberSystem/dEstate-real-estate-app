import Footer from "./Footer";
import Navbar from "./Navbar";
import { Outlet, useLocation } from "react-router-dom";

const Layout = () => {
  const { pathname } = useLocation();
  const isSearchRoute = pathname === "/search";

  return (
    <div
      className={`min-h-screen flex flex-col bg-gray-200 overflow-x-hidden ${
        isSearchRoute ? "md:h-screen md:overflow-hidden" : ""
      }`}
    >
      <Navbar />
      <main className="flex-1 flex flex-col min-h-0">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Layout;
