function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-6 mt-10">
      <div className="container mx-auto px-6 flex flex-col md:flex-row justify-between items-center text-center md:text-left space-y-4 md:space-y-0">
        {/* Left: Copyright */}
        <div>
          <p>
            &copy; {new Date().getFullYear()} dEstate. All rights aren't
            reserved.
          </p>
        </div>

        {/* Middle: Developer Credit */}
        <div>
          <p>
            Developed by{" "}
            <b>
              <i>Abhishek </i>
            </b>
            without love 💔
          </p>
        </div>

        {/* Right: Contact Info */}
        <div className="flex flex-col md:flex-row md:items-center md:space-x-2">
          <p>Contact me:</p>
          <a
            href="mailto:destate2025@zoho.com"
            className="hover:underline text-blue-400"
          >
            destate2025@zoho.com
          </a>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
