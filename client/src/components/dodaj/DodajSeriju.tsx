import React, { useState } from "react";
import axios from "axios";

interface DodajSerijuProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const DodajSeriju: React.FC<DodajSerijuProps> = ({ onSuccess, onCancel }) => {
  const [formData, setFormData] = useState({
    naziv: "",
    opis: "",
    brojEpizoda: 1,
    zanr: "",
    godinaIzdanja: new Date().getFullYear(),
    triviaPitanje: "",
    triviaOdgovor: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]:
        name === "brojEpizoda" || name === "godinaIzdanja"
          ? parseInt(value) || 0
          : value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await axios.post("http://localhost:3000/api/v1/series/public", formData);
      onSuccess();
    } catch (err) {
      console.error("Greška pri dodavanju serije:", err);
      setError("Greška pri dodavanju serije");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50">
      <div className="backdrop-blur-lg bg-white/10 border-2 border-[#800020] rounded-2xl p-6 w-96 max-w-md shadow-xl">
        <h3 className="text-2xl font-bold mb-6 text-white text-center">
          Dodaj novu seriju
        </h3>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Naziv *
            </label>
            <input
              type="text"
              name="naziv"
              value={formData.naziv}
              onChange={handleChange}
              required
              className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#800020]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Opis *
            </label>
            <textarea
              name="opis"
              value={formData.opis}
              onChange={handleChange}
              required
              rows={3}
              className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white placeholder-gray-300 focus:outline-none focus:ring-2 focus:ring-[#800020]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Broj epizoda *
              </label>
              <input
                type="number"
                name="brojEpizoda"
                value={formData.brojEpizoda}
                onChange={handleChange}
                required
                min="1"
                className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-white mb-1">
                Godina izdanja
              </label>
              <input
                type="number"
                name="godinaIzdanja"
                value={formData.godinaIzdanja}
                onChange={handleChange}
                min="1900"
                max={new Date().getFullYear() + 5}
                className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Žanr
            </label>
            <input
              type="text"
              name="zanr"
              value={formData.zanr}
              onChange={handleChange}
              className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Trivia pitanje *
            </label>
            <textarea
              name="triviaPitanje"
              value={formData.triviaPitanje}
              onChange={handleChange}
              required
              rows={2}
              className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-1">
              Trivia odgovor *
            </label>
            <input
              type="text"
              name="triviaOdgovor"
              value={formData.triviaOdgovor}
              onChange={handleChange}
              required
              className="w-full border border-[#800020] rounded-xl px-3 py-2 bg-transparent text-white focus:outline-none focus:ring-2 focus:ring-[#800020]"
            />
          </div>

          {error && <div className="text-red-400 text-sm">{error}</div>}

          <div className="flex gap-3 pt-4">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#800020] hover:bg-[#a21c34] text-white font-medium py-2 px-4 rounded-xl shadow-md transition disabled:opacity-50"
            >
              {loading ? "Snimanje..." : "Dodaj seriju"}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="flex-1 bg-transparent border border-[#800020] text-white hover:bg-[#800020] hover:text-white font-medium py-2 px-4 rounded-xl shadow-md transition"
            >
              Otkaži
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DodajSeriju;