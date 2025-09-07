import React, { useState, useEffect } from "react";
import type { AuthFormProps } from "../../types/props/auth_form_props/AuthFormProps";
import { validacijaPodatakaAuth } from "../../api_services/validators/auth/AuthValidator";
import { useLocation, useNavigate } from "react-router-dom";
import { SačuvajVrednostPoKljuču } from "../../helpers/local_storage";

const AutentifikacionaForma: React.FC<AuthFormProps> = ({ authApi, onLoginSuccess }) => {
  const [korisnickoIme, setKorisnickoIme] = useState("");
  const [lozinka, setLozinka] = useState("");
  const [email, setEmail] = useState("");
  const [uloga, setUloga] = useState<"korisnik" | "admin">("korisnik");
  const [greska, setGreska] = useState<string | undefined>(undefined);
  const [uspesno, setUspesno] = useState<string | undefined>(undefined);
  const [loading, setLoading] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"login" | "register">(() =>
    location.pathname === "/signup" ? "register" : "login"
  );

  useEffect(() => {
    if (location.pathname === "/signup" && mode !== "register") setMode("register");
    if (location.pathname === "/login" && mode !== "login") setMode("login");
  }, [location.pathname, mode]);

  // Funkcija za mapiranje uloge sa forme na backend/DTO tip
  const mapUloga = (uloga: "korisnik" | "admin"): "user" | "admin" => {
    return uloga === "korisnik" ? "user" : "admin";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setGreska(undefined);
    setUspesno(undefined);
    setLoading(true);

    const validacija =
      mode === "login"
        ? validacijaPodatakaAuth(korisnickoIme, lozinka)
        : validacijaPodatakaAuth(korisnickoIme, lozinka, email);

    if (!validacija.uspesno) {
      setGreska(validacija.poruka);
      setLoading(false);
      return;
    }

    try {
      if (mode === "login") {
        const res = await authApi.prijava(korisnickoIme, lozinka);
        if (res.success && res.data) {
          setUspesno("Uspešna prijava!");
          const korisnikData = {
            id: res.data.id,
            korisnickoIme: res.data.korisnickoIme,
            email: res.data.email,
            uloga: res.data.uloga, // već je "admin" ili "user" od backend-a
          };
          SačuvajVrednostPoKljuču("korisnik", JSON.stringify(korisnikData));
          onLoginSuccess(korisnikData);
        } else {
          setGreska(res.message);
        }
      } else {
        const res = await authApi.registracija(korisnickoIme, lozinka, email);
        if (res.success && res.data) {
          setUspesno("Uspešna registracija!");
          // automatski login
          const loginRes = await authApi.prijava(korisnickoIme, lozinka);
          if (loginRes.success && loginRes.data) {
            const korisnikData = {
              id: loginRes.data.id,
              korisnickoIme: loginRes.data.korisnickoIme,
              email: loginRes.data.email,
              uloga: mapUloga(uloga), // mapiramo sa forme: "korisnik" -> "user"
            };
            SačuvajVrednostPoKljuču("korisnik", JSON.stringify(korisnikData));
            onLoginSuccess(korisnikData);
          } else {
            navigate("/login");
          }
        } else {
          setGreska(res.message);
        }
      }
    } catch (err) {
      setGreska("Došlo je do greške. Pokušajte ponovo.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="relative min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative z-10 w-full max-w-md p-8 rounded-2xl bg-black/30 backdrop-blur-lg border border-white/20 shadow-2xl">
        <h2 className="text-3xl font-bold mb-6 text-center text-white drop-shadow">
          {mode === "login" ? "Prijava" : "Registracija"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block mb-1 text-gray-200 font-semibold">Korisničko ime</label>
            <input
              type="text"
              className="w-full border border-gray-600 rounded-lg px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
              value={korisnickoIme}
              onChange={(e) => setKorisnickoIme(e.target.value)}
              autoComplete="username"
              required
            />
          </div>

          <div>
            <label className="block mb-1 text-gray-200 font-semibold">Lozinka</label>
            <input
              type="password"
              className="w-full border border-gray-600 rounded-lg px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
              value={lozinka}
              onChange={(e) => setLozinka(e.target.value)}
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              required
            />
          </div>

          {mode === "register" && (
            <>
              <div>
                <label className="block mb-1 text-gray-200 font-semibold">Email</label>
                <input
                  type="email"
                  className="w-full border border-gray-600 rounded-lg px-3 py-2 bg-white/10 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div>
                <label className="block mb-1 text-gray-200 font-semibold">Uloga</label>
                <select
                  className="w-full border border-gray-600 rounded-lg px-3 py-2 bg-white/10 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
                  value={uloga}
                  onChange={(e) => setUloga(e.target.value as "korisnik" | "admin")}
                >
                  <option value="korisnik">Korisnik</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </>
          )}

          {greska && <div className="text-red-400 text-sm">{greska}</div>}
          {uspesno && <div className="text-green-400 text-sm">{uspesno}</div>}

          <button
            type="submit"
            className="w-full !bg-[#6B2737] !text-white py-2 rounded-lg font-semibold transition hover:!bg-[#5A1F30]"
            disabled={loading}
          >
            {loading ? "Obrada..." : mode === "login" ? "Prijavi se" : "Registruj se"}
          </button>
        </form>

        <div className="mt-6 text-center text-gray-300">
          {mode === "login" ? (
            <>
              Nemate nalog?{" "}
              <button
                className="!bg-[#6B2737] !text-white px-2 py-1 rounded-lg font-semibold transition hover:!bg-[#5A1F30]"
                onClick={() => {
                  setMode("register");
                  setGreska(undefined);
                  setUspesno(undefined);
                  navigate("/signup");
                }}
              >
                Registrujte se
              </button>
            </>
          ) : (
            <>
              Već imate nalog?{" "}
              <button
                className="!bg-[#6B2737] !text-white px-2 py-1 rounded-lg font-semibold transition hover:!bg-[#5A1F30]"
                onClick={() => {
                  setMode("login");
                  setGreska(undefined);
                  setUspesno(undefined);
                  navigate("/login");
                }}
              >
                Prijavite se
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AutentifikacionaForma;