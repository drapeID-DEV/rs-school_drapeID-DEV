import { render, screen } from '@testing-library/react';
import { App } from './App';
import { Provider } from 'react-redux';
import { ThemeProvider } from './providers/ThemeProvider';
import { setupStore } from './store/store';

describe('App', () => {
  it('renders the application header', () => {
    render(
      <Provider store={setupStore()}>
        <ThemeProvider>
          <App />
        </ThemeProvider>
      </Provider>,
    );

    expect(screen.getByRole('banner')).toBeInTheDocument();

    expect(screen.getByRole('link', { name: /minishop/i })).toBeInTheDocument();
  });
});
