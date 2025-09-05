import React, { useState } from 'react';
import axios from 'axios';

interface DodajFilmFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const DodajFilm: React.FC<DodajFilmFormProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    naziv: '',
    opis: '',
    zanr: '',
    trajanje: '',
    godinaIzdanja: '',
    triviaPitanje: '',
    triviaOdgovor: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await axios.post('http://localhost:3000/api/v1/movies/public', formData);
      onSuccess();
    } catch (err) {
      console.error('Greška pri dodavanju filma:', err);
      setError('Greska pri dodavanju filma');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="p-6 w-96 max-w-md rounded-2xl bg-black/30 backdrop-blur-lg border border-[#6B2737] shadow-2xl">
        <h3 className="text-xl font-bold mb-4 text-white">Dodaj novi film</h3>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">Naziv *</label>
            <input
              type="text"
              name="naziv"
              value={formData.naziv}
              onChange={handleChange}
              required
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Opis *</label>
            <textarea
              name="opis"
              value={formData.opis}
              onChange={handleChange}
              required
              rows={3}
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Zanr</label>
            <input
              type="text"
              name="zanr"
              value={formData.zanr}
              onChange={handleChange}
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Trajanje (minuti)</label>
            <input
              type="number"
              name="trajanje"
              value={formData.trajanje}
              onChange={handleChange}
              min="1"
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Godina izdanja</label>
            <input
              type="number"
              name="godinaIzdanja"
              value={formData.godinaIzdanja}
              onChange={handleChange}
              min="1800"
              max={new Date().getFullYear()}
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Trivia pitanje *</label>
            <textarea
              name="triviaPitanje"
              value={formData.triviaPitanje}
              onChange={handleChange}
              required
              rows={2}
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">Trivia odgovor *</label>
            <input
              type="text"
              name="triviaOdgovor"
              value={formData.triviaOdgovor}
              onChange={handleChange}
              required
              className="w-full border border-white/20 rounded px-3 py-2 bg-black/20 text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
            />
          </div>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#6B2737] hover:bg-[#5A1F30] text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200 disabled:opacity-50"
            >
              {loading ? 'Snimanje...' : 'Dodaj film'}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-black/20 hover:bg-black/30 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
            >
              Otkaži
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DodajFilm;