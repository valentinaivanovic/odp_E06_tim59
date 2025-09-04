import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

import AutentifikacionaForma from "./components/autentifikacija/AutentifikacionaForma";
import { authApi } from "./api_services/auth/AuthAPIService";
import Navigacija from "./components/navigacija/Navigacija";
import KontrolnaTabla from "./components/kontrolna_tabla/KontrolnaTabla";
import Pocetna from "./pages/Pocetna";

export default function App() {
  const navigate = useNavigate();
  const [prijavljen, setPrijavljen] = useState(false);
  const [currentUser, setCurrentUser] = useState<any>(null);

  useEffect(() => {
    const korisnikStr = localStorage.getItem("korisnik");
    if (korisnikStr) {
      setCurrentUser(JSON.parse(korisnikStr));
      setPrijavljen(true);
    }
  }, []);

  const handleLoginSuccess = (userData: any) => {
    console.log("Prijavljen korisnik:", userData);
    if (userData?.token) {
      localStorage.setItem("token", userData.token);
      localStorage.setItem("korisnik", JSON.stringify(userData));
    }
    setCurrentUser(userData);
    setPrijavljen(true);
    navigate("/");
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("korisnik");
    setPrijavljen(false);
    setCurrentUser(null);
    navigate("/login");
  };

  return (
    <>
      {/* Navigacija uvek na vrhu */}
      <Navigacija prijavljen={prijavljen} onLogout={handleLogout} />

      <Routes>
        {/* Autentifikacija */}
        <Route
          path="/login"
          element={<AutentifikacionaForma authApi={authApi} onLoginSuccess={handleLoginSuccess} />}
        />
        <Route
          path="/signup"
          element={<AutentifikacionaForma authApi={authApi} onLoginSuccess={handleLoginSuccess} />}
        />
        <Route 
          path="/" 
          element={<Pocetna />} 
        />

        {/* Zaštićena ruta za admin kontrolnu tablu */}
        <Route
          path="/kontrolna_tabla"
          element={
            prijavljen && currentUser?.uloga === "admin" ? (
              <KontrolnaTabla />
            ) : (
              <Navigate to="/login" />
            )
          }
        />

        {/* Početna stranica */}
        <Route path="/" element={<Navigate to={prijavljen ? "/" : "/login"} />} />
      </Routes>
    </>
  );
}