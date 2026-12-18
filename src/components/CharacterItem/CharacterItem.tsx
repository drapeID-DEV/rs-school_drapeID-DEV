import { Link, useSearchParams } from 'react-router';
import type { Character } from '../../shared/types/character.type';
import { CharacterStatusBadge } from '../CharacterStatusBadge';
import './CharacterItem.css';

interface Props {
  character: Character;
}

export function CharacterItem({ character }: Props) {
  const [searchParams] = useSearchParams();
  const { id, name, image, species, status } = character;

  return (
    <article className="character-item">
      <img className="character-item-image" src={image} alt={name} loading="lazy" />

      <div className="character-item-content">
        <h2 className="character-item-name">{name}</h2>
        <p className="character-item-species">{species}</p>
        <CharacterStatusBadge status={status} />

        <Link
          className="character-item-details-button"
          to={{
            pathname: `/characters/${id}`,
            search: searchParams.toString(),
          }}
        >
          View details
        </Link>
      </div>
    </article>
  );
}
