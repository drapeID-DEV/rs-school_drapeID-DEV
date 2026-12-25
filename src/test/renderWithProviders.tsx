import type { ReactElement } from 'react';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { setupStore } from '../store/store';
import { ThemeProvider } from '../providers/ThemeProvider';

export function renderWithProviders(ui: ReactElement) {
  const store = setupStore();

  const result = render(
    <Provider store={store}>
      <ThemeProvider>{ui}</ThemeProvider>
    </Provider>,
  );

  return {
    ...result,
    store,
  };
}
