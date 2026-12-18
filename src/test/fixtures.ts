import type { Character } from '../shared/types/character.type';
import type { CharactersResponse } from '../shared/types/api.type';

export const mockCharacter: Character = {
  id: 1,
  name: 'Rick Sanchez',
  status: 'Alive',
  species: 'Human',
  type: '',
  gender: 'Male',
  origin: {
    name: 'Earth',
    url: '',
  },
  location: {
    name: 'Citadel of Ricks',
    url: '',
  },
  image: 'https://example.com/rick.jpeg',
  episode: [],
  url: 'https://rickandmortyapi.com/api/character/1',
  created: '2017-11-04T18:48:46.250Z',
};

export const secondCharacter: Character = {
  ...mockCharacter,
  id: 2,
  name: 'Morty Smith',
  image: 'https://example.com/morty.jpeg',
  url: 'https://rickandmortyapi.com/api/character/2',
};

export const mockData: CharactersResponse = {
  info: {
    count: 1,
    pages: 1,
    next: null,
    prev: null,
  },
  results: [mockCharacter],
};
