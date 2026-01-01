import styled from 'styled-components';
import { Link } from 'react-router-dom';

const Container = styled.div`
  min-height: 100vh;
  background: linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`;

const Card = styled.div`
  background: white;
  width: 100%;
  max-width: 420px;
  border-radius: 1.5rem;
  box-shadow: 0 20px 40px rgba(0, 0, 0, 0.08);
  overflow: hidden;
`;

const Header = styled.div`
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  padding: 3rem 2rem;
  text-align: center;
`;

const Body = styled.div`
  padding: 2.5rem;
`;

const FooterLink = styled.p`
  text-align: center;
  margin-top: 1.5rem;
  color: #6b7280;
  font-size: 0.95rem;
`;

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <Container>
      <Card>
        <Header>
          <h1 className="text-4xl font-bold mb-2">{title}</h1>
          {subtitle && <p className="text-green-100 text-lg">{subtitle}</p>}
        </Header>
        <Body>{children}</Body>
      </Card>
    </Container>
  );
}