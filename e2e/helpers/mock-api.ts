import type { Page } from '@playwright/test';
import type { CharactersResponse } from '../../src/shared/types/api.type';
import { mockCharacter, secondCharacter } from '../../src/test/fixtures';

export async function mockPaginationApi(page: Page) {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character\?.*/, async (route) => {
    const url = new URL(route.request().url());

    const currentPage = Number(url.searchParams.get('page') ?? '1');
    const name = url.searchParams.get('name') ?? '';

    const characters = [mockCharacter, secondCharacter].filter((character) =>
      character.name.toLowerCase().includes(name.toLowerCase()),
    );

    const totalPages = characters.length;

    const response: CharactersResponse = {
      info: {
        count: characters.length,
        pages: totalPages,
        next:
          currentPage < totalPages
            ? `https://rickandmortyapi.com/api/character?page=${currentPage + 1}`
            : null,
        prev:
          currentPage > 1
            ? `https://rickandmortyapi.com/api/character?page=${currentPage - 1}`
            : null,
      },
      results: characters.slice(currentPage - 1, currentPage),
    };

    await route.fulfill({
      status: 200,
      json: response,
      headers: {
        'access-control-allow-origin': '*',
      },
    });
  });
}

export async function mockCharacterDetailsApi(page: Page) {
  await page.route(/https:\/\/rickandmortyapi\.com\/api\/character\/\d+$/, async (route) => {
    const url = new URL(route.request().url());
    const id = Number(url.pathname.split('/').pop());

    const character = [mockCharacter, secondCharacter].find((character) => character.id === id);

    await route.fulfill({
      status: character ? 200 : 404,
      json: character ?? { error: 'Character not found' },
      headers: {
        'access-control-allow-origin': '*',
      },
    });
  });
}
