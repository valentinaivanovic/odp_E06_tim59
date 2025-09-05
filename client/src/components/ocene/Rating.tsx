import React, { useState } from "react";
import type { GradeDto } from "../../models/grades/GradeDto";
import { gradeApi } from "../../api_services/grades/GradeAPIService";

interface RatingProps {
  userId: number;
  contentId: number;
  contentType: "movie" | "series";
  onSuccess?: () => void;
}

const Rating: React.FC<RatingProps> = ({ userId, contentId, contentType, onSuccess }) => {
  const [value, setValue] = useState<number>(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);
    const grade: GradeDto = { userId, contentId, contentType, value };
    const res = await gradeApi.submitGrade(grade);
    setMessage(res.message);
    setLoading(false);
    if (res.success) {
      if (onSuccess) onSuccess();
      setShowForm(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  if (!showForm) {
    return (
      <div className="mt-3">
        <button
          onClick={() => setShowForm(true)}
          className="w-full bg-white/20 border border-[#6B2737] text-[#6B2737] font-medium py-2 px-3 rounded-2xl backdrop-blur-md transition-colors duration-200 hover:bg-[#6B2737] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
        >
          ⭐ Оцени
        </button>
        {message && (
          <div className={`mt-2 text-sm text-center ${
            message.includes('uspešno') || message.includes('Uspešno') 
              ? 'text-green-400' 
              : 'text-red-400'
          }`}>
            {message}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mt-3 p-4 bg-white/20 backdrop-blur-md rounded-2xl border border-[#6B2737] shadow-lg">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-sm font-semibold text-[#6B2737] mb-2">
            Tvoja ocena:
          </label>
          <select 
            value={value} 
            onChange={e => setValue(Number(e.target.value))} 
            disabled={loading}
            className="w-full border border-[#6B2737] rounded-lg px-3 py-2 bg-white/20 text-[#6B2737] backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
          >
            {[...Array(10)].map((_, i) => (
              <option key={i + 1} value={i + 1}>
                {i + 1} {i + 1 === 10 ? '⭐' : ''}
              </option>
            ))}
          </select>
        </div>
        
        <div className="flex gap-2">
          <button 
            type="submit" 
            disabled={loading}
            className="flex-1 bg-white/20 border border-[#6B2737] text-[#6B2737] py-2 px-3 rounded-2xl font-semibold transition-colors duration-200 hover:bg-[#6B2737] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
          >
            {loading ? "Snimanje..." : "✓ Potvrdi"}
          </button>
          <button 
            type="button"
            onClick={() => setShowForm(false)}
            className="flex-1 bg-white/20 border border-[#6B2737] text-[#6B2737] py-2 px-3 rounded-2xl font-semibold transition-colors duration-200 hover:bg-[#6B2737] hover:text-white focus:outline-none focus:ring-2 focus:ring-[#6B2737]"
          >
            Otkaži
          </button>
        </div>
        
        {message && (
          <div className={`text-sm text-center ${
            message.includes('uspešno') || message.includes('Uspešno') 
              ? 'text-green-400' 
              : 'text-red-400'
          }`}>
            {message}
          </div>
        )}
      </form>
    </div>
  );
};

export default Rating;