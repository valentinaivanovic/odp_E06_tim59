import { Link, useLocation } from "react-router-dom";
import { useState, useEffect } from "react";
import Logout from "./Logout";

interface NavigacijaProps {
  prijavljen: boolean;
  onLogout: () => void;
}

export default function Navigacija({ prijavljen, onLogout }: NavigacijaProps) {
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showLogout, setShowLogout] = useState(false);

  const getCurrentUser = () => {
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
      if (dropdownOpen && !target.closest('.profile-dropdown')) {
        setDropdownOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [dropdownOpen]);

  const navLinks = [
    { to: "/", label: "Početna" },
    { to: "/katalog", label: "Katalog filmova" },
    { to: "/serije", label: "Katalog serija" },
  ];

  return (
    <div>
      <nav className="sticky top-0 z-50 bg-black border-b border-[#6B2737] shadow-md">
        <div className="w-full mx-auto px-6 py-3 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <span className="text-3xl font-extrabold text-white tracking-tight drop-shadow-sm select-none">
              🎬 FilmoviSerije
            </span>
            <div className="hidden md:flex space-x-6">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
                    location.pathname === link.to
                      ? "bg-[#6B2737] text-white shadow"
                      : "text-white hover:bg-[#5A1F30]"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {prijavljen ? (
              <div className="relative profile-dropdown">
                {/* Profile Icon */}
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-[#6B2737] to-[#A05260] text-white rounded-full shadow-md border border-[#6B2737]/50 hover:border-[#A05260] transition-all duration-200"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </button>

                {/* Dropdown Menu */}
                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-black/80 backdrop-blur-lg rounded-lg shadow-lg border border-[#6B2737] py-2 z-50">
                    <div className="px-4 py-2 border-b border-[#6B2737]">
                      <p className="text-sm font-medium text-white">Dobrodošli</p>
                      <p className="text-sm text-gray-200">
                        {currentUser && currentUser.uloga === 'admin' ? 'Admin' : 'Korisnik'}
                      </p>
                    </div>

                    <Link
                      to="/profil"
                      className="block px-4 py-2 text-sm text-white hover:bg-[#6B2737] transition-colors rounded-md"
                      onClick={() => setDropdownOpen(false)}
                    >
                      👤 Moj profil
                    </Link>

                    {currentUser && currentUser.uloga === 'admin' && (
                      <Link
                        to="/kontrolna_tabla"
                        className="block px-4 py-2 text-sm text-white hover:bg-[#6B2737] transition-colors rounded-md"
                        onClick={() => setDropdownOpen(false)}
                      >
                        📊 Kontrolna tabla
                      </Link>
                    )}

                    <button
                      onClick={() => {
                        setShowLogout(true);
                        setDropdownOpen(false);
                      }}
                      className="w-full text-left px-4 py-2 text-sm text-white hover:bg-[#6B2737] transition-colors rounded-md"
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
                  className="bg-[#6B2737] hover:bg-[#5A1F30] text-white font-semibold px-4 py-2 rounded-lg transition duration-200"
                >
                  Prijava
                </Link>
                <Link
                  to="/signup"
                  className="bg-[#6B2737] hover:bg-[#5A1F30] text-white font-semibold px-4 py-2 rounded-lg transition duration-200 shadow-sm"
                >
                  Registracija
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Logout Confirmation Modal */}
      <Logout
        isOpen={showLogout}
        onClose={() => setShowLogout(false)}
        onConfirm={onLogout}
      />
    </div>
  );
}