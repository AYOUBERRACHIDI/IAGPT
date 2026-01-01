import styled from 'styled-components';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const MessageContainer = styled.div`
  display: flex;
  margin-bottom: 1.5rem;
  ${props => props.sender === 'user' ? 'justify-end' : 'justify-start'}
`;

const MessageBubble = styled.div`
  max-width: 75%;
  padding: 1rem 1.5rem;
  border-radius: 20px;
  line-height: 1.6;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: all 0.2s ease;

  ${props => props.sender === 'user' 
    ? `
      background: linear-gradient(135deg, #10b981, #059669);
      color: white;
      border-bottom-right-radius: 4px;
    ` 
    : `
      background: #f9fafb;
      color: #111827;
      border-bottom-left-radius: 4px;
    `
  }

  &:hover {
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
  }
`;

const TypingBubble = styled.div`
  background: #f9fafb;
  padding: 1rem 1.5rem;
  border-radius: 20px;
  border-bottom-left-radius: 4px;
  display: inline-flex;
`;

export default function ChatMessage({ message, isTyping }) {
  if (isTyping) {
    return (
      <MessageContainer sender="bot">
        <TypingBubble>
          <div className="flex space-x-1.5">
            <div className="w-3 h-3 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
            <div className="w-3 h-3 bg-gray-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
            <div className="w-3 h-3 bg-gray-500 rounded-full animate-bounce"></div>
          </div>
        </TypingBubble>
      </MessageContainer>
    );
  }

  return (
    <MessageContainer sender={message.sender}>
      <MessageBubble sender={message.sender}>
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {message.text}
        </ReactMarkdown>
      </MessageBubble>
    </MessageContainer>
  );
}