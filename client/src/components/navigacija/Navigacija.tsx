import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Logout from "./Logout";
import type { UserLoginDto } from "../../models/auth/UserLoginDto";

interface NavigacijaProps {
  prijavljen: boolean;
  onLogout: () => void;
}

export default function Navigacija({ prijavljen, onLogout }: NavigacijaProps) {
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  // Učitaj trenutnog korisnika iz localStorage
  const getCurrentUser = (): UserLoginDto | null => {
    try {
      const korisnikStr = localStorage.getItem("korisnik");
      return korisnikStr ? JSON.parse(korisnikStr) : null;
    } catch {
      return null;
    }
  };

  const currentUser = getCurrentUser();

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as Element;
      if (dropdownOpen && !target.closest(".profile-dropdown")) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownOpen]);

  const navLinks = [
    { to: "/", label: "Početna" },
    { to: "/katalog", label: "Filmovi" },
    { to: "/serije", label: "Serije" },
  ];

  return (
    <div>
      <nav className="sticky top-0 z-50 backdrop-blur-md bg-black shadow-md border-b border-[#800020]">
        <div className="w-full mx-auto px-4 sm:px-6 lg:px-8 py-3 flex justify-between items-center">
          {/* Levi deo */}
          <div className="flex items-center space-x-6">
            <span className="text-3xl font-extrabold text-white tracking-tight select-none">
              FilmoviSerije
            </span>
            <div className="hidden md:flex space-x-3">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-xl font-medium transition-all duration-200 ${
                    location.pathname === link.to
                      ? "bg-[#800020] text-white shadow"
                      : "text-white hover:bg-[#800020]/80 hover:text-white"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Desni deo */}
          <div className="flex items-center space-x-3">
            {prijavljen ? (
              <div className="relative profile-dropdown">
                {/* Dugme za profil */}
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center justify-center w-10 h-10 bg-[#800020] hover:bg-[#a83248] text-white rounded-full shadow-md transition-all duration-200"
                >
                  <svg
                    className="w-6 h-6"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                </button>

                {/* Dropdown */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-black text-white rounded-lg shadow-lg border border-[#800020] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#800020]">
                      <p className="text-sm font-medium">Dobrodošli</p>
                      <p className="text-sm text-gray-400">
                        {currentUser?.uloga === "admin" ? "Admin" : "Korisnik"}
                      </p>
                    </div>

                    {/* Moj Profil */}
                    <Link
                      to="/profil"
                      className="block px-4 py-2 text-sm text-white hover:bg-[#800020]/60 transition-colors"
                      onClick={() => setDropdownOpen(false)}
                    >
                      👤 Profil
                    </Link>

                    {/* Kontrolna tabla - samo za admina */}
                    {currentUser?.uloga === "admin" && (
                      <Link
                        to="/dashboard"
                        className="block px-4 py-2 text-sm text-white hover:bg-[#800020]/60 transition-colors"
                        onClick={() => setDropdownOpen(false)}
                      >
                        📊 Kontrolna tabla
                      </Link>
                    )}

                    {/* Logout */}
                    <button
                      onClick={() => {
                        setShowLogout(true);
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-red-500 hover:bg-[#800020]/60 transition-colors"
                    >
                      🚪 Odjavi se
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  to="/login"
                  className="bg-[#800020] hover:bg-[#a83248] text-white font-semibold px-4 py-2 rounded-lg transition duration-200"
                >
                  Prijava
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#800020] hover:bg-[#a83248] text-white font-semibold px-4 py-2 rounded-lg transition duration-200"
                >
                  Registracija
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Modal za logout */}
      <Logout
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={onLogout}
      />
    </div>
  );
}