import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExportModal from '../../components/ExportModal';

const palette = { name: 'Confident Corporate', colors: { primary: '#FC7112', secondary: '#1E3A8A', accent: '#14B8A6', dark: '#0F172A', light: '#FDF6EC' } };
const fonts = { heading: 'Sora', body: 'Manrope' };

test('export modal switches formats and copies', async () => {
  const writeText = vi.fn().mockResolvedValue();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  render(<ExportModal palette={palette} fonts={fonts} onClose={() => {}} />);
  expect(screen.getByTestId('export-output')).toHaveTextContent('--color-primary: #FC7112;');
  await userEvent.click(screen.getByRole('tab', { name: 'Tailwind v4' }));
  expect(screen.getByTestId('export-output')).toHaveTextContent('@theme {');
  await userEvent.click(screen.getByRole('tab', { name: 'Tailwind v3' }));
  expect(screen.getByTestId('export-output')).toHaveTextContent('module.exports');
  await userEvent.click(screen.getByRole('tab', { name: 'Design tokens' }));
  expect(screen.getByTestId('export-output')).toHaveTextContent('"$type": "color"');
  await userEvent.click(screen.getByRole('button', { name: 'Copy' }));
  expect(writeText).toHaveBeenCalledWith(expect.stringContaining('"$type": "color"'));
});

test('include tints toggles the CSS scale', async () => {
  render(<ExportModal palette={palette} fonts={fonts} onClose={() => {}} />);
  expect(screen.getByTestId('export-output')).toHaveTextContent('--color-primary-500');
  await userEvent.click(screen.getByLabelText('Include tints'));
  expect(screen.getByTestId('export-output')).not.toHaveTextContent('--color-primary-500');
});

test('download uses the right filename', async () => {
  URL.createObjectURL = vi.fn(() => 'blob:x');
  URL.revokeObjectURL = vi.fn();
  const clicks = [];
  const orig = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function click() { clicks.push(this.download); };
  render(<ExportModal palette={palette} fonts={fonts} onClose={() => {}} />);
  await userEvent.click(screen.getByRole('tab', { name: 'Design tokens' }));
  await userEvent.click(screen.getByRole('button', { name: 'Download' }));
  HTMLAnchorElement.prototype.click = orig;
  expect(clicks).toEqual(['livery-confident-corporate.tokens.json']);
});

test('escape closes', async () => {
  const onClose = vi.fn();
  render(<ExportModal palette={palette} fonts={fonts} onClose={onClose} />);
  await userEvent.keyboard('{Escape}');
  expect(onClose).toHaveBeenCalled();
});
