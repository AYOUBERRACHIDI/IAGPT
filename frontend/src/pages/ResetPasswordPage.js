import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import AuthLayout from '../components/AuthLayout';
import FooterLink from '../components/FooterLink';

export default function ResetPasswordPage() {
  const { token } = useParams();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) return setError('Les mots de passe ne correspondent pas');
    if (password.length < 6) return setError('Minimum 6 caractères');

    setLoading(true);
    try {
      const res = await api.post(`/reset-password/${token}`, { password });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur');
    }
    setLoading(false);
  };

  return (
    <AuthLayout title="Nouveau mot de passe" subtitle="Choisis un mot de passe sécurisé">
      {message ? (
        <div className="text-center py-8">
          <div className="text-6xl mb-4 text-green-500">✓</div>
          <p className="text-xl font-bold text-gray-800 mb-4">{message}</p>
          <Link to="/login" className="text-emerald-600 font-bold hover:underline">
            ← Se connecter
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          <input
            type="password"
            placeholder="Nouveau mot de passe"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500"
            required
            minLength="6"
          />
          <input
            type="password"
            placeholder="Confirmer"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            className="w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-emerald-500"
            required
          />
          {error && <p className="text-red-600 text-center bg-red-50 py-3 rounded">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-500 text-white py-4 rounded-xl font-bold hover:bg-emerald-600 disabled:opacity-70"
          >
            {loading ? 'En cours...' : 'Changer le mot de passe'}
          </button>
        </form>
      )}

      <FooterLink text="" linkText="← Retour à la connexion" to="/login" />
    </AuthLayout>
  );
}