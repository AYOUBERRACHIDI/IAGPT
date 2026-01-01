import { Link } from 'react-router-dom';
import styled from 'styled-components';

const FooterContainer = styled.div`
  margin-top: 2.5rem;
  padding-top: 1.5rem;
  border-top: 1px solid #e5e7eb;
  text-align: center;
`;

const FooterText = styled.p`
  color: #6b7280;
  font-size: 0.975rem;
`;

const StyledLink = styled(Link)`
  color: #10b981;
  font-weight: 600;
  margin-left: 0.35rem;
  transition: all 0.2s ease;

  &:hover {
    color: #059669;
    text-decoration: underline;
  }
`;

export default function FooterLink({ text = '', linkText, to }) {
  return (
    <FooterContainer>
      <FooterText>
        {text}{' '}
        <StyledLink to={to}>
          {linkText}
        </StyledLink>
      </FooterText>
    </FooterContainer>
  );
}