import type { Character } from '../../shared/types/character.type';
import { CharacterStatusBadge } from '../CharacterStatusBadge';

import './CharacterProfile.css';

interface Props {
  character: Character;
}

export function CharacterProfile({ character }: Props) {
  const { image, name, species, status } = character;

  return (
    <div className="character-details-profile">
      <img className="character-details-image" src={image} alt={name} />
      <div className="character-details-profile-info">
        <h3 className="character-details-name">{name}</h3>
        <CharacterStatusBadge status={status} />
        <p className="character-details-species">{species}</p>
      </div>
    </div>
  );
}
