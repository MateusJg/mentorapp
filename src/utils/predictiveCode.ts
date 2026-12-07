/**
 * Predictive Code Suggestion Engine (Sensei Copilot)
 * Provides instant, context-aware line-by-line predictive code completions
 * across HTML, CSS, JavaScript, TypeScript, Python, and SQL.
 */

export interface PredictiveSuggestion {
  line: number;
  col: number;
  prefix: string;
  completion: string;
  fullSuggestion: string;
  label: string;
  description: string;
  source: 'syntax' | 'milestone' | 'semantic' | 'ai';
  multiLine?: boolean;
}

interface PredictParams {
  code: string;
  cursorIndex: number;
  language: string;
  milestoneTasks?: string[];
  pendingRequirements?: string[];
}

/**
 * Calculates current line number and column from full code string and cursor index
 */
export function getCursorCoordinates(code: string, cursorIndex: number): {
  lineNumber: number;
  colIndex: number;
  lineText: string;
  linePrefix: string;
  lineSuffix: string;
  lines: string[];
} {
  const safeIndex = Math.max(0, Math.min(code.length, cursorIndex));
  const beforeCursor = code.slice(0, safeIndex);
  const lines = code.split('\n');
  const lineBreaks = beforeCursor.split('\n');
  const lineNumber = lineBreaks.length; // 1-based
  const currentLine = lines[lineNumber - 1] ?? '';
  const colIndex = lineBreaks[lineBreaks.length - 1].length;
  const linePrefix = currentLine.slice(0, colIndex);
  const lineSuffix = currentLine.slice(colIndex);

  return {
    lineNumber,
    colIndex,
    lineText: currentLine,
    linePrefix,
    lineSuffix,
    lines,
  };
}

/**
 * Predicts the next code snippet for the active line based on language syntax,
 * context, and pending milestone requirements.
 */
export function getInstantPredictiveSuggestion(params: PredictParams): PredictiveSuggestion | null {
  const { code, cursorIndex, language, milestoneTasks = [], pendingRequirements = [] } = params;
  const { lineNumber, colIndex, lineText, linePrefix, lineSuffix, lines } = getCursorCoordinates(
    code,
    cursorIndex
  );

  const lang = (language || 'html').toLowerCase();
  const trimmedPrefix = linePrefix.trim();
  const indentMatch = linePrefix.match(/^(\s*)/);
  const indent = indentMatch ? indentMatch[1] : '';

  // 1. Check if the line has a specific pending requirement or milestone task to predict
  const allPending = [...pendingRequirements, ...milestoneTasks];
  
  // 2. Language-Specific Predictive Completions
  if (lang.includes('html') || lines.some((l) => l.includes('<!DOCTYPE') || l.includes('<html'))) {
    const htmlSugg = predictHtml(linePrefix, trimmedPrefix, lineSuffix, lines, lineNumber, allPending);
    if (htmlSugg) {
      return {
        line: lineNumber,
        col: colIndex,
        prefix: linePrefix,
        completion: htmlSugg.completion,
        fullSuggestion: linePrefix + htmlSugg.completion + lineSuffix,
        label: htmlSugg.label,
        description: htmlSugg.description,
        source: htmlSugg.source,
        multiLine: htmlSugg.completion.includes('\n'),
      };
    }
  } else if (lang.includes('css')) {
    const cssSugg = predictCss(linePrefix, trimmedPrefix, lineSuffix, lines, lineNumber);
    if (cssSugg) {
      return {
        line: lineNumber,
        col: colIndex,
        prefix: linePrefix,
        completion: cssSugg.completion,
        fullSuggestion: linePrefix + cssSugg.completion + lineSuffix,
        label: cssSugg.label,
        description: cssSugg.description,
        source: cssSugg.source,
        multiLine: cssSugg.completion.includes('\n'),
      };
    }
  } else if (lang.includes('javascript') || lang.includes('typescript') || lang.includes('js') || lang.includes('ts')) {
    const jsSugg = predictJsTs(linePrefix, trimmedPrefix, lineSuffix, lines, lineNumber, allPending);
    if (jsSugg) {
      return {
        line: lineNumber,
        col: colIndex,
        prefix: linePrefix,
        completion: jsSugg.completion,
        fullSuggestion: linePrefix + jsSugg.completion + lineSuffix,
        label: jsSugg.label,
        description: jsSugg.description,
        source: jsSugg.source,
        multiLine: jsSugg.completion.includes('\n'),
      };
    }
  } else if (lang.includes('python') || lang.includes('py')) {
    const pySugg = predictPython(linePrefix, trimmedPrefix, lineSuffix, lines, lineNumber, allPending);
    if (pySugg) {
      return {
        line: lineNumber,
        col: colIndex,
        prefix: linePrefix,
        completion: pySugg.completion,
        fullSuggestion: linePrefix + pySugg.completion + lineSuffix,
        label: pySugg.label,
        description: pySugg.description,
        source: pySugg.source,
        multiLine: pySugg.completion.includes('\n'),
      };
    }
  } else if (lang.includes('sql')) {
    const sqlSugg = predictSql(linePrefix, trimmedPrefix, lineSuffix, lines, lineNumber, allPending);
    if (sqlSugg) {
      return {
        line: lineNumber,
        col: colIndex,
        prefix: linePrefix,
        completion: sqlSugg.completion,
        fullSuggestion: linePrefix + sqlSugg.completion + lineSuffix,
        label: sqlSugg.label,
        description: sqlSugg.description,
        source: sqlSugg.source,
        multiLine: sqlSugg.completion.includes('\n'),
      };
    }
  }

  // 3. Fallback: If line is completely empty, predict the next pending task or generic comment
  if (!trimmedPrefix && allPending.length > 0) {
    const firstPending = allPending[0];
    const clean = firstPending.replace(/^Falta implementar:\s*/i, '').replace(/^Requisito.*:\s*/i, '');
    return {
      line: lineNumber,
      col: colIndex,
      prefix: linePrefix,
      completion: `<!-- Implementar: ${clean} -->`,
      fullSuggestion: linePrefix + `<!-- Implementar: ${clean} -->`,
      label: 'Hito Pendiente',
      description: `Siguiente requisito del hito: "${clean}"`,
      source: 'milestone',
      multiLine: false,
    };
  }

  return null;
}

// ==========================================
// HTML PREDICTION ENGINE
// ==========================================
function predictHtml(
  prefix: string,
  trimmed: string,
  suffix: string,
  lines: string[],
  lineNum: number,
  allPending: string[]
): { completion: string; label: string; description: string; source: 'syntax' | 'milestone' | 'semantic' } | null {
  const codeBefore = lines.slice(0, lineNum).join('\n').toLowerCase();

  // If typing DOCTYPE or root
  if (trimmed === '<!' || trimmed === '<!d' || trimmed === '<!do' || trimmed === '<!doc') {
    return {
      completion: 'DOCTYPE html>',
      label: 'Estándar HTML5',
      description: 'Define la declaración DOCTYPE para renderizado estándar HTML5.',
      source: 'syntax',
    };
  }

  if (trimmed === '<html' || trimmed === '<htm') {
    return {
      completion: ' lang="es">\n  <head>\n    <meta charset="UTF-8">\n    <title>Mi Sitio Web</title>\n  </head>\n  <body>\n  </body>\n</html>',
      label: 'Estructura HTML Raíz',
      description: 'Nodo raíz con atributo de accesibilidad lang="es" y bloques básicos.',
      source: 'semantic',
    };
  }

  // Head tags
  if (trimmed.startsWith('<meta') || trimmed === '<met' || trimmed === '<me') {
    if (trimmed.includes('viewport') || trimmed.includes('name="v')) {
      return {
        completion: ' content="width=device-width, initial-scale=1.0">',
        label: 'Meta Viewport Móvil',
        description: 'Obligatorio para diseño responsivo en smartphones y tablets.',
        source: 'semantic',
      };
    }
    if (trimmed.includes('description') || trimmed.includes('name="d')) {
      return {
        completion: ' content="Aprende desarrollo web moderno con proyectos prácticos.">',
        label: 'Meta Descripción SEO',
        description: 'Descripción indexable por buscadores como Google.',
        source: 'semantic',
      };
    }
    if (trimmed.includes('charset') || trimmed.includes('char')) {
      return {
        completion: '="UTF-8">',
        label: 'Codificación UTF-8',
        description: 'Soporte universal para caracteres en español y emojis.',
        source: 'syntax',
      };
    }
    if (trimmed.includes('og:') || trimmed.includes('property="og')) {
      return {
        completion: 'title" content="Mi Proyecto Web">',
        label: 'Open Graph Social',
        description: 'Tarjeta social para compartir en WhatsApp, Twitter y LinkedIn.',
        source: 'semantic',
      };
    }
    if (!trimmed.includes('name') && !trimmed.includes('charset')) {
      return {
        completion: ' name="viewport" content="width=device-width, initial-scale=1.0">',
        label: 'Meta Viewport',
        description: 'Configura la escala inicial del dispositivo para responsividad.',
        source: 'semantic',
      };
    }
  }

  // Link & Title
  if (trimmed === '<title' || trimmed === '<tit') {
    return {
      completion: '>Mi Proyecto Web - DevMentor</title>',
      label: 'Título de Pestaña',
      description: 'Título visualizado en la pestaña del navegador.',
      source: 'syntax',
    };
  }
  if (trimmed === '<link' || trimmed === '<lin') {
    return {
      completion: ' rel="stylesheet" href="styles.css">',
      label: 'Enlace CSS Externo',
      description: 'Conecta la hoja de estilos externa al documento HTML.',
      source: 'syntax',
    };
  }

  // Semantic layout tags
  if (trimmed === '<header' || trimmed === '<hea') {
    return {
      completion: ' class="main-header">\n    <nav aria-label="Navegación principal">\n      <ul>\n        <li><a href="#inicio">Inicio</a></li>\n        <li><a href="#servicios">Servicios</a></li>\n      </ul>\n    </nav>\n  </header>',
      label: 'Cabecera Semántica (<header>)',
      description: 'Estructura cabecera con navegación accesible lista.',
      source: 'semantic',
    };
  }

  if (trimmed === '<nav' || trimmed === '<na') {
    return {
      completion: ' aria-label="Navegación principal">\n    <ul>\n      <li><a href="#inicio">Inicio</a></li>\n      <li><a href="#proyectos">Proyectos</a></li>\n      <li><a href="#contacto">Contacto</a></li>\n    </ul>\n  </nav>',
      label: 'Navegación (<nav>)',
      description: 'Barra de navegación accesible con aria-label y lista de enlaces.',
      source: 'semantic',
    };
  }

  if (trimmed === '<main' || trimmed === '<mai') {
    return {
      completion: ' id="main-content" class="container">\n    <!-- Contenido Principal -->\n  </main>',
      label: 'Contenedor Principal (<main>)',
      description: 'Elemento semántico principal para el núcleo de la página.',
      source: 'semantic',
    };
  }

  if (trimmed === '<section' || trimmed === '<sec') {
    return {
      completion: ' class="section-block" aria-labelledby="sec-title">\n    <h2 id="sec-title">Título de la Sección</h2>\n    <p>Descripción detallada del contenido...</p>\n  </section>',
      label: 'Sección Semántica (<section>)',
      description: 'Agrupa contenido temático con encabezado asociado.',
      source: 'semantic',
    };
  }

  if (trimmed === '<article' || trimmed === '<art') {
    return {
      completion: ' class="card-article">\n    <h3>Título del Artículo</h3>\n    <p>Publicación independiente con contenido autocontenido.</p>\n  </article>',
      label: 'Artículo (<article>)',
      description: 'Pieza de contenido autónomo o publicación independiente.',
      source: 'semantic',
    };
  }

  if (trimmed === '<aside' || trimmed === '<asi') {
    return {
      completion: ' class="sidebar" aria-label="Contenido relacionado">\n    <h3>Enlaces Relacionados</h3>\n  </aside>',
      label: 'Barra Lateral (<aside>)',
      description: 'Contenido tangencial o complementario.',
      source: 'semantic',
    };
  }

  if (trimmed === '<footer' || trimmed === '<foo') {
    return {
      completion: ' class="main-footer">\n    <p>&copy; 2025 Mi Proyecto. Todos los derechos reservados.</p>\n  </footer>',
      label: 'Pie de Página (<footer>)',
      description: 'Cierre del documento con derechos de autor y metadatos.',
      source: 'semantic',
    };
  }

  // Interactive elements: Buttons, Forms, Inputs
  if (trimmed === '<form' || trimmed === '<for') {
    return {
      completion: ' action="#" method="POST" class="form-container">\n    <label for="nombre">Nombre Completo:</label>\n    <input type="text" id="nombre" name="nombre" required placeholder="Tu nombre..." />\n    <button type="submit" class="btn-primary">Enviar Formulario</button>\n  </form>',
      label: 'Formulario Accesible (<form>)',
      description: 'Formulario estructurado con etiquetas <label>, <input> y botón.',
      source: 'semantic',
    };
  }

  if (trimmed === '<input' || trimmed === '<inp') {
    return {
      completion: ' type="text" id="campo" name="campo" placeholder="Escribe aquí..." required />',
      label: 'Campo de Entrada (<input>)',
      description: 'Campo de texto con id, name, placeholder y validación obligatoria.',
      source: 'syntax',
    };
  }

  if (trimmed === '<button' || trimmed === '<but' || trimmed === '<btn') {
    return {
      completion: ' type="button" class="btn-primary">Presionar Acción</button>',
      label: 'Botón (<button>)',
      description: 'Botón con tipo explícito para evitar envíos involuntarios.',
      source: 'syntax',
    };
  }

  if (trimmed === '<a' || trimmed === '<a ') {
    return {
      completion: ' href="#destino" class="link-nav">Ir al enlace</a>',
      label: 'Enlace de Salto (<a>)',
      description: 'Hipervínculo con destino y texto descriptivo.',
      source: 'syntax',
    };
  }

  if (trimmed === '<img' || trimmed === '<im') {
    return {
      completion: ' src="/imagen.jpg" alt="Descripción accesible para lectores de pantalla" width="600" height="400" loading="lazy" />',
      label: 'Imagen Responsiva (<img>)',
      description: 'Imagen con texto alternativo a11y, dimensiones y lazy loading.',
      source: 'semantic',
    };
  }

  if (trimmed === '<ul' || trimmed === '<ol') {
    return {
      completion: ' class="item-list">\n    <li>Elemento 1</li>\n    <li>Elemento 2</li>\n    <li>Elemento 3</li>\n  </ul>',
      label: 'Lista de Elementos (<ul>)',
      description: 'Lista semántica ordenada o no ordenada.',
      source: 'syntax',
    };
  }

  if (trimmed === '<div' || trimmed === '<di') {
    return {
      completion: ' class="card-box">\n    <h3>Contenido de Tarjeta</h3>\n    <p>Texto interior del componente.</p>\n  </div>',
      label: 'Contenedor Estilizable (<div>)',
      description: 'Caja genérica con clase para diseño y maquetación.',
      source: 'syntax',
    };
  }

  // Heading tags
  if (trimmed === '<h1' || trimmed === '<h1 ') return { completion: '>Título Principal</h1>', label: 'Encabezado <h1>', description: 'Título de máxima jerarquía SEO en la página.', source: 'syntax' };
  if (trimmed === '<h2' || trimmed === '<h2 ') return { completion: '>Subtítulo de Sección</h2>', label: 'Encabezado <h2>', description: 'Subtítulo para delimitar secciones temáticas.', source: 'syntax' };
  if (trimmed === '<h3' || trimmed === '<h3 ') return { completion: '>Título de Bloque</h3>', label: 'Encabezado <h3>', description: 'Encabezado terciario para tarjetas o artículos.', source: 'syntax' };
  if (trimmed === '<p' || trimmed === '<p ') return { completion: '>Escribe aquí el párrafo descriptivo...</p>', label: 'Párrafo (<p>)', description: 'Bloque de texto para el cuerpo del contenido.', source: 'syntax' };

  // Closing unclosed tags
  if (trimmed === '</') {
    const openTags = findUnclosedHtmlTags(lines, lineNum);
    const lastOpen = openTags[openTags.length - 1];
    if (lastOpen) {
      return {
        completion: `${lastOpen}>`,
        label: `Cerrar </${lastOpen}>`,
        description: `Cierra la etiqueta <${lastOpen}> abierta previamente.`,
        source: 'syntax',
      };
    }
  }

  // Contextual empty line prediction based on position in document
  if (!trimmed) {
    if (codeBefore.includes('<head>') && !codeBefore.includes('</head>')) {
      if (!codeBefore.includes('viewport')) {
        return {
          completion: '<meta name="viewport" content="width=device-width, initial-scale=1.0">',
          label: 'Meta Viewport',
          description: 'Inserta el viewport indispensable para soporte móvil.',
          source: 'milestone',
        };
      }
      if (!codeBefore.includes('description')) {
        return {
          completion: '<meta name="description" content="Aprende desarrollo web práctico con proyectos reales.">',
          label: 'Meta Descripción SEO',
          description: 'Añade metadato para optimización en motores de búsqueda.',
          source: 'milestone',
        };
      }
      if (!codeBefore.includes('og:title')) {
        return {
          completion: '<meta property="og:title" content="Mi Plataforma Web">\n<meta property="og:description" content="Aprende desarrollo con Sensei.">',
          label: 'Open Graph Metadatos',
          description: 'Etiquetas para compartir en redes sociales.',
          source: 'milestone',
        };
      }
    } else if (codeBefore.includes('<body>') && !codeBefore.includes('<header')) {
      return {
        completion: '<header class="main-header">\n  <nav aria-label="Navegación principal">\n    <ul>\n      <li><a href="#cursos">Cursos</a></li>\n      <li><a href="#contacto">Contacto</a></li>\n    </ul>\n  </nav>\n</header>',
        label: 'Cabecera y Navegación (<header>)',
        description: 'Inserta la barra superior con navegación accesible.',
        source: 'milestone',
      };
    } else if (codeBefore.includes('</header>') && !codeBefore.includes('<main')) {
      return {
        completion: '<main id="main-content" class="container">\n  <section class="hero">\n    <h1>Bienvenido a DevMentor</h1>\n    <p>Aprende paso a paso con proyectos de código guiados.</p>\n  </section>\n</main>',
        label: 'Contenido Principal (<main>)',
        description: 'Inserta el cuerpo central con sección hero accesible.',
        source: 'milestone',
      };
    } else if (codeBefore.includes('</main>') && !codeBefore.includes('<footer')) {
      return {
        completion: '<footer class="main-footer">\n  <p>&copy; 2025 DevMentor Studio. Todos los derechos reservados.</p>\n</footer>',
        label: 'Pie de Página (<footer>)',
        description: 'Cierra la página con el pie semántico de derechos.',
        source: 'milestone',
      };
    }
  }

  return null;
}

// ==========================================
// CSS PREDICTION ENGINE
// ==========================================
function predictCss(
  prefix: string,
  trimmed: string,
  suffix: string,
  lines: string[],
  lineNum: number
): { completion: string; label: string; description: string; source: 'syntax' | 'milestone' | 'semantic' } | null {
  const propertyMap: Record<string, { completion: string; label: string; desc: string }> = {
    'dis': { completion: 'play: flex; align-items: center; justify-content: space-between;', label: 'Flexbox', desc: 'Activa caja flexible centrada y espaciada.' },
    'disp': { completion: 'lay: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1.5rem;', label: 'Grid Responsivo', desc: 'Diseño en cuadrícula auto-ajustable.' },
    'flex': { completion: '-direction: column; gap: 1rem;', label: 'Dirección Flex', desc: 'Organiza los elementos en columna con espacio.' },
    'gap': { completion: ': 1.25rem;', label: 'Espaciado Gap', desc: 'Separación uniforme entre ítems flex o grid.' },
    'pad': { completion: 'ding: 1.5rem;', label: 'Padding', desc: 'Espacio interior del contenedor.' },
    'padd': { completion: 'ing: 1rem 1.5rem;', label: 'Padding Ejes', desc: 'Espaciado vertical y horizontal.' },
    'mar': { completion: 'gin: 0 auto; max-width: 1200px;', label: 'Centrado Contenedor', desc: 'Centra horizontalmente la caja en la pantalla.' },
    'bor': { completion: 'der-radius: 0.75rem; border: 1px solid #334155;', label: 'Borde y Radio', desc: 'Borde sutil con esquinas redondeadas modernas.' },
    'col': { completion: 'or: #f8fafc;', label: 'Color Texto', desc: 'Color claro de alta legibilidad.' },
    'bac': { completion: 'kground-color: #0f172a;', label: 'Fondo Oscuro', desc: 'Color de fondo contrastado y profesional.' },
    'box': { completion: '-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);', label: 'Sombra Suave', desc: 'Elevación de profundidad visual moderna.' },
    'tra': { completion: 'nsition: all 0.2s ease-in-out;', label: 'Transición Suave', desc: 'Animación sutil al hacer hover o interactuar.' },
    'cur': { completion: 'sor: pointer;', label: 'Cursor Interactivo', desc: 'Indica al usuario que el elemento es clickeable.' },
    'wid': { completion: 'th: 100%;', label: 'Ancho Total', desc: 'Ocupa el 100% del ancho del elemento padre.' },
    'hei': { completion: 'ght: 100%;', label: 'Alto Total', desc: 'Ocupa el 100% de la altura.' },
    'max-w': { completion: 'idth: 1200px; width: 100%;', label: 'Ancho Máximo', desc: 'Evita que el contenido se extienda excesivamente en monitores grandes.' },
    'ali': { completion: 'gn-items: center;', label: 'Alineación Vertical', desc: 'Centra los elementos sobre el eje cruzado en flex.' },
    'jus': { completion: 'tify-content: center;', label: 'Justificación Horizontal', desc: 'Centra los elementos a lo largo del eje principal.' },
    'ove': { completion: 'rflow: hidden;', label: 'Ocultar Desborde', desc: 'Contiene cualquier hijo que exceda las dimensiones.' },
  };

  for (const [key, val] of Object.entries(propertyMap)) {
    if (trimmed === key) {
      return {
        completion: val.completion,
        label: val.label,
        description: val.desc,
        source: 'semantic',
      };
    }
  }

  // If typing class selector
  if (trimmed === '.card' || trimmed === '.tarjeta') {
    return {
      completion: ' {\n  display: flex;\n  flex-direction: column;\n  padding: 1.5rem;\n  border-radius: 0.75rem;\n  background: #1e293b;\n  border: 1px solid #334155;\n}',
      label: 'Clase Componente Tarjeta',
      description: 'Regla completa de estilo para tarjetas de interfaz.',
      source: 'semantic',
    };
  }

  if (trimmed === '.btn' || trimmed === '.button') {
    return {
      completion: ' {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0.75rem 1.5rem;\n  font-weight: 600;\n  border-radius: 0.5rem;\n  cursor: pointer;\n  transition: opacity 0.2s;\n}',
      label: 'Clase Botón Moderno',
      description: 'Estilos accesibles para botones con estados interactivos.',
      source: 'semantic',
    };
  }

  if (trimmed === ':root' || trimmed === ':r') {
    return {
      completion: ' {\n  --primary: #6366f1;\n  --background: #0f172a;\n  --text: #f8fafc;\n  --font-sans: system-ui, -apple-system, sans-serif;\n}',
      label: 'Variables CSS Globales',
      description: 'Define tokens de diseño centralizados en el pseudo-elemento raíz.',
      source: 'syntax',
    };
  }

  return null;
}

// ==========================================
// JAVASCRIPT / TYPESCRIPT PREDICTION ENGINE
// ==========================================
function predictJsTs(
  prefix: string,
  trimmed: string,
  suffix: string,
  lines: string[],
  lineNum: number,
  allPending: string[]
): { completion: string; label: string; description: string; source: 'syntax' | 'milestone' | 'semantic' } | null {
  const jsMap: Record<string, { completion: string; label: string; desc: string }> = {
    'con': { completion: 'st elemento = document.querySelector("#app");', label: 'Selector DOM', desc: 'Obtiene el nodo del documento por su selector CSS.' },
    'cons': { completion: 't [datos, setDatos] = useState(null);', label: 'Hook useState', desc: 'Declara estado reactivo local en el componente.' },
    'fun': { completion: 'ction calcularTotal(items) {\n  return items.reduce((acc, curr) => acc + curr.precio, 0);\n}', label: 'Función Utilitaria', desc: 'Función pura para procesar colecciones de datos.' },
    'doc': { completion: 'ument.addEventListener("DOMContentLoaded", () => {\n  console.log("Aplicación inicializada");\n});', label: 'Evento DOM Listo', desc: 'Garantiza que el HTML esté analizado antes de interactuar con el DOM.' },
    'win': { completion: 'dow.addEventListener("resize", () => {\n  console.log("Ventana redimensionada");\n});', label: 'Evento Window', desc: 'Captura cambios en el tamaño del viewport del navegador.' },
    'fet': { completion: 'ch("/api/recursos")\n  .then((res) => res.json())\n  .then((data) => console.log(data))\n  .catch((err) => console.error(err));', label: 'Llamada Fetch API', desc: 'Petición asíncrona segura con manejo de respuestas y errores.' },
    'asy': { completion: 'nc function cargarDatos() {\n  try {\n    const res = await fetch("/api/datos");\n    const data = await res.json();\n    return data;\n  } catch (error) {\n    console.error("Fallo:", error);\n  }\n}', label: 'Async/Await Función', desc: 'Estructura asíncrona moderna con bloque try/catch.' },
    'try': { completion: ' {\n  // Lógica susceptible a excepciones\n} catch (error) {\n  console.error("Error capturado:", error);\n}', label: 'Control de Excepciones', desc: 'Previene caídas inesperadas capturando fallos en tiempo de ejecución.' },
    'if ': { completion: '(!resultado) {\n  throw new Error("Datos requeridos no encontrados");\n}', label: 'Guarda Preventiva', desc: 'Validación de casos borde y control de flujo.' },
    'ret': { completion: 'urn { exito: true, timestamp: Date.now() };', label: 'Retorno Estructurado', desc: 'Devuelve un objeto consistente.' },
    'cla': { completion: 'ss GestorUsuarios {\n  constructor(config = {}) {\n    this.config = config;\n  }\n}', label: 'Clase ES6', desc: 'Definición de clase orientada a objetos.' },
  };

  for (const [key, val] of Object.entries(jsMap)) {
    if (trimmed === key) {
      return {
        completion: val.completion,
        label: val.label,
        description: val.desc,
        source: 'semantic',
      };
    }
  }

  return null;
}

// ==========================================
// PYTHON PREDICTION ENGINE
// ==========================================
function predictPython(
  prefix: string,
  trimmed: string,
  suffix: string,
  lines: string[],
  lineNum: number,
  allPending: string[]
): { completion: string; label: string; description: string; source: 'syntax' | 'milestone' | 'semantic' } | null {
  const pyMap: Record<string, { completion: string; label: string; desc: string }> = {
    'def ': { completion: 'procesar_datos(registro: dict) -> dict:\n    """Procesa y valida un registro individual."""\n    return {"id": registro.get("id"), "valido": True}', label: 'Función Tipada', desc: 'Define función con type hints y docstring descriptivo.' },
    'imp': { completion: 'ort os, sys, json', label: 'Módulos Nativos', desc: 'Importa librerías estándar para operaciones del sistema.' },
    'fro': { completion: 'm datetime import datetime, timezone', label: 'Import DateTime', desc: 'Manejo seguro de fechas y zonas horarias.' },
    'cla': { completion: 'ss ModeloDatos:\n    def __init__(self, nombre: str, activo: bool = True):\n        self.nombre = nombre\n        self.activo = activo', label: 'Clase Pythonica', desc: 'Constructor __init__ con argumentos tipados.' },
    'if ': { completion: '__name__ == "__main__":\n    print("Ejecutando script principal...")', label: 'Punto de Entrada', desc: 'Patrón canónico para scripts ejecutables directamente.' },
    'try': { completion: ':\n    resultado = operacion()\nexcept Exception as error:\n    print(f"Error detectado: {error}")', label: 'Bloque try/except', desc: 'Captura y loguea excepciones sin interrumpir el proceso.' },
    'for ': { completion: 'item in lista_elementos:\n    print(f"Procesando: {item}")', label: 'Bucle for', desc: 'Iteración limpia sobre colecciones.' },
    'pri': { completion: 'nt(f"Resultado: {resultado}")', label: 'f-string Print', desc: 'Imprime en consola con interpolación de variables.' },
    'wit': { completion: 'h open("datos.json", "r", encoding="utf-8") as archivo:\n    datos = json.load(archivo)', label: 'Context Manager', desc: 'Apertura segura de archivos con cierre automático de recursos.' },
  };

  for (const [key, val] of Object.entries(pyMap)) {
    if (trimmed === key) {
      return {
        completion: val.completion,
        label: val.label,
        description: val.desc,
        source: 'semantic',
      };
    }
  }

  return null;
}

// ==========================================
// SQL PREDICTION ENGINE
// ==========================================
function predictSql(
  prefix: string,
  trimmed: string,
  suffix: string,
  lines: string[],
  lineNum: number,
  allPending: string[]
): { completion: string; label: string; description: string; source: 'syntax' | 'milestone' | 'semantic' } | null {
  const upper = trimmed.toUpperCase();

  if (upper === 'SEL' || upper === 'SELE' || upper === 'SELECT') {
    return {
      completion: ' * FROM usuarios WHERE activo = true ORDER BY creado_en DESC;',
      label: 'Consulta SELECT',
      description: 'Filtra y ordena registros de la tabla relacional.',
      source: 'syntax',
    };
  }

  if (upper === 'INS' || upper === 'INSE' || upper === 'INSERT') {
    return {
      completion: ' INTO clientes (nombre, email, fecha_alta) VALUES (\'Carlos Gómez\', \'carlos@ejemplo.com\', CURRENT_DATE);',
      label: 'Sentencia INSERT',
      description: 'Inserta una nueva fila con columnas tipadas.',
      source: 'syntax',
    };
  }

  if (upper === 'UPD' || upper === 'UPDA' || upper === 'UPDATE') {
    return {
      completion: ' productos SET precio = precio * 1.10 WHERE categoria = \'Electrónica\';',
      label: 'Sentencia UPDATE',
      description: 'Actualiza valores específicos con condición WHERE obligatoria.',
      source: 'syntax',
    };
  }

  if (upper === 'DEL' || upper === 'DELE' || upper === 'DELETE') {
    return {
      completion: ' FROM sesiones WHERE expirado = true;',
      label: 'Sentencia DELETE',
      description: 'Elimina registros obsoletos de forma segura.',
      source: 'syntax',
    };
  }

  if (upper === 'CRE' || upper === 'CREA' || upper === 'CREATE') {
    return {
      completion: ' TABLE usuarios (\n    id SERIAL PRIMARY KEY,\n    nombre VARCHAR(100) NOT NULL,\n    email VARCHAR(150) UNIQUE NOT NULL,\n    activo BOOLEAN DEFAULT true,\n    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP\n);',
      label: 'CREATE TABLE Relacional',
      description: 'Crea tabla estructurada con llave primaria autoincremental e índices únicos.',
      source: 'semantic',
    };
  }

  if (upper === 'WHE' || upper === 'WHERE') {
    return {
      completion: ' activo = true AND fecha_registro >= CURRENT_DATE - INTERVAL \'30 days\'',
      label: 'Filtro WHERE',
      description: 'Condición de filtrado temporal y lógico.',
      source: 'syntax',
    };
  }

  if (upper === 'GRO' || upper === 'GROUP') {
    return {
      completion: ' BY categoria HAVING COUNT(*) > 5;',
      label: 'Agrupamiento GROUP BY',
      description: 'Agrupa filas y aplica condición con HAVING.',
      source: 'syntax',
    };
  }

  if (upper === 'JOI' || upper === 'JOIN') {
    return {
      completion: ' pedidos ON usuarios.id = pedidos.usuario_id',
      label: 'Unión JOIN',
      description: 'Vincula dos tablas mediante su clave foránea.',
      source: 'syntax',
    };
  }

  return null;
}

/**
 * Helper to identify unclosed HTML tags in the file up to lineNum
 */
function findUnclosedHtmlTags(lines: string[], lineNum: number): string[] {
  const codeBefore = lines.slice(0, lineNum).join('\n');
  const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
  const tags: string[] = [];
  const regex = /<\/?([a-zA-Z0-9]+)[^>]*>/g;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(codeBefore)) !== null) {
    const full = match[0];
    const tagName = match[1].toLowerCase();
    if (VOID.has(tagName)) continue;

    if (full.startsWith('</')) {
      if (tags.length > 0 && tags[tags.length - 1] === tagName) {
        tags.pop();
      }
    } else if (!full.endsWith('/>')) {
      tags.push(tagName);
    }
  }

  return tags;
}
