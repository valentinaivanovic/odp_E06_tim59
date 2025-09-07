/* eslint-disable @typescript-eslint/no-unused-vars */
import { useEffect, useState } from "react";
import { triviaApi } from "../api_services/trivies/TriviaAPIService";
import { seriesApi } from "../api_services/series/SeriesAPIService";
import type { TriviaDto } from "../models/trivies/TriviaDto";
import axios from "axios";
import Rating from "../components/ocene/Rating";
import DodajSeriju from "../components/dodaj/DodajSeriju";
import Delete from "../components/obrisi/Detele";
import type { UserLoginDto } from "../models/auth/UserLoginDto";
import { useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

interface Series {
  id: number;
  naziv: string;
  opis: string;
  prosecnaOcena: number;
  brojEpizoda: number;
  zanr?: string;
  godinaIzdanja?: number;
  coverUrl?: string;
}

type SortKey = "naziv" | "prosecnaOcena";
type SortOrder = "asc" | "desc";

export default function KatalogSerija() {
  const [serije, setSerije] = useState<Series[]>([]);
  const [trivije, setTrivije] = useState<Record<number, TriviaDto[]>>({});
  const [greska, setGreska] = useState("");
  const [ucitava, setUcitava] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>("naziv");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [pretraga, setPretraga] = useState("");
  const [showAddForm, setShowAddForm] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [seriesToDelete, setSeriesToDelete] = useState<Series | null>(null);
  const navigate = useNavigate();

  async function fetchSerije() {
    try {
      const res = await axios.get(`${API_URL}series`);
      setSerije(res.data);
    } catch (err) {
      console.error("Greška pri učitavanju serija:", err);
      setGreska("Greška pri učitavanju serija");
    } finally {
      setUcitava(false);
    }
  }

  useEffect(() => {
    fetchSerije();
  }, []);

  useEffect(() => {
    if (serije.length > 0) {
      serije.forEach(async (serija) => {
        if (!trivije[serija.id]) {
          try {
            const data = await triviaApi.getByContent(serija.id, "series");
            setTrivije((prev) => ({ ...prev, [serija.id]: data }));
          } catch (error) {
            console.warn(`Failed to load trivia for series ${serija.id}:`, error);
          }
        }
      });
    }
  }, [serije]);

  const handleDeleteSeries = async (series: Series) => {
    try {
      const result = await seriesApi.deleteSeries(series.id);
      if (result.success) {
        setSerije((prev) => prev.filter((s) => s.id !== series.id));
        setTrivije((prev) => {
          const { [series.id]: deleted, ...rest } = prev;
          return rest;
        });
        alert(result.message);
      } else {
        alert(result.message);
      }
    } catch (error) {
      console.error("Greška pri brisanju serije:", error);
      alert("Greška pri uklanjanju serije.");
    }
  };

  const openDeleteModal = (series: Series) => {
    setSeriesToDelete(series);
    setShowDelete(true);
  };

  function sortiraneSerije() {
    let filtrirane = serije.filter((s) =>
      s.naziv.toLowerCase().includes(pretraga.toLowerCase())
    );
    filtrirane = filtrirane.sort((a, b) => {
      let cmp = 0;
      if (sortKey === "naziv") cmp = a.naziv.localeCompare(b.naziv);
      else cmp = (a.prosecnaOcena ?? 0) - (b.prosecnaOcena ?? 0);
      return sortOrder === "asc" ? cmp : -cmp;
    });
    return filtrirane;
  }

  const handleSerijaClick = (serijaId: number) => {
    navigate(`/serije/${serijaId}`);
  };

  if (ucitava) return <div className="p-4 text-center text-white">Učitavanje...</div>;
  if (greska) return <div className="p-4 text-center text-red-400">{greska}</div>;

  let korisnik: UserLoginDto | null = null;
  try {
    const korisnikStr = localStorage.getItem("korisnik");
    if (korisnikStr) korisnik = JSON.parse(korisnikStr);
  } catch {}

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

      <div className="relative z-10 p-6">
        <h2 className="text-4xl font-bold text-white text-center mb-6">Serije</h2>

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

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {korisnik?.uloga === "admin" && (
            <div
              onClick={() => setShowAddForm(true)}
              className="backdrop-blur-lg bg-white/10 border-2 border-dashed border-trulaVisnja rounded-2xl p-6 hover:bg-white/20 transition cursor-pointer flex flex-col items-center justify-center min-h-[400px]"
            >
              <div className="text-6xl text-trulaVisnja mb-4">+</div>
              <h3 className="font-semibold text-lg text-white text-center">Dodaj novu seriju</h3>
            </div>
          )}

          {sortiraneSerije().map((serija) => (
            <div
              key={serija.id}
              className="backdrop-blur-lg bg-white/10 border border-trulaVisnja rounded-2xl p-4 shadow-lg cursor-pointer hover:shadow-xl transition flex flex-col justify-between text-white"
              onClick={() => handleSerijaClick(serija.id)}
            >
              {serija.coverUrl && (
                <img
                  src={serija.coverUrl}
                  alt={serija.naziv}
                  className="mb-3 w-full h-48 object-cover rounded-xl"
                />
              )}
              <h3 className="font-semibold text-lg mb-2 line-clamp-1">{serija.naziv}</h3>
              <p className="text-sm mb-3 line-clamp-2">{serija.opis}</p>
              <div className="space-y-1 mb-3 text-sm">
                <p>
                  <span className="font-medium">Žanr:</span> {serija.zanr ?? "-"}
                </p>
                <p>
                  <span className="font-medium">Epizode:</span> {serija.brojEpizoda} |{" "}
                  <span className="font-medium">Godina:</span> {serija.godinaIzdanja}
                </p>
              </div>

              <div className="mt-auto" onClick={(e) => e.stopPropagation()}>
                <div className="rounded-xl bg-white/10 border border-trulaVisnja p-3 flex flex-col items-center w-full">
                  <div className="flex items-center gap-1 mb-2">
                    <span className="text-sm mr-1">Prosečna ocena:</span>
                    <span className="text-yellow-400 text-lg">⭐</span>
                    <span className="text-base font-semibold">
                      {serija.prosecnaOcena !== null
                        ? Number(serija.prosecnaOcena).toFixed(1)
                        : "N/A"}
                    </span>
                  </div>

                  {korisnik && (
                    <Rating
                      userId={korisnik.id}
                      contentId={serija.id}
                      contentType="series"
                      onSuccess={fetchSerije}
                    />
                  )}

                  {korisnik?.uloga === "admin" && (
                    <button
                      onClick={() => openDeleteModal(serija)}
                      className="w-full px-3 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-medium rounded-xl transition flex items-center justify-center gap-1 mt-2"
                    >
                      🗑️ Ukloni seriju
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>

        {showAddForm && (
          <DodajSeriju
            onSuccess={() => {
              setShowAddForm(false);
              fetchSerije();
            }}
            onCancel={() => setShowAddForm(false)}
          />
        )}

        <Delete
          isOpen={showDelete}
          onClose={() => setShowDelete(false)}
          onConfirm={() => seriesToDelete && handleDeleteSeries(seriesToDelete)}
          itemName={seriesToDelete?.naziv || ""}
          itemType="serija"
        />
      </div>
    </div>
  );
}