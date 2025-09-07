import { useState, useEffect } from "react";
import { Routes, Route } from "react-router-dom";

import Navigacija from "./components/navigacija/Navigacija";
import Pocetna from "./pages/Pocetna";
import KatalogFilmova from "./pages/KatalogFilmova";
import AutentifikacionaForma from "./components/autentifikacija/AutentifikacionaForma";
import KontrolnaTabla from "./components/kontrolna_tabla/KontrolnaTabla";
import KatalogSerija from "./pages/KatalogSerija";
import Profil from "./pages/Profil";
import { ProtectedRoute } from "./components/protected_route/ProtectedRoute";
import NotFoundStranica from "./pages/NotFound";
import { authApi } from "./api_services/auth/AuthAPIService";
import type { UserLoginDto } from "./models/auth/UserLoginDto";

function App() {
  const [korisnik, setKorisnik] = useState<UserLoginDto | null>(null);

  useEffect(() => {
    const sacuvan = localStorage.getItem("korisnik");
    if (sacuvan) {
      const user: UserLoginDto = JSON.parse(sacuvan);
      // Normalizacija uloge
      if (user.uloga === "user" || user.uloga === "admin") {
        setKorisnik(user);
      }
    }
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("korisnik");
    setKorisnik(null);
  };

  return (
    <>
      <Navigacija prijavljen={!!korisnik} onLogout={handleLogout} />

      <Routes>
        {/* Početna stranica */}
        <Route path="/" element={<Pocetna />} />

        {/* Login */}
        <Route
          path="/login"
          element={
            <AutentifikacionaForma
              authApi={authApi}
              onLoginSuccess={(user?: UserLoginDto) => {
                if (user) {
                  setKorisnik(user);
                  localStorage.setItem("korisnik", JSON.stringify(user));
                }
              }}
            />
          }
        />

        {/* Registracija */}
        <Route
          path="/signup"
          element={
            <AutentifikacionaForma
              authApi={authApi}
              onLoginSuccess={(user?: UserLoginDto) => {
                if (user) {
                  setKorisnik(user);
                  localStorage.setItem("korisnik", JSON.stringify(user));
                }
              }}
            />
          }
        />

        {/* Profil */}
        <Route path="/profil" element={<Profil />} />

        {/* Katalogi dostupni svima */}
        <Route path="/katalog" element={<KatalogFilmova korisnik={korisnik} />} />
        <Route path="/serije" element={<KatalogSerija />} />

        {/* Admin ruta - samo za prijavljenog admina */}
        <Route
          path="/kontrolna-tabla"
          element={
            <ProtectedRoute requiredRole="admin">
              <KontrolnaTabla />
            </ProtectedRoute>
          }
        />

        {/* Fallback za sve nepoznate rute */}
        <Route path="*" element={<NotFoundStranica />} />
      </Routes>
    </>
  );
}

export default App;