INSERT INTO competencia (nombre, categoria, descripcion) VALUES
  ('Python', 'Programación', 'Lenguaje de programación de propósito general'),
  ('Java', 'Programación', 'Lenguaje orientado a objetos de la JVM'),
  ('JavaScript', 'Programación', 'Lenguaje de programación para web y servidores'),
  ('React', 'Desarrollo web', 'Biblioteca para construir interfaces de usuario'),
  ('Node.js', 'Desarrollo web', 'Entorno de ejecución de JavaScript en servidor'),
  ('Bases de datos SQL', 'Datos', 'Modelado y consulta de bases de datos relacionales'),
  ('PostgreSQL', 'Datos', 'Motor de base de datos relacional avanzado'),
  ('MongoDB', 'Datos', 'Base de datos NoSQL orientada a documentos'),
  ('Docker', 'Infraestructura', 'Contenedores para empaquetar y desplegar aplicaciones'),
  ('Git', 'Herramientas', 'Control de versiones distribuido'),
  ('Machine Learning', 'Ciencia de datos', 'Modelos de aprendizaje automático'),
  ('Ciberseguridad', 'Seguridad', 'Protección de sistemas y redes'),
  ('Redes', 'Infraestructura', 'Fundamentos de redes de computadores'),
  ('DevOps', 'Infraestructura', 'Prácticas de integración y despliegue continuo'),
  ('CI/CD', 'Infraestructura', 'Automatización de integración y entrega continua'),
  ('Pruebas de software', 'Ingeniería de software', 'Diseño y automatización de pruebas'),
  ('IoT', 'Infraestructura', 'Internet de las cosas'),
  ('Sistemas Operativos', 'Infraestructura', 'Conceptos de sistemas operativos'),
  ('UML', 'Ingeniería de software', 'Modelado de software con UML'),
  ('Scrum', 'Ingeniería de software', 'Marco ágil de gestión de proyectos'),
  ('Linux', 'Infraestructura', 'Administración de sistemas GNU/Linux'),
  ('API REST', 'Desarrollo web', 'Diseño e implementación de servicios REST'),
  ('Estadística', 'Ciencia de datos', 'Análisis estadístico de datos'),
  ('Visión por computador', 'Ciencia de datos', 'Procesamiento de imágenes y video'),
  ('Procesamiento de lenguaje natural', 'Ciencia de datos', 'Análisis de lenguaje humano por computadora')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO interes (nombre) VALUES
  ('Inteligencia Artificial'),
  ('Redes'),
  ('Sistemas Operativos'),
  ('IoT'),
  ('Ciberseguridad'),
  ('Ingeniería de Software'),
  ('Ciencia de Datos')
ON CONFLICT (nombre) DO NOTHING;
