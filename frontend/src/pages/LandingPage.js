import { Link, useNavigate } from 'react-router-dom';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import styled from 'styled-components';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 2rem;
`;

const Card = styled.div`
  max-width: 800px;
  width: 100%;
  background: white;
  border-radius: 1.5rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  @media (min-width: 768px) {
    flex-direction: row;
  }
`;

const LeftSide = styled.div`
  flex: 1;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
`;

const RightSide = styled.div`
  flex: 1;
  background: linear-gradient(135deg, #10b981, #34d399);
  color: white;
  padding: 3rem;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 1.5rem;
`;

const Feature = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;
`;

export default function LandingPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      navigate('/chat');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gradient-to-br from-emerald-500 to-green-600">
        <div className="text-white text-2xl">Chargement...</div>
      </div>
    );
  }

  return (
    <Container>
      <Card>
        {/* Partie gauche : Présentation */}
        <LeftSide>
          <h1 className="text-4xl md:text-5xl font-bold text-gray-800 mb-6">
            Votre Assistant IA Intelligent
          </h1>
          <p className="text-xl text-gray-600 mb-8">
            Discutez avec une intelligence artificielle puissante, rapide et disponible 24/7. 
            Posez vos questions, brainstormez, apprenez ou amusez-vous !
          </p>

          <div className="flex flex-col sm:flex-row gap-4">
            <Link
              to="/login"
              className="px-8 py-4 bg-primary text-white text-lg font-semibold rounded-lg hover:bg-emerald-600 transition text-center"
            >
              Se connecter
            </Link>
            <Link
              to="/register"
              className="px-8 py-4 bg-gray-800 text-white text-lg font-semibold rounded-lg hover:bg-gray-900 transition text-center"
            >
              Créer un compte
            </Link>
          </div>

          <p className="text-sm text-gray-500 mt-8">
            Aucune carte bancaire requise • Gratuit à l'essai
          </p>
        </LeftSide>

        {/* Partie droite : Fonctionnalités */}
        <RightSide>
          <h2 className="text-3xl font-bold mb-6">Pourquoi nous choisir ?</h2>
          <Feature>
            <span className="text-4xl">⚡</span>
            <div>
              <h3 className="font-semibold text-xl">Réponses instantanées</h3>
              <p>Grâce à Google Gemini</p>
            </div>
          </Feature>
          <Feature>
            <span className="text-4xl">🧠</span>
            <div>
              <h3 className="font-semibold text-xl">Contexte intelligent</h3>
              <p>Se souvient de toute la conversation</p>
            </div>
          </Feature>
          <Feature>
            <span className="text-4xl">🔒</span>
            <div>
              <h3 className="font-semibold text-xl">Sécurité & confidentialité</h3>
              <p>Vos données sont protégées</p>
            </div>
          </Feature>
          <Feature>
            <span className="text-4xl">📱</span>
            <div>
              <h3 className="font-semibold text-xl">Multi-plateforme</h3>
              <p>Utilisable partout</p>
            </div>
          </Feature>
        </RightSide>
      </Card>
    </Container>
  );
}