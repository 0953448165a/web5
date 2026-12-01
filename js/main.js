// Точка входу каталогу: лише знаходить елементи, реєструє обробники
// та викликає функції інших модулів.

import { breeds } from './data.js';
import { requireElement } from './dom.js';
import { renderCatalog } from './catalog.js';

const list = requireElement('#catalog-list');
const template = requireElement('#card-template');

renderCatalog(list, breeds, template, window.location.href);
