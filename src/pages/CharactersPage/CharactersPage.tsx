import { Outlet, useSearchParams } from 'react-router';
import './CharactersPage.css';
import { SearchBar } from '../../components/SearchBar';
import { useCharacters } from '../../hooks/useCharacters';
import { CharactersList } from '../../components/CharactersList';
import { Pagination } from '../../components/Pagination';
import { useEffect } from 'react';

export function CharactersPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;
  const search = searchParams.get('search') ?? '';

  const { characters, pagination, isLoading, error } = useCharacters({
    page,
    search,
  });

  useEffect(() => {
    if (searchParams.get('page') !== String(page)) {
      const params = new URLSearchParams(searchParams);

      params.set('page', String(page));

      setSearchParams(params, { replace: true });
    }
  }, [page, searchParams, setSearchParams]);

  const handleSearch = (value: string) => {
    const params = new URLSearchParams(searchParams);

    params.set('page', '1');

    if (value) {
      params.set('search', value);
    } else {
      params.delete('search');
    }

    setSearchParams(params);
  };

  const handlePageChange = (nextPage: number) => {
    if (
      !pagination ||
      !Number.isInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > pagination.pages ||
      nextPage === page
    ) {
      return;
    }

    const params = new URLSearchParams(searchParams);

    params.set('page', nextPage.toString());

    setSearchParams(params);
  };

  const renderCharacters = () => {
    if (isLoading) {
      return <p className="loading-message">Loading characters...</p>;
    }

    if (error) {
      return (
        <p className="error-message" role="alert">
          {error}
        </p>
      );
    }

    return <CharactersList characters={characters} />;
  };

  return (
    <div className="characters-page">
      <h1 className="characters-page-title">Characters</h1>
      <div className="characters-page-content">
        <section className="characters-list-panel">
          <SearchBar key={search} search={search} onSearch={handleSearch} />
          {renderCharacters()}
          {!isLoading && !error && pagination && pagination.pages > 1 && (
            <Pagination
              currentPage={page}
              totalPages={pagination.pages}
              onPageChange={handlePageChange}
            />
          )}
        </section>
        <section className="character-details-panel" aria-label="Character details">
          <Outlet />
        </section>
      </div>
    </div>
  );
}
