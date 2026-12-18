import { render, screen } from '@testing-library/react';
import { App } from './App';
import { MemoryRouter } from 'react-router';
import { mockData } from './test/fixtures';

// Smoke test — proves the Vitest + RTL + jsdom + jest-dom setup works.
// Replace / expand with real behavior tests as you build the app (see TASK.md, Feature 8).
describe('App', () => {
  it('renders the Characters page on initial navigation', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockData), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/']}>
        <App />
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', {
        name: 'Characters',
        level: 1,
      }),
    ).toBeInTheDocument();

    await screen.findByRole('heading', {
      name: mockData.results[0].name,
    });
  });
});
