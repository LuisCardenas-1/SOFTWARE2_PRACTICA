import * as catalogRepo from '../../repositories/catalog.repository.js';

export function listCompetencias(q) {
  return catalogRepo.listCompetencias({ q, onlyActive: true });
}

export function listIntereses() {
  return catalogRepo.listIntereses();
}
