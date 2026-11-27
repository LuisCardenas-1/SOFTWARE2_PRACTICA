import { calcularCompatibilidad, generarRanking, SimilitudPonderada } from '../modules/matching/index.js';

const proyecto = [
  { idCompetencia: 1, peso: 'OBLIGATORIO' },
  { idCompetencia: 2, peso: 'DESEABLE' }
];

describe('Matching — casos MT', () => {
  test('MT-01 Node obligatorio + React deseable', () => {
    const perfil = new Map([
      [1, 85],
      [2, 40]
    ]);
    expect(calcularCompatibilidad(proyecto, perfil)).toBe(66.47);
  });

  test('MT-02 falta la obligatoria pero el resto está bajo el tope', () => {
    const perfil = new Map([[2, 40]]);
    expect(calcularCompatibilidad(proyecto, perfil)).toBe(16.47);
  });

  test('MT-03 estudiante con 100 en todo lo requerido', () => {
    const perfil = new Map([
      [1, 100],
      [2, 100]
    ]);
    expect(calcularCompatibilidad(proyecto, perfil)).toBe(100);
  });

  test('MT-04 proyecto sin requisitos lanza PERFIL_INCOMPLETO', () => {
    expect(() => calcularCompatibilidad([], new Map([[1, 100]]))).toThrow(
      expect.objectContaining({ code: 'PERFIL_INCOMPLETO' })
    );
  });

  test('MT-04b estudiante sin competencias lanza PERFIL_INCOMPLETO', () => {
    expect(() => calcularCompatibilidad(proyecto, new Map())).toThrow(
      expect.objectContaining({ code: 'PERFIL_INCOMPLETO' })
    );
  });

  test('MT-05 ranking descendente', () => {
    const ranking = generarRanking([
      { id: 'a', puntaje: 40, fechaRegistro: '2024-01-01' },
      { id: 'b', puntaje: 90, fechaRegistro: '2024-02-01' },
      { id: 'c', puntaje: 70, fechaRegistro: '2024-03-01' }
    ]);
    expect(ranking.map((r) => r.id)).toEqual(['b', 'c', 'a']);
  });

  test('MT-06 obligatoria ausente con resto alto se limita a 50', () => {
    const requisitos = [
      { idCompetencia: 1, peso: 'OBLIGATORIO' },
      { idCompetencia: 2, peso: 'DESEABLE' },
      { idCompetencia: 3, peso: 'OPCIONAL' }
    ];
    const perfil = new Map([
      [2, 100],
      [3, 100]
    ]);
    expect(calcularCompatibilidad(requisitos, perfil)).toBe(50);
  });

  test('La estrategia SimilitudPonderada produce el mismo resultado', () => {
    const estrategia = new SimilitudPonderada();
    const perfil = new Map([
      [1, 85],
      [2, 40]
    ]);
    expect(estrategia.calcular(proyecto, perfil)).toBe(66.47);
  });

  test('El resultado siempre está entre 0 y 100', () => {
    const perfil = new Map([
      [1, 100],
      [2, 100]
    ]);
    const valor = calcularCompatibilidad(proyecto, perfil);
    expect(valor).toBeGreaterThanOrEqual(0);
    expect(valor).toBeLessThanOrEqual(100);
  });
});
