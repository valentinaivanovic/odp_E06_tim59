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

export default function KatalogFilmova() {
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

  // trenutno prijavljeni korisnik (ili null ako nije prijavljen)
  const [currentUser, setCurrentUser] = useState<UserLoginDto | null>(() => {
    const userJson = localStorage.getItem("korisnik");
    return userJson ? JSON.parse(userJson) : null;
  });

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
            setTrivije(prev => ({ ...prev, [film.id]: data }));
          } catch (error) {
            console.warn(`Failed to load trivia for movie ${film.id}:`, error);
          }
        }
      });
    }
  }, [filmovi]);

  const handleDeleteMovie = async (movie: Movie) => {
    try {
      const result = await movieApi.deleteMovie(movie.id);
      if (result.success) {
        setFilmovi(prev => prev.filter(f => f.id !== movie.id));
        setTrivije(prev => {
          const { [movie.id]: deleted, ...rest } = prev;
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
    let filtrirani = filmovi.filter(f =>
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

  if (ucitava) return <div className="p-4 text-center text-gray-600 dark:text-gray-300">Učitavanje...</div>;
  if (greska) return <div className="p-4 text-center text-red-600 dark:text-red-400">{greska}</div>;

  return (
    <div className="relative min-h-screen flex flex-col">
      <div
        className="absolute inset-0 bg-cover bg-center filter blur-sm"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        }}
      ></div>
      <div className="absolute inset-0 bg-black/40"></div>

      <div className="relative z-10 p-4 min-h-screen">
        <h2 className="text-4xl font-bold text-white text-center mb-6">Filmovi</h2>

        <div className="flex flex-col sm:flex-row sm:justify-between items-center mb-6 gap-4">
          <div className="flex gap-2">
            <select
              value={sortKey}
              onChange={e => setSortKey(e.target.value as SortKey)}
              className="px-3 py-2 rounded-lg border border-trulaVisnja bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="naziv">Nazivu</option>
              <option value="prosecnaOcena">Prosečnoj oceni</option>
            </select>
            <select
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value as SortOrder)}
              className="px-3 py-2 rounded-lg border border-trulaVisnja bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            >
              <option value="asc">Rastuće</option>
              <option value="desc">Opadajuće</option>
            </select>
          </div>

          <input
            type="text"
            placeholder="Pretraga..."
            className="px-3 py-2 rounded-lg border border-trulaVisnja bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-red-500"
            value={pretraga}
            onChange={e => setPretraga(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-5 gap-4">
          {/* Dodaj film samo za admina */}
          {currentUser?.uloga === 'admin' && (
            <div
              onClick={() => setDodaj(true)}
              className="border-2 border-dashed border-trulaVisnja rounded-lg p-4 bg-transparent hover:bg-white/10 transition-colors duration-200 cursor-pointer group flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="text-6xl text-trulaVisnja group-hover:text-red-900 mb-4">+</div>
              <h3 className="font-semibold text-lg text-white group-hover:text-white text-center">Dodaj novi film</h3>
              <p className="text-sm text-white mt-2 text-center">Klikni da dodaš film</p>
            </div>
          )}

          {sortiraniFilmovi().slice(0, 10).map((film) => (
            <div
              key={film.id}
              className="border border-trulaVisnja rounded-lg p-4 bg-transparent text-white hover:bg-white/10 shadow hover:shadow-lg transition-shadow duration-200 flex flex-col justify-between"
            >
              {film.coverUrl && (
                <img src={film.coverUrl} alt={film.naziv} className="mb-3 w-full h-48 object-cover rounded-md" />
              )}
              <h3 className="font-semibold text-lg mb-2 text-white line-clamp-1">{film.naziv}</h3>
              <p className="text-sm mb-3 text-white line-clamp-2">{film.opis}</p>
              <div className="space-y-1 mb-3">
                <p className="text-xs text-white">
                  <span className="font-medium">Žanr:</span> {film.zanr ?? "-"}
                </p>
                {trivije[film.id]?.[0] && (
                  <p className="text-xs text-white line-clamp-1" title={trivije[film.id][0].pitanje}>
                    <span className="font-medium">Trivia:</span> {trivije[film.id][0].pitanje}
                  </p>
                )}
              </div>

              <div className="mt-auto">
                <div className="rounded-md bg-white/10 p-2 flex flex-col items-center">
                  <div className="flex items-center gap-1 mb-1">
                    <span className="text-sm text-white mr-1">Prosečna ocena:</span>
                    <span className="text-yellow-500 text-lg">⭐</span>
                    <span className="text-base font-semibold text-white">
                      {film.prosecnaOcena !== null ? Number(film.prosecnaOcena).toFixed(1) : "N/A"}
                    </span>
                  </div>

                  {/* Rating prikazuje se samo ako je korisnik prijavljen */}
                  {currentUser && (
                    <Rating
                      userId={currentUser.id}
                      contentId={film.id}
                      contentType="movie"
                      onSuccess={fetchFilmovi}
                    />
                  )}

                  {/* Dugme za brisanje samo za admina */}
                  {currentUser?.uloga === 'admin' && (
                    <button
                      onClick={() => openDeleteModal(film)}
                      className="w-full px-3 py-2 border border-trulaVisnja text-white text-sm font-medium rounded-lg transition-colors duration-200 flex items-center justify-center gap-1 hover:bg-trulaVisnja"
                    >
                      🗑️ Ukloni film
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {showDodaj && (
          <DodajFilm
            onSuccess={() => {
              setDodaj(false);
              fetchFilmovi();
            }}
            onCancel={() => setDodaj(false)}
          />
        )}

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

