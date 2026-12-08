function Footer() {
  return (
    <footer className="bg-gray-800 text-white py-6 shrink-0">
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
            <a
              href="https://www.instagram.com/the_binary_number_system?lqvp=NjVvcjZuNHJkejI3"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold italic hover:underline text-blue-400"
            >
              Abhishek
            </a>{" "}
            without love 💔
          </p>
        </div>

        {/* Right: Contact Info */}
        <div className="flex flex-row flex-wrap items-center justify-center gap-x-2">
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
