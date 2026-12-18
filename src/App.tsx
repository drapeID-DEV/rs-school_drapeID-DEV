import { Navigate, Route, Routes } from 'react-router';
import { RootLayout } from './components/RootLayout';
import { CharactersPage } from './pages/CharactersPage';
import { CharacterDetails } from './components/CharacterDetails';
import { AboutPage } from './pages/AboutPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { CharacterPlaceholder } from './components/CharacterPlaceholder';

export function App() {
  return (
    <Routes>
      <Route element={<RootLayout />}>
        <Route index element={<Navigate to="/characters?page=1" replace />} />
        <Route path="characters" element={<CharactersPage />}>
          <Route index element={<CharacterPlaceholder />} />
          <Route path=":id" element={<CharacterDetails />} />
        </Route>
        <Route path="about" element={<AboutPage />}></Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
