import './CharactersList.css';
import type { Character } from '../../shared/types/character.type';
import { CharacterItem } from '../CharacterItem';

interface Props {
  characters: Character[];
}

export function CharactersList({ characters }: Props) {
  return (
    <div className="characters-list">
      {characters.map((character) => (
        <CharacterItem key={character.id} character={character} />
      ))}
    </div>
  );
}
