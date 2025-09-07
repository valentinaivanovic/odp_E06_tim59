import { useEffect, useState } from "react";
import { triviaApi } from "../api_services/trivies/TriviaAPIService";
import { movieApi } from "../api_services/movies/MovieAPIService";
import type { TriviaDto } from "../models/trivies/TriviaDto";
import axios from "axios";
import Rating from "../components/ocene/Rating";
import DodajFilm from "../components/dodaj/DodajFilm";
import Delete from "../components/obrisi/Detele";
import type { UserLoginDto } from "../models/auth/UserLoginDto";

const API_URL = import.meta.env.VITE_API_URL;

interface Movie {
  id: number;
  naziv: string;
  opis: string;
  prosecnaOcena: number | null;
  zanr?: string;
  coverUrl?: string;
}

type SortKey = "naziv" | "prosecnaOcena";
type SortOrder = "asc" | "desc";

interface KatalogFilmovaProps {
  korisnik: UserLoginDto | null;
}

export default function KatalogFilmova({ korisnik }: KatalogFilmovaProps) {
  const [filmovi, setFilmovi] = useState<Movie[]>([]);
  const [trivije, setTrivije] = useState<Record<number, TriviaDto[]>>({});
  const [greska, setGreska] = useState("");
  const [ucitava, setUcitava] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("naziv");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [pretraga, setPretraga] = useState("");
  const [showDodaj, setDodaj] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [movieToDelete, setMovieToDelete] = useState<Movie | null>(null);

  async function fetchFilmovi() {
    try {
      const res = await axios.get(`${API_URL}movies`);
      setFilmovi(res.data);
    } catch (err) {
      console.error("Greška pri učitavanju filmova:", err);
      setGreska("Greška pri učitavanju filmova");
    } finally {
      setUcitava(false);
    }
  }

  useEffect(() => {
    fetchFilmovi();
  }, []);

  useEffect(() => {
    if (filmovi.length > 0) {
      filmovi.forEach(async (film) => {
        if (!trivije[film.id]) {
          try {
            const data = await triviaApi.getByContent(film.id, "movie");
            setTrivije((prev) => ({ ...prev, [film.id]: data }));
          } catch (error) {
            console.warn(`Greška pri triviji za film ${film.id}:`, error);
          }
        }
      });
    }
  }, [filmovi]);

  const handleDeleteMovie = async (movie: Movie) => {
    try {
      const result = await movieApi.deleteMovie(movie.id);
      if (result.success) {
        setFilmovi((prev) => prev.filter((f) => f.id !== movie.id));
        setTrivije((prev) => {
          const { [movie.id]: _, ...rest } = prev;
          return rest;
        });
        alert(result.message);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Greška pri brisanju filma:", error);
      alert("Greška pri uklanjanju filma.");
    }
  };

  const openDeleteModal = (movie: Movie) => {
    setMovieToDelete(movie);
    setShowDelete(true);
  };

  function sortiraniFilmovi() {
    let filtrirani = filmovi.filter((f) =>
      f.naziv.toLowerCase().includes(pretraga.toLowerCase())
    );
    filtrirani = filtrirani.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "naziv") {
        cmp = a.naziv.localeCompare(b.naziv);
      } else {
        cmp = (a.prosecnaOcena ?? 0) - (b.prosecnaOcena ?? 0);
      }
      return sortOrder === "asc" ? cmp : -cmp;
    });
    return filtrirani;
  }

  if (ucitava)
    return <div className="p-4 text-center text-white">Učitavanje...</div>;
  if (greska)
    return <div className="p-4 text-center text-red-400">{greska}</div>;

  return (
    <div className="relative min-h-screen flex flex-col">
      {/* Pozadina */}
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-sm"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop')",
        }}
      ></div>
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative z-10 p-6">
        <h2 className="text-4xl font-bold text-white text-center mb-6">
          Filmovi
        </h2>

        {/* Filteri i pretraga */}
        <div className="flex justify-between items-end mb-6 gap-4 flex-wrap">
          <div className="flex gap-2">
            <label className="text-white self-center">Sortiraj po:</label>
            <select
              value={sortKey}
              onChange={(e) => setSortKey(e.target.value as SortKey)}
              className="border border-trulaVisnja rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-trulaVisnja"
            >
              <option value="naziv">Nazivu</option>
              <option value="prosecnaOcena">Prosečnoj oceni</option>
            </select>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="border border-trulaVisnja rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-trulaVisnja"
            >
              <option value="asc">Rastuće</option>
              <option value="desc">Opadajuće</option>
            </select>
          </div>

          <input
            type="text"
            placeholder="Pretraga po nazivu..."
            className="border border-trulaVisnja rounded-xl px-3 py-2 bg-transparent text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-trulaVisnja"
            value={pretraga}
            onChange={(e) => setPretraga(e.target.value)}
          />
        </div>

        {/* Grid filmova */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {/* Dodaj film samo admin */}
          {korisnik?.uloga === "admin" && (
            <div
              onClick={() => setDodaj(true)}
              className="border-2 border-dashed border-trulaVisnja rounded-2xl p-6 backdrop-blur-lg bg-white/10 hover:bg-white/20 transition cursor-pointer flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="text-6xl text-trulaVisnja mb-4">+</div>
              <h3 className="font-semibold text-lg text-white text-center">
                Dodaj novi film
              </h3>
              <p className="text-sm text-gray-300 mt-2 text-center">
                Klikni da dodaš film
              </p>
            </div>
          )}

          {/* Kartice filmova */}
          {sortiraniFilmovi().map((film) => (
            <div
              key={film.id}
              className="backdrop-blur-lg bg-white/10 border border-trulaVisnja rounded-2xl p-4 shadow-lg hover:shadow-xl transition flex flex-col justify-between text-white"
            >
              {film.coverUrl && (
                <img
                  src={film.coverUrl}
                  alt={film.naziv}
                  className="mb-3 w-full h-48 object-cover rounded-xl"
                />
              )}
              <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                {film.naziv}
              </h3>
              <p className="text-sm mb-3 line-clamp-2">{film.opis}</p>
              <div className="space-y-1 mb-3 text-sm">
                <p>
                  <span className="font-medium">Žanr:</span> {film.zanr ?? "-"}
                </p>
                {trivije[film.id] && trivije[film.id][0] && (
                  <p
                    className="text-xs text-blue-300 line-clamp-1"
                    title={trivije[film.id][0].pitanje}
                  >
                    <span className="font-medium">Trivia:</span>{" "}
                    {trivije[film.id][0].pitanje}
                  </p>
                )}
              </div>

              {/* Box za ocene i akcije */}
              <div className="mt-auto">
                <div className="rounded-xl bg-white/10 border border-trulaVisnja p-3 flex flex-col items-center w-full">
                  <div className="flex items-center gap-1 mb-2">
                    <span className="text-sm mr-1">Prosečna ocena:</span>
                    <span className="text-yellow-400 text-lg">⭐</span>
                    <span className="text-base font-semibold">
                      {film.prosecnaOcena !== null
                        ? Number(film.prosecnaOcena).toFixed(1)
                        : "N/A"}
                    </span>
                  </div>

                  {/* Samo prijavljeni korisnici mogu da ocenjuju */}
                  {korisnik && (
                    <Rating
                      userId={korisnik.id}
                      contentId={film.id}
                      contentType="movie"
                      onSuccess={fetchFilmovi}
                    />
                  )}

                  {/* Samo admin može da briše */}
                  {korisnik?.uloga === "admin" && (
                    <button
                      onClick={() => openDeleteModal(film)}
                      className="w-full px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition flex items-center justify-center gap-1 mt-2"
                    >
                      🗑️ Ukloni film
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Modal za dodavanje */}
        {showDodaj && (
          <DodajFilm
            onSuccess={() => {
              setDodaj(false);
              fetchFilmovi();
            }}
            onCancel={() => setDodaj(false)}
          />
        )}

        {/* Modal za brisanje */}
        <Delete
          isOpen={showDelete}
          onClose={() => setShowDelete(false)}
          onConfirm={() => movieToDelete && handleDeleteMovie(movieToDelete)}
          itemName={movieToDelete?.naziv || ""}
          itemType="film"
        />
      </div>
    </div>
  );
}