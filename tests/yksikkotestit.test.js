import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  loadTasks,
  saveTasks,
  generateId,
  escapeHtml,
  statusLabel,
  sortTasks,
  createTask,
  updateTask,
  toggleTaskCompletion,
} from '../public/taskStore.js';

const task = (overrides) => ({
  priority: 'medium',
  status: 'todo',
  completed: false,
  createdAt: 1000,
  ...overrides,
});

beforeEach(() => {
  let saved = null; //beforeEach-rakenne tässä testifilussa Clauden jeesimä!
  vi.stubGlobal('localStorage', {
    getItem: () => saved,
    setItem: (key, value) => {
      saved = value;
    },
  });
});

describe('taskStore', () => {
  it('vastaa käytännössä koko sivun logiikasta', () => {
    expect(loadTasks()).toEqual([]);
    saveTasks([task()]); //pyöräytetään taskit localstorageen ja katsotaan että ne edelleen näkyy sivulla
    expect(loadTasks()).toEqual([task()]);
  });

  it('escape HTML-testi', () => {
    //tähän tarvitsi hieman AI jelppiä, jotta toBe:ssä on merkit oikein :D
    expect(escapeHtml(`&<>"'`)).toBe('&amp;&lt;&gt;&quot;&#039;');
  });

  it('palauttaa statuksen nimen', () => {
    expect(statusLabel('todo')).toBe('To do');
    /*kun sieltä nyt stauslabel funktio löytyy,
     niin kokeillaan että se palauttaa mätsäävän nimen kans.*/
  });

  it('luodaan neljä taskia ja annetaan niille erilaisia arvoja, joiden avulla helppo kokeilla järjestämistä', () => {
    const valmis = task({ completed: true });
    const low = task({ priority: 'low' });
    const vanha = task({ priority: 'high', createdAt: 1 });
    const uusi = task({ priority: 'high', createdAt: 2 });
    expect(sortTasks([valmis, low, vanha, uusi])).toEqual([
      uusi,
      vanha,
      low,
      valmis,
    ]);
    /* itse muunneltu järjestys, 
      jossa tulee kaikki lajitteluun 
      liittyvät kohdat ilmi edes jollain tapaa.*/
  });

  it('taskin luonti', () => {
    expect(createTask({ status: 'done' }, 5000)).toMatchObject({
      completed: true,
      createdAt: 5000,
    });
  });

  it('taskin päivittely', () => {
    expect(updateTask(task(), { status: 'done' }, 2000)).toMatchObject({
      completed: true,
      createdAt: 1000,
      updatedAt: 2000,
    });
  });

  it('vaihdetaan taskin tilaa (tehdystä keskeneräiseksi)', () => {
    const on = toggleTaskCompletion(task(), 2000);
    expect(on).toMatchObject({ completed: true, status: 'done' });
    expect(toggleTaskCompletion(on, 3000)).toMatchObject({
      completed: false,
      status: 'todo',
    });
  });
});
