import { calcularCompatibilidad } from '../ponderar.js';

export class AlgoritmoMatching {
  calcular() {
    throw new Error('El método calcular() debe implementarse');
  }
}

export class SimilitudPonderada extends AlgoritmoMatching {
  calcular(requisitos, perfil) {
    return calcularCompatibilidad(requisitos, perfil);
  }
}
