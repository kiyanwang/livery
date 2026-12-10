import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import ExportModal from '../components/ExportModal';
import { toDesignTokens } from '../lib/exporters';
import { loadSaved, STORAGE_KEY } from '../lib/storage';

const swatchText = () => screen.getAllByTestId('swatch-hex').map((n) => n.textContent).join();
async function addLock(hex) {
  const field = screen.getByLabelText('Hex colour');
  await userEvent.clear(field);
  await userEvent.type(field, hex);
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
}

test('space regenerates after a mouse click on a button', async () => {
  render(<App />);
  const calm = screen.getByRole('button', { name: 'calm' });
  await userEvent.click(calm);
  const before = swatchText();
  fireEvent.keyDown(calm, { key: ' ' });
  expect(swatchText()).not.toBe(before);
  expect(calm).toHaveAttribute('aria-pressed', 'true');
});

test('space on a keyboard-focused button does not regenerate', async () => {
  render(<App />);
  const calm = screen.getByRole('button', { name: 'calm' });
  fireEvent.keyDown(window, { key: 'Tab' });
  calm.focus();
  const before = swatchText();
  fireEvent.keyDown(calm, { key: ' ' });
  expect(swatchText()).toBe(before);
});

test('space does nothing while the export dialog is open', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Export' }));
  const before = screen.getByTestId('export-output').textContent;
  fireEvent.keyDown(document.body, { key: ' ' });
  expect(screen.getByTestId('export-output').textContent).toBe(before);
});

test('corrupt saved entries are repaired, not fatal', async () => {
  const colors = { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'a', name: { x: 1 }, colors }]));
  const [entry] = loadSaved();
  expect(entry.name).toBe('Untitled palette');
  expect(entry.brief).toEqual({ locks: [], moods: [], audiences: [] });
  expect(Number.isFinite(entry.seed)).toBe(true);
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  await userEvent.click(screen.getByRole('button', { name: 'Use brief' }));
  expect(screen.getAllByTestId('palette-card').length).toBeGreaterThanOrEqual(4);
});

test('design tokens keep tints as siblings of the base token', () => {
  const palette = { name: 'T', colors: { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' } };
  const j = JSON.parse(toDesignTokens(palette, { heading: 'Sora', body: 'Manrope' }));
  expect(j.color.primary.$value).toBeUndefined();
  expect(j.color.primary.base.$value).toBe('#FC7112');
  expect(j.color.primary['500'].$type).toBe('color');
});

test('each card specimen shows its contrast results', () => {
  render(<App />);
  const card = screen.getAllByTestId('palette-card')[0];
  const chips = within(card).getByTestId('specimen-contrast');
  expect(chips).toHaveTextContent(/Text\s*\d+\.\d/);
  expect(chips).toHaveTextContent(/Button\s*\d+\.\d/);
  expect(chips).toHaveTextContent(/Card\s*\d+\.\d/);
  expect(chips).toHaveTextContent(/AAA|AA|Fail/);
});

test('swatch locks are disabled once three colours are locked', async () => {
  render(<App />);
  for (const h of ['#FC7112', '#0F172A', '#14B8A6']) await addLock(h);
  const card = screen.getAllByTestId('palette-card')[0];
  within(card).getAllByRole('button', { name: /^Lock / }).forEach((b) => expect(b).toBeDisabled());
});

test('locking a secondary with nothing locked keeps the random primary', async () => {
  render(<App />);
  const card = screen.getAllByTestId('palette-card')[0];
  const [primary, secondary] = within(card).getAllByTestId('swatch-hex').map((n) => n.textContent);
  await userEvent.click(within(card).getByRole('button', { name: `Lock ${secondary}` }));
  const locks = screen.getAllByTestId('lock').map((l) => l.textContent);
  expect(locks[0]).toContain(primary);
  expect(locks[1]).toContain(secondary);
});

test('download releases its link after the click, not during it', async () => {
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() {};
  const palette = { name: 'T', colors: { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' } };
  render(<ExportModal palette={palette} fonts={{ heading: 'Sora', body: 'Manrope' }} onClose={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Download' }));
  expect(URL.revokeObjectURL).not.toHaveBeenCalled();
  await new Promise((r) => setTimeout(r, 10));
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:x');
  HTMLAnchorElement.prototype.click = orig;
});
