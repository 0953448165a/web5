// Точка входу каталогу: лише знаходить елементи, реєструє обробники
// та викликає функції інших модулів.

import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';
import { countFavorites, createCatalogClickHandler } from './actions.js';
import { formatFavorites } from './format.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');
const counter = requireElement('#favorites-count');

renderCatalog(list, breeds, template, window.location.href);

list.addEventListener('click', createCatalogClickHandler({
  onFavoriteChange: (catalog) => {
    counter.textContent = formatFavorites(countFavorites(catalog));
  },
}));
