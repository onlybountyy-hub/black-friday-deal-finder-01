// Deal finder app: hash routes, live search, filters and sort — all client-side,
// no network after the first load.
//
//   #/              the deal list (search + category chips + store/discount/sort)
//   #/compare       same product at two stores
//   #/deal/<id>     one deal, with every checked fact
//
// window.__shotReady is false while a page renders and true once it is on screen,
// so a screenshot script knows when to capture.

import { deals } from './data.js';
import { comparePage, detailPage, listPage, missingPage } from './views.js';

const app = document.getElementById('app');

const state = { query: '', category: 'All', store: 'All', minOff: 0, sort: 'best' };

function renderList() {
  app.innerHTML = listPage(state);
  document.title = 'Black Friday Deal Finder — 46 real deals, checked 27 Nov 2026';
  const q = app.querySelector('#q');
  q.addEventListener('input', () => {
    state.query = q.value;
    rerenderGrid();
  });
  app.querySelector('#store').addEventListener('change', (e) => {
    state.store = e.target.value;
    render();
  });
  app.querySelector('#minoff').addEventListener('change', (e) => {
    state.minOff = Number(e.target.value);
    render();
  });
  app.querySelector('#sort').addEventListener('change', (e) => {
    state.sort = e.target.value;
    render();
  });
  app.querySelectorAll('.chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      state.category = chip.dataset.cat;
      render();
    });
  });
}

function rerenderGrid() {
  // Typing in search re-renders only the grid + count, so focus stays in the box.
  const full = listPage(state);
  const tmp = document.createElement('div');
  tmp.innerHTML = full;
  app.querySelector('.grid').outerHTML = tmp.querySelector('.grid').outerHTML;
  app.querySelector('.count').textContent = tmp.querySelector('.count').textContent;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (location.hash === '#/compare') {
    document.title = 'Compare the same product at 2 stores | Black Friday Deal Finder';
    app.innerHTML = comparePage();
  } else if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : 'Not found'} | Black Friday Deal Finder`;
    app.innerHTML = found ? detailPage(found) : missingPage();
  } else {
    renderList();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener('hashchange', render);
render();
