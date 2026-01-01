import { useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import AuthLayout from '../components/AuthLayout';
import FooterLink from '../components/FooterLink';

export default function ForgotPasswordPage() {
  const [step, setStep] = useState(1); 
  const [username, setUsername] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.post('/forgot-password', { username });
      setStep(2);
      setMessage('Code OTP envoyé ! Vérifie ton email.');
    } catch (err) {
      setError(err.response?.data?.error || 'Erreur lors de l\'envoi');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError('');

    if (newPassword !== confirmPassword) {
      return setError('Les mots de passe ne correspondent pas');
    }
    if (newPassword.length < 6) {
      return setError('Minimum 6 caractères');
    }

    setLoading(true);
    try {
      const res = await api.post('/verify-otp-reset', {
        username,
        otp,
        newPassword,
      });
      setMessage(res.data.message);
    } catch (err) {
      setError(err.response?.data?.error || 'Code invalide ou expiré');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Mot de passe oublié ?" subtitle="On va t'aider à le récupérer">
      {message && step === 3 ? (
        <div className="text-center py-12">
          <div className="text-8xl mb-6 text-green-500">✅</div>
          <h2 className="text-3xl font-bold mb-4">Succès !</h2>
          <p className="text-xl text-gray-700 mb-8">{message}</p>
          <Link to="/login" className="text-emerald-600 text-lg font-bold hover:underline">
            ← Se connecter maintenant
          </Link>
        </div>
      ) : step === 1 ? (
        <form onSubmit={handleSendOtp} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nom d'utilisateur (email)
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="ex: jean@gmail.com"
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 transition text-lg"
              required
            />
            <p className="text-sm text-gray-500 mt-3">
              Nous t'enverrons un code à 6 chiffres par email.
            </p>
          </div>

          <button
            type="submit"
            disabled={loading || !username.includes('@')}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white py-5 rounded-xl font-bold text-lg hover:from-emerald-600 disabled:opacity-70 transition shadow-lg"
          >
            {loading ? 'Envoi...' : 'Envoyer le code OTP'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Code OTP (6 chiffres)
            </label>
            <input
              type="text"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              placeholder="123456"
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-center text-3xl tracking-widest font-mono"
              maxLength="6"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nouveau mot de passe
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              required
              minLength="6"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Confirmer
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-5 py-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-emerald-500"
              required
            />
          </div>

          {error && <p className="text-red-600 bg-red-50 py-3 rounded-lg text-center font-medium">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-green-600 text-white py-5 rounded-xl font-bold text-lg hover:from-emerald-600 disabled:opacity-70 transition shadow-lg"
          >
            {loading ? 'Vérification...' : 'Réinitialiser le mot de passe'}
          </button>

          <button
            type="button"
            onClick={() => setStep(1)}
            className="w-full text-emerald-600 font-medium hover:underline mt-4"
          >
            ← Retour
          </button>
        </form>
      )}

      <FooterLink text="" linkText="← Retour à la connexion" to="/login" />
    </AuthLayout>
  );
}