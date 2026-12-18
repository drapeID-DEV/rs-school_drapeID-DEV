import { Link, useParams, useSearchParams } from 'react-router';
import { useCharacter } from '../../hooks/useCharacter';
import { CharacterProfile } from './CharacterProfile';
import { CharacterInfo } from './CharacterInfo';
import './CharacterDetails.css';

export function CharacterDetails() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { character, isLoading, error } = useCharacter(Number(id));

  return (
    <div className="character-details">
      <div className="character-details-header">
        <h2 className="character-details-title">Character details</h2>
        <Link
          className="character-details-close"
          to={{
            pathname: '/characters',
            search: searchParams.toString(),
          }}
          aria-label="Close character details"
        >
          &times;
        </Link>
      </div>

      {isLoading && <output className="loading-message">Loading character details...</output>}

      {!isLoading && error && (
        <p className="error-message" role="alert">
          {error}
        </p>
      )}

      {!isLoading && !error && character && (
        <>
          <CharacterProfile character={character} />
          <CharacterInfo character={character} />
        </>
      )}
    </div>
  );
}
