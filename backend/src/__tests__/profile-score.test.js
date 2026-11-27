import { calcularPorcentajePerfil } from '../modules/profiles/score.js';

describe('Porcentaje de perfil', () => {
  test('perfil completo con 5 competencias e intereses = 100', () => {
    expect(
      calcularPorcentajePerfil({
        nombre: 'Ana',
        programa: 'Ingeniería de Sistemas',
        semestre: 5,
        competenciasCount: 5,
        interesesCount: 2
      })
    ).toBe(100);
  });

  test('sin datos básicos ni intereses solo cuenta competencias', () => {
    expect(calcularPorcentajePerfil({ competenciasCount: 3 })).toBe(30);
  });

  test('datos básicos sin competencias ni intereses = 30', () => {
    expect(
      calcularPorcentajePerfil({
        nombre: 'Ana',
        programa: 'Ingeniería',
        semestre: 5,
        competenciasCount: 0,
        interesesCount: 0
      })
    ).toBe(30);
  });

  test('las competencias por encima de 5 no aumentan el puntaje', () => {
    expect(
      calcularPorcentajePerfil({
        nombre: 'Ana',
        programa: 'Ingeniería',
        semestre: 5,
        competenciasCount: 9,
        interesesCount: 1
      })
    ).toBe(100);
  });
});
