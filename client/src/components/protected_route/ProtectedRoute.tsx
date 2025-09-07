import React from "react";
import { useNavigate } from "react-router-dom";
import { ObrišiVrednostPoKljuču } from "../../helpers/local_storage";
import { useAuth } from "../../hooks/auth/UseAuthHook";

type ProtectedRouteProps = {
  children: React.ReactNode;
  requiredRole?: string;
};

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  requiredRole,
}) => {
  const { isAuthenticated, user, isLoading, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    ObrišiVrednostPoKljuču("authToken");
    logout();
    navigate("/login");
  };

  if (isLoading) {
    return (
      <div className="min-h-screen grid place-items-center text-white">
        <p>Učitavanje...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    navigate("/login");
    return null;
  }

  if (requiredRole && user?.uloga !== requiredRole) {
    return (
      <main className="min-h-screen bg-cover bg-center flex items-center justify-center" 
            style={{ backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop')" }}>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative z-10 w-full max-w-xl px-6 py-8 rounded-2xl border border-[#6B2737] bg-black/30 backdrop-blur-lg text-center shadow-2xl text-white">
          <h2 className="text-3xl font-bold mb-4">Nemate dozvolu</h2>
          <p className="mb-6">Potrebna je uloga <span className="font-semibold">{requiredRole}</span> da biste pristupili ovoj stranici.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={handleLogout}
              className="px-5 py-2 rounded-xl bg-[#6B2737] hover:bg-[#5A1F30] text-white font-semibold transition"
            >
              Odjavi se
            </button>
            <button
              onClick={() => navigate(-1)}
              className="px-5 py-2 rounded-xl border border-[#6B2737] hover:bg-[#6B2737] text-white font-semibold transition"
            >
              Vrati se nazad
            </button>
          </div>
        </div>
      </main>
    );
  }

  return <>{children}</>;
};