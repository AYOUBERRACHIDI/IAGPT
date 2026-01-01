import styled from 'styled-components';
import { MdLightMode, MdDarkMode } from 'react-icons/md';
import { useState } from 'react';

const Nav = styled.div`
  background: white;
  border-bottom: 1px solid #e5e7eb;
  padding: 1.2rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 10px rgba(0,0,0,0.05);
`;

const ThemeToggle = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  color: #4b5563;
  transition: color 0.2s;

  &:hover {
    color: #10b981;
  }
`;

export default function Navbar({ onNewConversation }) {
  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark', !darkMode);
  };

  return (
    <Nav className={darkMode ? 'dark bg-gray-800 text-white' : ''}>
      <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Chatbot IA</h1>
      <div className="flex gap-4">
        <button
          onClick={onNewConversation}
          className="bg-primary text-white px-7 py-2.5 rounded-xl font-semibold hover:bg-emerald-600 transition"
        >
          + Nouvelle
        </button>
        <ThemeToggle onClick={toggleTheme}>
          {darkMode ? <MdLightMode size={24} /> : <MdDarkMode size={24} />}
        </ThemeToggle>
      </div>
    </Nav>
  );
}