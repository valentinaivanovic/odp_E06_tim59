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
        // Map API 'korisnik' -> frontend 'user'
        const mappedUsers: UserLoginDto[] = result.data.map(u => ({
          ...u,
          uloga: u.uloga === 'user' ? 'user' : 'admin',
        }));
        setUsers(mappedUsers);
      } else {
        setError(result.message || 'Greška pri učitavanju korisnika.');
      }
    } catch (err) {
      console.error('Greška pri fetchUsers:', err);
      setError('Greška pri učitavanju korisnika.');
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, currentRole: 'user' | 'admin', newRole: 'user' | 'admin') => {
    if (currentRole === newRole) return;

    try {
      // Map frontend 'user' -> API 'korisnik'
      const apiRole = newRole === 'user' ? 'korisnik' : 'admin';
      const result = await userApi.updateUserRole(userId, apiRole);
      if (result.success) {
        setUsers(prev => prev.map(user =>
          user.id === userId ? { ...user, uloga: newRole } : user
        ));
        alert(result.message || 'Uloga korisnika je uspešno ažurirana.');
      } else {
        alert(result.message || 'Greška pri ažuriranju uloge.');
      }
    } catch (err) {
      console.error('Greška pri ažuriranju uloge:', err);
      alert('Greška pri ažuriranju uloge.');
    }
  };

  if (loading) return <div>Učitavanje korisnika...</div>;
  if (error) return <div className="text-red-400">{error}</div>;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-900 py-8">
      <div className="relative z-10 w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">🛠️ Kontrolna tabla</h1>
          <p className="text-gray-300">Upravljajte korisnicima i njihovim ulogama u sistemu</p>
        </div>

        <div className="bg-black/30 backdrop-blur-lg rounded-2xl shadow-2xl border border-[#6B2737] overflow-hidden">
          <div className="px-6 py-4 border-b border-[#6B2737]">
            <h2 className="text-xl font-semibold text-white">
              👥 Korisnici ({users.length})
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-[#6B2737]">
              <thead className="bg-black/20">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Korisničko ime</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Uloga</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Akcija</th>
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
                        {user.uloga === 'admin' ? '🔑 Admin' : '👤 Korisnik'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium space-x-2">
                      {user.uloga === 'admin' ? (
                        <button
                          onClick={() => handleRoleChange(user.id, user.uloga, 'user')}
                          className="bg-[#6B2737] hover:bg-[#5A1F30] text-white px-3 py-1 rounded-md text-xs transition-colors duration-200"
                        >
                          ⬇️ Napravi korisnikom
                        </button>
                      ) : (
                        <button
                          onClick={() => handleRoleChange(user.id, user.uloga, 'admin')}
                          className="bg-[#6B2737] hover:bg-[#5A1F30] text-white px-3 py-1 rounded-md text-xs transition-colors duration-200"
                        >
                          ⬆️ Napravi adminom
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
              <p>Nema korisnika za prikaz.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default KontrolnaTabla;