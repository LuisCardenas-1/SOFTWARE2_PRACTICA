import * as reportsRepo from '../../repositories/reports.repository.js';

export function getMetrics() {
  return reportsRepo.metrics();
}

export function getMatchings(days) {
  return reportsRepo.matchingsByDay(days);
}

export function getRecent(limit) {
  return reportsRepo.recentMatchings(limit);
}
