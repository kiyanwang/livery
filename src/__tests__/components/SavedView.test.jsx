import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

test('save, see it in Saved, survive reload, rename, delete', async () => {
  const { unmount } = render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  unmount();
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  expect(screen.getAllByTestId('saved-card')).toHaveLength(1);
  const name = screen.getByLabelText('Palette name');
  await userEvent.clear(name);
  await userEvent.type(name, 'Launch v2');
  expect(JSON.parse(localStorage.getItem('livery.saved.v1'))[0].name).toBe('Launch v2');
  await userEvent.click(screen.getByRole('button', { name: /Delete/ }));
  expect(screen.getByText(/Nothing saved yet/)).toBeInTheDocument();
});

test('a saved palette keeps its exact colours after regenerating', async () => {
  render(<App />);
  const card = screen.getAllByTestId('palette-card')[0];
  const hexes = within(card).getAllByTestId('swatch-hex').map((n) => n.textContent);
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  fireEvent.keyDown(document.body, { key: ' ' });
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  const saved = screen.getByTestId('saved-card');
  expect(within(saved).getAllByTestId('swatch-hex').map((n) => n.textContent)).toEqual(hexes);
});

test('use brief restores the brief and returns to Generate', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Hex colour'), '#FC7112');
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  await userEvent.click(screen.getByRole('button', { name: 'Save' }));
  await userEvent.click(screen.getByRole('button', { name: 'Remove #FC7112' }));
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  await userEvent.click(screen.getByRole('button', { name: 'Use brief' }));
  expect(screen.getByTestId('lock')).toHaveTextContent('#FC7112');
  expect(screen.getAllByTestId('palette-card').length).toBeGreaterThanOrEqual(4);
});

test('export opens from the top bar and with ⌘E', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Export' }));
  expect(screen.getByRole('dialog', { name: /Export/ })).toBeInTheDocument();
  await userEvent.keyboard('{Escape}');
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.keyDown(window, { key: 'e', metaKey: true });
  expect(screen.getByRole('dialog', { name: /Export/ })).toBeInTheDocument();
});

test('empty state', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('button', { name: 'Saved' }));
  expect(screen.getByText('Nothing saved yet. Press Save on any palette.')).toBeInTheDocument();
});

test('corrupt storage still renders the app', () => {
  const spy = vi.spyOn(console, 'warn').mockImplementation(() => {});
  localStorage.setItem('livery.saved.v1', 'garbage');
  render(<App />);
  expect(screen.getByText('livery')).toBeInTheDocument();
  spy.mockRestore();
});
