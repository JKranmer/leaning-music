import { describe, it, expect } from 'vitest';
import router from '../index.js';

describe('router', () => {
  it('não tem mais a rota /about em inglês; a página Sobre fica em /sobre', () => {
    expect(router.hasRoute('about')).toBe(false);
    expect(router.resolve('/sobre').name).toBe('sobre');
  });

  it('as telas de jogo e a página Sobre são carregadas sob demanda', () => {
    const routes = router.getRoutes();
    for (const name of ['chords', 'sequency_notes', 'sobre']) {
      const route = routes.find(r => r.name === name);
      expect(typeof route?.components?.default).toBe('function');
    }
  });

  it('rota desconhecida volta para a Home', async () => {
    await router.push('/qualquer-coisa');
    expect(router.currentRoute.value.name).toBe('home');
  });
});
