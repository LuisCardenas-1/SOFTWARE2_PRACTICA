function escapar(valor) {
  const texto = valor === null || valor === undefined ? '' : String(valor);
  return `"${texto.replace(/"/g, '""')}"`;
}

export function descargarCsv(nombre, filas, columnas) {
  const encabezado = columnas.map((c) => escapar(c.header)).join(',');
  const cuerpo = filas.map((fila) =>
    columnas
      .map((c) => escapar(c.get ? c.get(fila) : fila[c.key]))
      .join(',')
  );
  const contenido = '\uFEFF' + [encabezado, ...cuerpo].join('\n');
  const blob = new Blob([contenido], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  document.body.appendChild(enlace);
  enlace.click();
  document.body.removeChild(enlace);
  URL.revokeObjectURL(url);
}
