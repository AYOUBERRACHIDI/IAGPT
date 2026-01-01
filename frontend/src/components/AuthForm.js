import styled from 'styled-components';

const FormContainer = styled.div`
  max-width: 400px;
  margin: 100px auto;
  padding: 2rem;
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
`;

export default function AuthForm({ title, onSubmit, children }) {
  return (
    <FormContainer>
      <h2 className="text-3xl font-bold text-center mb-8 text-gray-800">{title}</h2>
      <form onSubmit={onSubmit} className="space-y-6">
        {children}
      </form>
    </FormContainer>
  );
}