import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../../App';

test('adds a messy hex as a lock', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Hex colour'), ' fc7112 ');
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  const lock = screen.getByTestId('lock');
  expect(lock).toHaveTextContent('#FC7112');
  expect(lock).toHaveTextContent('Primary');
});

test('rejects invalid, duplicate and fourth locks', async () => {
  render(<App />);
  const field = screen.getByLabelText('Hex colour');
  const add = screen.getByRole('button', { name: 'Add' });
  await userEvent.type(field, 'orange');
  await userEvent.click(add);
  expect(screen.getByRole('alert')).toHaveTextContent(/hex/i);
  for (const h of ['#FC7112', '#FC7112', '#0F172A', '#14B8A6', '#F43F5E']) {
    await userEvent.clear(field);
    await userEvent.type(field, h);
    await userEvent.click(add);
  }
  expect(screen.getAllByTestId('lock')).toHaveLength(3);
});

test('removing and reordering locks changes the primary', async () => {
  render(<App />);
  const field = screen.getByLabelText('Hex colour');
  for (const h of ['#FC7112', '#0F172A']) {
    await userEvent.clear(field);
    await userEvent.type(field, h);
    await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  }
  await userEvent.click(screen.getByRole('button', { name: 'Move #0F172A up' }));
  expect(screen.getAllByTestId('lock')[0]).toHaveTextContent('#0F172A');
  await userEvent.click(screen.getByRole('button', { name: 'Remove #0F172A' }));
  expect(screen.getAllByTestId('lock')).toHaveLength(1);
  expect(screen.getAllByTestId('lock')[0]).toHaveTextContent('#FC7112');
});

test('with no locks the random primary can be locked', async () => {
  render(<App />);
  expect(screen.queryAllByTestId('lock')).toHaveLength(0);
  await userEvent.click(screen.getByRole('button', { name: 'Lock it' }));
  expect(screen.getAllByTestId('lock')).toHaveLength(1);
});

test('toggling a mood marks it pressed and updates the URL', async () => {
  render(<App />);
  const b = screen.getByRole('button', { name: 'energetic' });
  await userEvent.click(b);
  expect(b).toHaveAttribute('aria-pressed', 'true');
  expect(window.location.hash).toContain('m=energetic');
});

test('a valid hash restores the brief', () => {
  window.location.hash = '#v1;l=FC7112;m=calm;s=42';
  render(<App />);
  expect(screen.getByTestId('lock')).toHaveTextContent('#FC7112');
  expect(screen.getByRole('button', { name: 'calm' })).toHaveAttribute('aria-pressed', 'true');
});

test('malformed hash loads defaults', () => {
  window.location.hash = '#v1;l=ZZZ;s=abc';
  render(<App />);
  expect(screen.getByRole('region', { name: 'Brief' })).toBeInTheDocument();
  expect(screen.queryAllByTestId('lock')).toHaveLength(0);
});

test('Random clears locks', async () => {
  render(<App />);
  await userEvent.type(screen.getByLabelText('Hex colour'), '#FC7112');
  await userEvent.click(screen.getByRole('button', { name: 'Add' }));
  await userEvent.click(screen.getByRole('button', { name: 'Random' }));
  expect(screen.queryAllByTestId('lock')).toHaveLength(0);
});
