import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL;

interface Movie {
  id: number;
  naziv: string;
  opis: string;
  prosecnaOcena: number;
  zanr?: string;
  coverUrl?: string;
}

interface Series {
  id: number;
  naziv: string;
  opis: string;
  prosecnaOcena: number;
  brojSezona: number;
  zanr?: string;
  godinaIzdanja?: number;
  coverUrl?: string;
}

export default function Pocetna() {
  const [topFilmovi, setTopFilmovi] = useState<Movie[]>([]);
  const [topSerije, setTopSerije] = useState<Series[]>([]);
  const [sviFilmovi, setSviFilmovi] = useState<Movie[]>([]);
  const [sveSerije, setSveSerije] = useState<Series[]>([]);
  const [ucitava, setUcitava] = useState(true);
  const [pretraga, setPretraga] = useState("");
  const [rezultatiPretrage, setRezultatiPretrage] = useState<(Movie | Series)[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [filmResponse, serijeResponse] = await Promise.all([
          axios.get(`${API_URL}movies`),
          axios.get(`${API_URL}series`)
        ]);

        const sortedFilmovi = filmResponse.data
          .sort((a: Movie, b: Movie) => b.prosecnaOcena - a.prosecnaOcena)
          .slice(0, 3);
        
        const sortedSerije = serijeResponse.data
          .sort((a: Series, b: Series) => b.prosecnaOcena - a.prosecnaOcena)
          .slice(0, 3);

        setTopFilmovi(sortedFilmovi);
        setTopSerije(sortedSerije);
        setSviFilmovi(filmResponse.data);
        setSveSerije(serijeResponse.data);
      } catch (error) {
        console.error("Greška pri učitavanju podataka:", error);
      } finally {
        setUcitava(false);
      }
    };

    fetchData();
  }, []);

  useEffect(() => {
    if (pretraga.trim() === "") {
      setRezultatiPretrage([]);
      return;
    }

    const filtrirani = [
      ...sviFilmovi.filter(film => 
        film.naziv.toLowerCase().includes(pretraga.toLowerCase())
      ),
      ...sveSerije.filter(serija => 
        serija.naziv.toLowerCase().includes(pretraga.toLowerCase())
      )
    ];
    
    setRezultatiPretrage(filtrirani);
  }, [pretraga, sviFilmovi, sveSerije]);

  const renderStars = (ocena: number) => {
    const zvezde = [];
    const puneZvezde = Math.floor(ocena);
    const poluZvezda = ocena % 1 >= 0.5;
    
    for (let i = 0; i < puneZvezde; i++) {
      zvezde.push(<span key={i} className="text-yellow-400">★</span>);
    }
    
    if (poluZvezda) {
      zvezde.push(<span key="half" className="text-yellow-400">★</span>);
    }
    
    const preostaleZvezde = 5 - Math.ceil(ocena);
    for (let i = 0; i < preostaleZvezde; i++) {
      zvezde.push(<span key={`empty-${i}`} className="text-gray-300 dark:text-gray-600">★</span>);
    }
    
    return zvezde;
  };

  const renderCard = (item: Movie | Series, tip: 'film' | 'serija') => (
    <div 
      key={`${tip}-${item.id}`} 
      className="bg-black/30 backdrop-blur-md border border-[#800020] rounded-xl shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 overflow-hidden"
    >
      <div className="h-64 flex items-center justify-center bg-gradient-to-br from-purple-700 to-pink-600">
        {item.coverUrl ? (
          <img src={item.coverUrl} alt={item.naziv} className="h-full w-full object-cover" />
        ) : (
          <span className="text-white text-4xl font-bold">{item.naziv.charAt(0)}</span>
        )}
      </div>
      
      <div className="p-5">
        <h3 className="text-lg font-semibold text-[#800020] mb-2 truncate">{item.naziv}</h3>
        
        <div className="flex items-center gap-2 mb-2">
          <div className="flex">{renderStars(item.prosecnaOcena)}</div>
          <span className="text-sm text-gray-200">({item.prosecnaOcena.toFixed(1)})</span>
        </div>
        
        {'brojSezona' in item && (
          <p className="text-sm text-gray-300 mb-2">{item.brojSezona} sezona{item.brojSezona !== 1 ? 'a' : ''}</p>
        )}
        
        <p className="text-sm text-gray-200 h-16 overflow-hidden" style={{
          display: '-webkit-box',
          WebkitLineClamp: 3,
          WebkitBoxOrient: 'vertical',
          textOverflow: 'ellipsis'
        }}>
          {item.opis}
        </p>
        
        {tip === 'serija' && (
          <Link 
            to={`/serije/${item.id}`}
            className="inline-block mt-4 px-4 py-2 border border-[#800020] rounded-lg text-[#800020] hover:bg-[#800020] hover:text-white transition-colors duration-300 text-sm"
          >
            Pogledaj detalje
          </Link>
        )}
      </div>
    </div>
  );

  if (ucitava) {
  return (
    <div 
      className="min-h-screen flex justify-center items-center relative"
      style={{
        backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-md"></div>

      <div className="relative z-10 text-2xl text-gray-200">
        Učitavam podatke...
      </div>
    </div>
  );
}

  return (
    <div 
      className="min-h-screen relative text-gray-200 transition-colors duration-300"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')", backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Blur overlay */}
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

      <div className="relative container mx-auto px-4 py-8 flex flex-col">
        {/* Header i pretraga */}
    <div className="flex justify-end mb-12">
        <div className="max-w-md">
            <div className="relative">
                <input
                    type="text"
                    placeholder="Pretražite..."
                    value={pretraga}
                    onChange={(e) => setPretraga(e.target.value)}
                    className="w-full px-4 py-3 pl-10 pr-4 bg-black/30 border border-[#800020] backdrop-blur-md rounded-lg text-gray-200 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-[#800020] transition-colors duration-300"
                />
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                </div>
            </div>
        </div>
    </div>
        {/* Rezultati i top filmovi/serije */}
        {pretraga && rezultatiPretrage.length > 0 && (
          <div className="mb-8">
            <h3 className="text-2xl font-bold text-[#800020] mb-4">Rezultati pretrage</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {rezultatiPretrage.map(item => renderCard(item, 'brojSezona' in item ? 'serija' : 'film'))}
            </div>
          </div>
        )}

        {pretraga && rezultatiPretrage.length === 0 && (
          <div className="mb-8">
            <p className="text-gray-200">Nema rezultata za "{pretraga}"</p>
          </div>
        )}

        {topFilmovi.length === 0 && topSerije.length === 0 && (
          <div className="text-center mb-12">
            <div className="bg-black/30 backdrop-blur-md border border-[#800020] rounded-lg p-6 max-w-2xl mx-auto">
              <h3 className="text-lg font-semibold text-[#800020] mb-2">💡 Nema podataka iz baze.</h3>
              <p className="text-gray-200">
                Потребно је да повежеш MySQL базу података и додаш филмове и серије да би видео садржај овде.
              </p>
            </div>
          </div>
        )}

        {topFilmovi.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#800020] mb-6">🏆 Топ 3 најбоља филма</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {topFilmovi.map(film => renderCard(film, 'film'))}
            </div>
          </section>
        )}

        {topSerije.length > 0 && (
          <section className="mb-12">
            <h2 className="text-3xl font-bold text-[#800020] mb-6">🏆 Топ 3 најбоље серије</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {topSerije.map(serija => renderCard(serija, 'serija'))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}