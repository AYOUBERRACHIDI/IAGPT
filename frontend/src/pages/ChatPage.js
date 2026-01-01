import { useState, useEffect, useRef } from 'react';
import styled from 'styled-components';
import api from '../services/api';
import ConversationList from '../components/ConversationList';
import ChatMessage from '../components/ChatMessage';
import Navbar from '../components/Navbar';
import { MdSend } from 'react-icons/md';

const Container = styled.div`
  display: flex;
  height: 100vh;
  background: #f3f4f6;
  .dark & {
    background: #111827;
  }
`;

const ChatArea = styled.div`
  flex: 1;
  display: flex;
  flex-direction: column;
`;

const Messages = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 2rem;
  background: #f9fafb;
  .dark & {
    background: #1f2937;
  }
`;

const InputArea = styled.form`
  padding: 1.5rem;
  background: white;
  border-top: 1px solid #e5e7eb;
  display: flex;
  align-items: center;
  box-shadow: 0 -2px 10px rgba(0,0,0,0.05);
  .dark & {
    background: #1f2937;
    border-top: 1px solid #374151;
  }
`;

const InputWrapper = styled.div`
  flex: 1;
  display: flex;
  max-width: 1200px;
  margin: 0 auto;
  gap: 1rem;
`;

const TextInput = styled.input`
  flex: 1;
  padding: 1.2rem 1.5rem;
  border: 1px solid #d1d5db;
  border-radius: 9999px;
  font-size: 1rem;
  transition: all 0.2s;
  &:focus {
    border-color: #10b981;
    box-shadow: 0 0 0 3px rgba(16,185,129,0.1);
  }
  .dark & {
    background: #374151;
    border-color: #4b5563;
    color: white;
  }
`;

const SendButton = styled.button`
  background: #10b981;
  color: white;
  padding: 1.2rem;
  border-radius: 9999px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  &:hover {
    background: #059669;
  }
  &:disabled {
    opacity: 0.5;
  }
`;

export default function ChatPage() {
  const [conversations, setConversations] = useState([]);
  const [currentMessages, setCurrentMessages] = useState([]);
  const [currentConvId, setCurrentConvId] = useState(null);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages]);

  const fetchConversations = async () => {
    try {
      const res = await api.get('/conversations');
      setConversations(res.data);
      if (res.data.length > 0 && !currentConvId) {
        const latest = res.data[0];
        setCurrentConvId(latest._id);
        setCurrentMessages(latest.messages);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const selectConversation = (convId, messages) => {
    setCurrentConvId(convId);
    setCurrentMessages(messages);
  };

  const newConversation = async () => {
    try {
      const res = await api.post('/conversations');
      setCurrentConvId(res.data._id);
      setCurrentMessages([]);
      fetchConversations();
    } catch (err) {
      console.error(err);
    }
  };

  const deleteConversation = async (convId) => {
    try {
      await api.delete(`/conversations/${convId}`);
      setCurrentConvId(null);
      setCurrentMessages([]);
      fetchConversations();
    } catch (err) {
      console.error(err);
    }
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { sender: 'user', text: input };
    setCurrentMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const res = await api.post('/chat', { message: input, convId: currentConvId });
      const botMessage = { sender: 'bot', text: res.data.reply };
      setCurrentMessages((prev) => [...prev, botMessage]);
      setCurrentConvId(res.data.convId); 
      fetchConversations();
    } catch (err) {
      setCurrentMessages((prev) => [...prev, { sender: 'bot', text: 'Erreur serveur' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="transition-colors duration-300">
      <ConversationList
        conversations={conversations}
        currentConvId={currentConvId}
        onSelectConversation={selectConversation}
        onNewConversation={newConversation}
        onDeleteConversation={deleteConversation}
      />

      <ChatArea>
        <Navbar onNewConversation={newConversation} />

        <Messages className="dark:bg-gray-900">
          {currentMessages.length === 0 ? (
            <div className="text-center text-gray-500 dark:text-gray-400 mt-32">
              <h2 className="text-4xl font-bold mb-6">Bonjour ! 👋</h2>
              <p className="text-xl">Commence une nouvelle conversation</p>
            </div>
          ) : (
            currentMessages.map((msg, i) => <ChatMessage key={i} message={msg} />)
          )}
          {loading && <ChatMessage isTyping />}
          <div ref={messagesEndRef} />
        </Messages>

        <InputArea onSubmit={sendMessage}>
          <InputWrapper>
            <TextInput
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Écris ton message..."
              disabled={loading}
            />
            <SendButton type="submit" disabled={loading || !input.trim()}>
              <MdSend size={24} />
            </SendButton>
          </InputWrapper>
        </InputArea>
      </ChatArea>
    </Container>
  );
}