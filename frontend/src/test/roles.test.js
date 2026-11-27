import { describe, expect, it } from 'vitest';
import { homeForRole, iniciales, NIVEL_LABELS, ROLE_LABELS } from '../services/roles.js';

describe('roles', () => {
  it('redirige a cada rol a su panel', () => {
    expect(homeForRole('ESTUDIANTE')).toBe('/estudiante');
    expect(homeForRole('DOCENTE')).toBe('/docente');
    expect(homeForRole('ADMINISTRADOR')).toBe('/admin');
    expect(homeForRole('COORDINADOR')).toBe('/admin');
  });

  it('calcula iniciales a partir del nombre', () => {
    expect(iniciales('Camilo Andres')).toBe('CA');
    expect(iniciales('Luis')).toBe('L');
    expect(iniciales('')).toBe('');
  });

  it('expone etiquetas en español', () => {
    expect(ROLE_LABELS.ESTUDIANTE).toBe('Estudiante');
    expect(NIVEL_LABELS[85]).toBe('Avanzado');
  });
});
