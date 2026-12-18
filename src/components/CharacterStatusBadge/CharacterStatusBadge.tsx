import type { CharacterStatus } from '../../shared/types/character.type';
import './CharacterStatusBadge.css';

interface Props {
  status: CharacterStatus;
}

export function CharacterStatusBadge({ status }: Props) {
  return (
    <div className="character-status-badge">
      <span className={`character-status-dot ${status.toLowerCase()}`} aria-hidden="true" />
      <span>{status}</span>
    </div>
  );
}
