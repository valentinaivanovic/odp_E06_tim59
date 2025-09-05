import { Link } from "react-router-dom";

export default function Pocetna() {
  return (
    <div className="relative min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      
      {/* Blurovana pozadina */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-sm"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      ></div>

      {/* Overlay da tekst bude čitljiv */}
      <div className="absolute inset-0 bg-black/40"></div>

      {/* Sadržaj */}
      <div className="relative z-10 container mx-auto px-4 py-16 flex flex-col items-center text-center gap-8">
        <h1 className="text-6xl md:text-7xl font-bold text-white">
          Dobrodošli u svet filmova i serija 🎬📺
        </h1>
        <p className="text-xl md:text-2xl text-gray-200 max-w-2xl">
          Istražite najbolje filmove i serije, ocenjujte i delite utiske!
        </p>

        <div className="flex flex-col sm:flex-row justify-center gap-6 mt-6">
          <Link
            to="/katalog"
            className="px-8 py-4 bg-white/20 backdrop-blur-sm border border-trulaVisnja text-white rounded-lg font-medium text-lg transition-colors duration-300 hover:bg-trulaVisnja hover:text-white"
            style={{ borderColor: "#7B2B2B" }}
          >
            🎥 Filmovi
          </Link>
          <Link
            to="/serije"
            className="px-8 py-4 bg-white/20 backdrop-blur-sm border border-trulaVisnja text-white rounded-lg font-medium text-lg transition-colors duration-300 hover:bg-trulaVisnja hover:text-white"
            style={{ borderColor: "#7B2B2B" }}
          >
            📺 Serije
          </Link>
          <Link
            to="/login"
            className="px-8 py-4 bg-white/20 backdrop-blur-sm border border-trulaVisnja text-white rounded-lg font-medium text-lg transition-colors duration-300 hover:bg-trulaVisnja hover:text-white"
            style={{ borderColor: "#7B2B2B" }}
          >
            🔑 Prijava
          </Link>
        </div>
      </div>
    </div>
  );
}

