import './ErrorTrigger.css';
import { useState } from 'react';

export function ErrorTrigger() {
  const [shouldThrow, setShouldThrow] = useState(false);

  if (shouldThrow) {
    throw new Error('Test Error Boundary');
  }

  return (
    <button className="error-trigger-button" type="button" onClick={() => setShouldThrow(true)}>
      Trigger test error
    </button>
  );
}
