import React, { useState, useEffect } from 'react';
import { userApi } from '../../api_services/users/UserAPIService';
import type { UserLoginDto } from '../../models/auth/UserLoginDto';

const KontrolnaTabla: React.FC = () => {
  const [users, setUsers] = useState<UserLoginDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await userApi.getAllUsers();
      if (result.success && result.data) {
        setUsers(result.data);
      } else {
        setError(result.message || 'Грешка при учитавању корисника.');
      }
    } catch (err) {
      console.error('Greška pri fetchUsers:', err);
      setError('Грешка при учитавању корисника.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, currentRole: string, newRole: 'korisnik' | 'admin') => {
    if (currentRole === newRole) return;

    try {
      const result = await userApi.updateUserRole(userId, newRole);
      if (result.success) {
        setUsers(prev => prev.map(user => 
          user.id === userId ? { ...user, uloga: newRole } : user
        ));
        alert(result.message || 'Улога корисника је успешно ажурирана.');
      } else {
        alert(result.message || 'Грешка при ажурирању улоге.');
      }
    } catch (err) {
      console.error('Greška pri ažuriranju uloge:', err);
      alert('Грешка при ажурирању улоге корисника.');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cover bg-center flex items-center justify-center" 
           style={{ backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative text-lg text-white">Учитавање корисника...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-cover bg-center flex items-center justify-center" 
           style={{ backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}>
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="relative text-lg text-red-400">{error}</div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center bg-cover bg-center py-8"
      style={{ backgroundImage: "url('https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')" }}
    >
      <div className="absolute inset-0 bg-black/40"></div>
      <div className="relative z-10 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">🛠️ Контролна табла</h1>
          <p className="text-gray-300">Управљајте корисницима и њиховим улогама у систему</p>
        </div>

        <div className="bg-black/30 backdrop-blur-lg rounded-2xl shadow-2xl border border-[#6B2737] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#6B2737]">
            <h2 className="text-xl font-semibold text-white">
              👥 Корисници система ({users.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#6B2737]">
              <thead className="bg-black/20">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Корисничко име</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Тренутна улога</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Акције</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#6B2737]">
                {users.map(user => (
                  <tr key={user.id} className="hover:bg-black/20 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-white">{user.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center">
                          <span className="text-white text-xs font-medium">{user.korisnickoIme.charAt(0).toUpperCase()}</span>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-white">{user.korisnickoIme}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        user.uloga === 'admin'
                          ? 'bg-red-600 text-white'
                          : 'bg-green-600 text-white'
                      }`}>
                        {user.uloga === 'admin' ? '🔑 Админ' : '👤 Корисник'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {user.uloga === 'admin' ? (
                        <button
                          onClick={() => handleRoleChange(user.id, user.uloga || 'korisnik', 'korisnik')}
                          className="bg-[#6B2737] hover:bg-[#5A1F30] text-white px-3 py-1 rounded-md text-xs transition-colors duration-200"
                        >
                          ⬇️ Направи корисником
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRoleChange(user.id, user.uloga || 'korisnik', 'admin')}
                          className="bg-[#6B2737] hover:bg-[#5A1F30] text-white px-3 py-1 rounded-md text-xs transition-colors duration-200"
                        >
                          ⬆️ Направи админом
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {users.length === 0 && (
            <div className="text-center py-12 text-gray-300">
              <div className="text-lg mb-2">📝</div>
              <p>Нема корисника за приказ.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KontrolnaTabla;