import { render, screen, within, act, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';
import ExportModal from '../components/ExportModal';
import { decodeHash } from '../lib/urlState';
import { colorName } from '../lib/names';
import { loadSaved, writeSaved, STORAGE_KEY } from '../lib/storage';

const colors = { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' };

// 1
test('opening a livery link in the same tab loads it', () => {
  render(<App />);
  act(() => {
    window.history.replaceState(null, '', '#v1;l=0F766E;m=calm;s=77');
    window.dispatchEvent(new HashChangeEvent('hashchange'));
  });
  expect(screen.getByTestId('lock')).toHaveTextContent('#0F766E');
  expect(screen.getByRole('button', { name: 'calm' })).toHaveAttribute('aria-pressed', 'true');
});

// 2
test('damaged saved entries survive the next save', () => {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const good = { id: 'g', name: 'Good', colors };
  const broken = { id: 'b', name: 'Broken', colors: { primary: 'not a colour' } };
  localStorage.setItem(STORAGE_KEY, JSON.stringify([good, broken]));
  const list = loadSaved();
  expect(list.map((e) => e.id)).toEqual(['g']);
  writeSaved(list);
  expect(JSON.parse(localStorage.getItem(STORAGE_KEY)).map((e) => e.id)).toEqual(['g', 'b']);
  spy.mockRestore();
});

test('lowercase hex in a saved entry is repaired, not dropped', () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([{ id: 'l', name: 'L', colors: { ...colors, primary: '#fc7112' } }]));
  expect(loadSaved()[0].colors.primary).toBe('#FC7112');
});

// 3
test('a failed swatch copy says so', async () => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
  render(<App />);
  const hex = screen.getAllByTestId('swatch-hex')[0].textContent;
  await userEvent.click(screen.getAllByRole('button', { name: `Copy ${hex}` })[0]);
  expect(await screen.findByText('Copy failed')).toBeInTheDocument();
  expect(screen.queryByText('Copied')).toBeNull();
});

test('a failed export copy says so', async () => {
  Object.defineProperty(navigator, 'clipboard', { value: { writeText: vi.fn().mockRejectedValue(new Error('denied')) }, configurable: true });
  render(<ExportModal palette={{ name: 'T', colors }} fonts={{ heading: 'Sora', body: 'Manrope' }} onClose={() => {}} />);
  fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
  expect(await screen.findByRole('button', { name: 'Copy failed' })).toBeInTheDocument();
});

// 4
test('the saved view previews the saved palette and its description', async () => {
  render(<App />);
  const description = within(screen.getAllByTestId('palette-card')[0]).getByTestId('description').textContent;
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  const inspector = screen.getByRole('region', { name: 'Inspector' });
  expect(within(inspector).getByText(description)).toBeInTheDocument();
  expect(within(inspector).getByTestId('specimen-contrast')).toBeInTheDocument();
  const heading = within(inspector).getByLabelText('Sample heading');
  await userEvent.clear(heading);
  await userEvent.type(heading, 'Preview me');
  expect(within(inspector).getByText('Preview me', { selector: '.specimen-h' })).toBeInTheDocument();
});

// 6
test('links re-encoded by chat apps still load', () => {
  expect(decodeHash('#v1%3Bl%3DFC7112%2C0F172A%3Bm%3Dcalm%3Bs%3D5')).toEqual({
    brief: { locks: ['#FC7112', '#0F172A'], moods: ['calm'], audiences: [] }, seed: 5,
  });
  expect(decodeHash('#v1%3Bs%3D%E0%A4%A')).toBeNull();
});

// 7
test('light reds and oranges get friendlier names', () => {
  expect(colorName('#EB8CA3')).toMatch(/pink/);
  expect(colorName('#FBCFE8')).toMatch(/pink/);
  expect(colorName('#FFB38A')).toMatch(/peach/);
  expect(colorName('#FC7112')).toBe('vivid orange');
  expect(colorName('#DC2626')).toMatch(/red/);
});
