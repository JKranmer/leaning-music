import { describe, it, expect } from 'vitest';
import router from '../index.js';

describe('router', () => {
  it('não tem mais a rota /about', () => {
    expect(router.hasRoute('about')).toBe(false);
  });

  it('as telas de jogo são carregadas sob demanda', () => {
    const routes = router.getRoutes();
    for (const name of ['chords', 'sequency_notes']) {
      const route = routes.find(r => r.name === name);
      expect(typeof route?.components?.default).toBe('function');
    }
  });

  it('rota desconhecida volta para a Home', async () => {
    await router.push('/qualquer-coisa');
    expect(router.currentRoute.value.name).toBe('home');
  });
});
