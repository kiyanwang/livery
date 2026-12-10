import { render, screen } from '@testing-library/react';
import App from '../App';

test('renders the shell', () => {
  render(<App />);
  expect(screen.getByText('livery')).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Brief' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Palettes' })).toBeInTheDocument();
  expect(screen.getByRole('region', { name: 'Inspector' })).toBeInTheDocument();
});
