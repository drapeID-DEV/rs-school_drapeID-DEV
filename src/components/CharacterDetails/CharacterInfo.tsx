import type { Character } from '../../shared/types/character.type';
import './CharacterInfo.css';

interface Props {
  character: Character;
}

export function CharacterInfo({ character }: Props) {
  const { species, gender, type, origin, location, episode } = character;

  const attributes = [
    { label: 'Species', value: species },
    { label: 'Gender', value: gender },
    { label: 'Type', value: type || 'Unknown' },
    { label: 'Origin', value: origin.name },
    { label: 'Last known location', value: location.name },
    { label: 'Episodes', value: episode.length },
  ];

  return (
    <dl className="character-details-info">
      {attributes.map(({ label, value }) => (
        <div className="character-details-info-item" key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
