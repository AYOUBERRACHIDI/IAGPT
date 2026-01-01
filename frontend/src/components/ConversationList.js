import styled from 'styled-components';
import { useAuth } from '../context/AuthContext';
import { MdDelete, MdAdd } from 'react-icons/md';
import { motion } from 'framer-motion';

const Sidebar = styled(motion.div)`
  width: 320px;
  background: #1f2937;
  color: white;
  display: flex;
  flex-direction: column;
  box-shadow: 2px 0 10px rgba(0,0,0,0.2);
`;

const NewChatButton = styled.button`
  margin: 1.5rem;
  padding: 1rem;
  background: #374151;
  border: 1px solid #4b5563;
  border-radius: 0.75rem;
  color: white;
  font-weight: 600;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.3s;

  &:hover {
    background: #4b5563;
    transform: translateY(-2px);
  }
`;

const ConversationItem = styled.div`
  padding: 1rem 1.5rem;
  cursor: pointer;
  border-bottom: 1px solid #374151;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: all 0.2s;

  &:hover {
    background: #374151;
  }

  &.active {
    background: #10b981;
    color: white;
  }
`;

const DeleteButton = styled.button`
  color: #ef4444;
  opacity: 0.7;
  transition: opacity 0.2s;

  &:hover {
    opacity: 1;
  }
`;

export default function ConversationList({ conversations, currentConvId, onSelectConversation, onNewConversation, onDeleteConversation }) {
  const { logout } = useAuth();

  return (
    <Sidebar initial={{ x: -320 }} animate={{ x: 0 }} transition={{ duration: 0.5 }}>
      <div className="p-5 border-b border-gray-700">
        <h2 className="text-2xl font-bold">Conversations</h2>
      </div>

      <NewChatButton onClick={onNewConversation}>
        <MdAdd size={20} /> Nouvelle conversation
      </NewChatButton>

      <div className="flex-1 overflow-y-auto">
        {conversations.length === 0 ? (
          <p className="text-center text-gray-400 mt-12 text-lg">Aucune conversation</p>
        ) : (
          conversations.map((conv) => (
            <ConversationItem
              key={conv._id}
              className={currentConvId === conv._id ? 'active' : ''}
              onClick={() => onSelectConversation(conv._id, conv.messages)}
            >
              <span>{conv.title || 'Conversation sans titre'}</span>
              <DeleteButton onClick={(e) => {
                e.stopPropagation();
                onDeleteConversation(conv._id);
              }}>
                <MdDelete size={18} />
              </DeleteButton>
            </ConversationItem>
          ))
        )}
      </div>

      <div className="p-5 border-t border-gray-700">
        <button onClick={logout} className="w-full text-left text-base text-gray-300 hover:text-white transition">
          Déconnexion
        </button>
      </div>
    </Sidebar>
  );
}