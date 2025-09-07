import { useState } from "react";
import type { UserLoginDto } from "../models/auth/UserLoginDto";
import Logout from "../components/navigacija/Logout";

export default function Profil() {
  const [showLogout, setShowLogout] = useState(false);

  // Učitaj korisnika iz localStorage
  const [currentUser] = useState<UserLoginDto | null>(() => {
    const korisnikStr = localStorage.getItem("korisnik");
    return korisnikStr ? JSON.parse(korisnikStr) : null;
  });

  const handleLogoutClick = () => setShowLogout(true);
  const handleLogoutConfirm = () => {
    setShowLogout(false);
    localStorage.removeItem("korisnik");
    window.location.href = "/login";
  };
  const handleLogoutCancel = () => setShowLogout(false);

  if (!currentUser) {
    return (
      <div className="p-4 text-center text-white">
        <h2 className="text-2xl font-bold mb-2">Грешка</h2>
        <p>Korisnik nije pronađen.</p>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Pozadina */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-sm"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      ></div>
      <div className="absolute inset-0 bg-black/50"></div>

      <div className="relative z-10 p-6 max-w-4xl mx-auto">
        <div className="bg-white/10 backdrop-blur-xl rounded-2xl p-6 shadow-lg text-white">
          <h1 className="text-3xl font-bold mb-6 text-center">Profil</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div className="bg-white/10 border border-trulaVisnja rounded-xl p-4">
              <h2 className="font-semibold mb-2">Korisničko ime</h2>
              <p className="text-lg">{currentUser.korisnickoIme}</p>
            </div>

            <div className="bg-white/10 border border-trulaVisnja rounded-xl p-4">
              <h2 className="font-semibold mb-2">Uloga</h2>
              <span
                className={`inline-block px-3 py-1 rounded-full font-medium ${
                  currentUser.uloga === "admin"
                    ? "bg-purple-700 text-white"
                    : "bg-green-700 text-white"
                }`}
              >
                {currentUser.uloga === "admin" ? "👑 Administrator" : "👤 Korisnik"}
              </span>
            </div>

            <div className="bg-white/10 border border-trulaVisnja rounded-xl p-4">
              <h2 className="font-semibold mb-2">ID korisnika</h2>
              <p className="text-lg">#{currentUser.id}</p>
            </div>

            <div className="bg-white/10 border border-trulaVisnja rounded-xl p-4">
              <h2 className="font-semibold mb-2">Status</h2>
              <p className="text-lg text-green-400">✅ Aktivan</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 justify-center">
            <button
              onClick={handleLogoutClick}
              className="flex items-center px-4 py-2 bg-red-600 hover:bg-red-700 rounded-xl font-medium transition"
            >
              🔓 Odjavi se
            </button>
          </div>
        </div>
      </div>

      {/* Logout modal */}
      <Logout
        isOpen={showLogout}
        onClose={handleLogoutCancel}
        onConfirm={handleLogoutConfirm}
      />
    </div>
  );
}