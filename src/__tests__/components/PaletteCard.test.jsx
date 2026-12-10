import { render, screen, within, fireEvent } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

async function addLock(hex) {
  const field = screen.getByLabelText('Hex colour');
  await userEvent.clear(field);
  await userEvent.type(field, hex);
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
}
const swatchText = () => screen.getAllByTestId('swatch-hex').map((n) => n.textContent).join();

test('cards render for the brief', async () => {
  render(<App />);
  await addLock('#FC7112');
  const cards = screen.getAllByTestId('palette-card');
  expect(cards.length).toBeGreaterThanOrEqual(4);
  expect(cards.length).toBeLessThanOrEqual(6);
  expect(within(cards[0]).getByText('#FC7112')).toBeInTheDocument();
  expect(within(cards[0]).getByText(/%$/)).toBeInTheDocument();
  expect(within(cards[0]).getByTestId('description').textContent.length).toBeGreaterThan(40);
});

test('harmonies tab shows six', async () => {
  render(<App />);
  await userEvent.click(screen.getByRole('tab', { name: 'Harmonies' }));
  expect(screen.getAllByTestId('palette-card')).toHaveLength(6);
});

test('space regenerates, but not while typing', async () => {
  render(<App />);
  const before = swatchText();
  await userEvent.type(screen.getByLabelText('Hex colour'), ' ');
  expect(swatchText()).toBe(before);
  fireEvent.keyDown(document.body, { key: ' ' });
  expect(swatchText()).not.toBe(before);
});

test('regenerate button regenerates', async () => {
  render(<App />);
  const before = swatchText();
  await userEvent.click(screen.getByRole('button', { name: /Regenerate/ }));
  expect(swatchText()).not.toBe(before);
});

test('shuffle changes only that card', async () => {
  render(<App />);
  await addLock('#FC7112');
  const cards = () => screen.getAllByTestId('palette-card');
  const hexes = (card) => within(card).getAllByTestId('swatch-hex').map((n) => n.textContent).join();
  const name = within(cards()[0]).getByRole('heading').textContent;
  const first = hexes(cards()[0]);
  const second = hexes(cards()[1]);
  await userEvent.click(screen.getByRole('button', { name: `Shuffle ${name}` }));
  const after = cards().find((c) => within(c).getByRole('heading').textContent === name);
  expect(hexes(after)).not.toBe(first);
  expect(cards().map(hexes)).toContain(second);
});

test('locking a swatch adds it to the brief', async () => {
  render(<App />);
  await addLock('#FC7112');
  const card = screen.getAllByTestId('palette-card')[0];
  const secondary = within(card).getAllByTestId('swatch-hex')[1].textContent;
  await userEvent.click(within(card).getByRole('button', { name: `Lock ${secondary}` }));
  expect(screen.getAllByTestId('lock').map((l) => l.textContent).join()).toContain(secondary);
});

test('clicking a swatch copies its hex', async () => {
  const writeText = vi.fn().mockResolvedValue();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  render(<App />);
  const hex = screen.getAllByTestId('swatch-hex')[0].textContent;
  await userEvent.click(screen.getAllByRole('button', { name: `Copy ${hex}` })[0]);
  expect(writeText).toHaveBeenCalledWith(hex);
});

test('selecting a card marks it selected', async () => {
  render(<App />);
  const cards = screen.getAllByTestId('palette-card');
  await userEvent.click(within(cards[1]).getByRole('heading'));
  expect(screen.getAllByTestId('palette-card')[1]).toHaveAttribute('aria-current', 'true');
});

test('offline fonts show the fallback note', () => {
  render(<App />);
  const link = document.querySelector('link[id^="font-"]');
  fireEvent(link, new Event('error'));
  expect(screen.getByText('Fonts offline — showing system fallback')).toBeInTheDocument();
});
