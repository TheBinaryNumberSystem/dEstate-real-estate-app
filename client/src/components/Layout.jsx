import Footer from "./Footer";
import Navbar from "./Navbar";
import { Outlet } from "react-router-dom";

const Layout = () => {
  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-gray-200">
        <Outlet />
      </main>
      <Footer />
    </>
  );
};

export default Layout;
