function tiempo(valor) {
  if (!valor) return 0;
  const t = new Date(valor).getTime();
  return Number.isNaN(t) ? 0 : t;
}

export function generarRanking(resultados) {
  return [...resultados].sort((a, b) => {
    if (b.puntaje !== a.puntaje) return b.puntaje - a.puntaje;
    return tiempo(a.fechaRegistro) - tiempo(b.fechaRegistro);
  });
}
