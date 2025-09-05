import { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Navigacija from "./components/navigacija/Navigacija";
import Pocetna from "./pages/Pocetna";
import KatalogFilmova from "./pages/KatalogFilmova";
import AutentifikacionaForma from "./components/autentifikacija/AutentifikacionaForma";
import KontrolnaTabla from "./components/kontrolna_tabla/KontrolnaTabla";
import { authApi } from "./api_services/auth/AuthAPIService";
import type { UserLoginDto } from "./models/auth/UserLoginDto";
import KatalogSerija from "./pages/KatalogSerija";

function App() {
  // Startujemo uvek kao neprijavljen korisnik
  const [korisnik, setKorisnik] = useState<UserLoginDto | null>(null);

  // Kada se app pokrene, proveravamo da li već postoji korisnik u localStorage
  useEffect(() => {
    const sacuvan = localStorage.getItem("korisnik");
    if (sacuvan) {
      setKorisnik(JSON.parse(sacuvan));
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
        {/* Početna stranica - dostupna svima */}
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

        {/* Katalog i serije dostupni svima */}
        <Route path="/katalog" element={<KatalogFilmova />} />

        <Route path="/serije" element={<KatalogSerija />} />


        {/* Admin stranice dostupne samo prijavljenim adminima */}
        {korisnik?.uloga === "admin" && (
          <Route path="/admin" element={<KontrolnaTabla />} />
        )}

        {/* Redirect za neprijavljene korisnike koji pokušaju da odu na admin */}
        {!korisnik && (
          <Route path="/admin" element={<Navigate to="/login" replace />} />
        )}
      </Routes>
    </>
  );
}

export default App;