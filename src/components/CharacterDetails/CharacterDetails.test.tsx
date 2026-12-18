import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { CharacterDetails } from './CharacterDetails';
import { mockCharacter } from '../../test/fixtures';

describe('Character details', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('displays a loading indicator', () => {
    const pendingRequest = new Promise<Response>(() => {});

    const fetchMock = vi.fn().mockReturnValue(pendingRequest);

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/characters/1?page=2&search=rick']}>
        <Routes>
          <Route path="/characters/:id" element={<CharacterDetails />} />
        </Routes>
      </MemoryRouter>,
    );

    const indicator = screen.getByRole('status');

    expect(indicator).toHaveTextContent('Loading character details...');
  });

  it('displays character information', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(mockCharacter), {
        status: 200,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/characters/1?page=2&search=rick']}>
        <Routes>
          <Route path="/characters/:id" element={<CharacterDetails />} />
        </Routes>
      </MemoryRouter>,
    );

    expect(
      await screen.findByRole('heading', {
        name: mockCharacter.name,
        level: 3,
      }),
    ).toBeInTheDocument();

    expect(
      screen.getByRole('img', {
        name: mockCharacter.name,
      }),
    ).toHaveAttribute('src', mockCharacter.image);

    expect(screen.getByText(mockCharacter.status)).toBeInTheDocument();
    expect(screen.getByText(mockCharacter.gender)).toBeInTheDocument();

    expect(screen.queryByText('Loading character details...')).not.toBeInTheDocument();
  });

  it('displays an error message when the request fails', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ error: 'Character not found' }), {
        status: 404,
      }),
    );

    vi.stubGlobal('fetch', fetchMock);

    render(
      <MemoryRouter initialEntries={['/characters/99999?page=2&search=rick']}>
        <Routes>
          <Route path="/characters/:id" element={<CharacterDetails />} />
        </Routes>
      </MemoryRouter>,
    );

    const error = await screen.findByRole('alert');

    expect(error).toHaveTextContent('Character not found');

    expect(screen.queryByText('Loading character details...')).not.toBeInTheDocument();

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});
