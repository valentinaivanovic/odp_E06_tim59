import { useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/auth/UseAuthHook";

export default function NotFoundStranica() {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleGoHome = () => {
    logout();
    navigate("/");
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center bg-cover bg-center"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
      }}
    >
      <div className="absolute inset-0 bg-black/40"></div>
      <div className="relative z-10 w-full max-w-xl rounded-2xl border border-[#6B2737] bg-black/30 backdrop-blur-lg p-8 shadow-2xl text-center text-white">
        <div className="mb-2 text-6xl font-extrabold tracking-tight text-red-600">404</div>
        <h2 className="text-2xl font-bold mb-2">Stranica nije pronađena</h2>
        <p className="text-gray-300 mb-8">
          Stranica koju tražite ne postoji ili je premeštena.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={handleGoHome}
            className="px-5 py-2 rounded-xl bg-[#6B2737] hover:bg-[#800020] text-white font-semibold transition"
          >
            Nazad na početnu
          </button>

          <button
            onClick={handleBack}
            className="px-5 py-2 rounded-xl border border-[#6B2737] bg-transparent hover:bg-[#6B2737] hover:text-white text-white font-semibold transition"
          >
            Vrati se nazad
          </button>
        </div>
      </div>
    </main>
  );
}