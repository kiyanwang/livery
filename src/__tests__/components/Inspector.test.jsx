import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';
import Inspector from '../../components/Inspector';
import ContrastGrid from '../../components/ContrastGrid';
import TintScales from '../../components/TintScales';

const palette = {
  id: 'x', name: 'X', pairing: 'sora-manrope',
  colors: { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' },
};
const actions = () => ({ setFont: vi.fn(), setSampleCopy: vi.fn(), setSurface: vi.fn(), openExport: vi.fn(), savePalette: vi.fn() });

test('contrast grid badges', () => {
  render(<ContrastGrid colors={palette.colors} />);
  const cell = screen.getByTestId('contrast-dark-on-light');
  expect(cell).toHaveTextContent(/AAA/);
  expect(cell).toHaveTextContent(/1[5-9]\.\d/);
  expect(cell).toHaveAttribute('title', expect.stringMatching(/normal text AAA, large text AAA/));
  expect(screen.queryByTestId('contrast-dark-on-dark')).toBeNull();
});

test('contrast grid marks failures', () => {
  render(<ContrastGrid colors={{ ...palette.colors, accent: '#F5F0E6' }} />);
  expect(screen.getByTestId('contrast-accent-on-light')).toHaveTextContent(/Fail/);
});

test('changing pairing calls setFont', async () => {
  const a = actions();
  render(<Inspector palette={palette} pairingId="sora-manrope" sampleCopy={{ heading: 'H', body: 'B' }} surface="light" fontsOffline={false} actions={a} />);
  await userEvent.selectOptions(screen.getByLabelText('Font pairing'), 'fraunces-inter');
  expect(a.setFont).toHaveBeenCalledWith('x', 'fraunces-inter');
});

test('surface toggle calls setSurface', async () => {
  const a = actions();
  render(<Inspector palette={palette} pairingId="sora-manrope" sampleCopy={{ heading: 'H', body: 'B' }} surface="light" fontsOffline={false} actions={a} />);
  await userEvent.click(screen.getByRole('button', { name: 'Dark' }));
  expect(a.setSurface).toHaveBeenCalledWith('dark');
});

test('editing sample copy updates every specimen', async () => {
  render(<App />);
  const h = screen.getByLabelText('Sample heading');
  await userEvent.clear(h);
  await userEvent.type(h, 'Hello livery');
  expect(screen.getAllByText('Hello livery').length).toBeGreaterThanOrEqual(4);
});

test('font override applies to the selected card', async () => {
  render(<App />);
  await userEvent.selectOptions(screen.getByLabelText('Font pairing'), 'fraunces-inter');
  const card = screen.getAllByTestId('palette-card')[0];
  expect(within(card).getByText(/Make every launch/).style.fontFamily).toContain('Fraunces');
});

test('dark surface swaps the specimen background', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Dark' }));
  const card = screen.getAllByTestId('palette-card')[0];
  const dark = within(card).getAllByTestId('swatch-hex')[3].textContent;
  const spec = card.querySelector('.specimen');
  expect(spec.style.background.toLowerCase()).toBe(hexToRgb(dark));
});

test('tint scales outline the base step', () => {
  render(<TintScales colors={palette.colors} />);
  expect(screen.getByTestId('tint-primary-base')).toHaveTextContent('#FC7112');
  expect(screen.getAllByTestId(/^tint-primary-/)).toHaveLength(10);
});

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255})`;
}
