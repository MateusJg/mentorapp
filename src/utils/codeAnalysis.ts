import { CodeDiagnosticIssue, CodeBlockExplanation } from '../types';

/**
 * Universal Line & Block Explainer for all supported languages
 * Gives clear title, purpose, and detailed educational explanation for any line of code.
 */
export function getLineExplanation(
  lineText: string,
  lineNum: number,
  language: string,
  allLines: string[] = []
): { title: string; purpose: string; detailedExplanation: string; snippet: string } {
  const trimmed = lineText.trim();
  const langLower = (language || '').toLowerCase();
  const isHtml = langLower === 'html' || langLower.endsWith('.html') || allLines.some((l) => l.includes('<!DOCTYPE') || l.includes('<html'));
  const isCss = langLower === 'css' || langLower.endsWith('.css');
  const isPython = langLower === 'python' || langLower === 'py' || langLower.endsWith('.py');
  const isSql = langLower === 'sql' || langLower.endsWith('.sql');

  if (!trimmed) {
    return {
      title: 'Línea en Blanco (Espaciado Vertical)',
      purpose: 'Separa bloques lógicos de código para mejorar la legibilidad humana.',
      detailedExplanation: 'Los espacios en blanco no alteran la ejecución del programa, pero son vitales para mantener el código limpio y estructurado según las guías de estilo.',
      snippet: lineText,
    };
  }

  // HTML Explanations
  if (isHtml) {
    if (trimmed.startsWith('<!DOCTYPE') || trimmed.startsWith('<!doctype')) {
      return {
        title: 'Declaración <!DOCTYPE html>',
        purpose: 'Fija el estándar HTML5 moderno en el navegador.',
        detailedExplanation: 'Le indica al motor de renderizado (Chrome, Firefox, Safari) que debe procesar el documento bajo el estándar HTML5 estricto, previniendo el "quirks mode" o modo de compatibilidad obsoleto.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<html')) {
      return {
        title: 'Nodo Raíz <html> con Idioma',
        purpose: 'Elemento padre supremo de todo el árbol DOM.',
        detailedExplanation: 'Envuelve la totalidad del documento web. El atributo lang="es" ayuda a motores de búsqueda (SEO) y a lectores de pantalla para personas con discapacidad visual a pronunciar correctamente los textos.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<head') || trimmed.startsWith('</head>')) {
      return {
        title: 'Cabecera de Metadatos (<head>)',
        purpose: 'Contenedor de metadatos, codificación, enlaces y recursos externos.',
        detailedExplanation: 'Los elementos dentro de <head> no se muestran de forma directa en la página visual, pero configuran cómo el navegador, buscadores y redes sociales interpretan el sitio web.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('<meta charset')) {
      return {
        title: 'Codificación de Caracteres UTF-8',
        purpose: 'Garantiza soporte completo para acentos, caracteres especiales y emojis.',
        detailedExplanation: 'Informa al navegador que use el mapa UTF-8. Evita que letras como "ñ", tildes ("á", "é", "í", "ó", "ú") o caracteres internacionales aparezcan distorsionados con símbolos extraños.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('name="viewport"')) {
      return {
        title: 'Escala y Responsividad Móvil (Viewport)',
        purpose: 'Ajusta el ancho de la página a la pantalla física del dispositivo.',
        detailedExplanation: 'La directiva content="width=device-width, initial-scale=1.0" es la base del diseño responsivo moderno. Sin ella, los teléfonos móviles cargarían la web con zoom alejado como si fuera un monitor de escritorio.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('<title>') || trimmed.includes('</title>')) {
      return {
        title: 'Título de la Pestaña (<title>)',
        purpose: 'Define el nombre visible en la pestaña del navegador y en resultados de Google.',
        detailedExplanation: 'Es uno de los factores de SEO on-page más influyentes. Debe ser conciso, informativo y describir con precisión el contenido del proyecto.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('og:title') || trimmed.includes('og:description') || trimmed.includes('property="og:')) {
      return {
        title: 'Metadatos Open Graph para Redes Sociales',
        purpose: 'Genera tarjetas enriquecidas cuando se comparte el enlace en WhatsApp, X o LinkedIn.',
        detailedExplanation: 'El protocolo Open Graph permite especificar el título, descripción e imagen destacada con la que las plataformas de mensajería previsualizan tu sitio web.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<body') || trimmed.startsWith('</body>')) {
      return {
        title: 'Cuerpo Visible del Documento (<body>)',
        purpose: 'Delimita todo el contenido interactivo y visualizable para el usuario.',
        detailedExplanation: 'Todo lo que un usuario ve, toca o interactúa en una página web (textos, botones, imágenes, tablas) reside obligatoriamente dentro del elemento <body>.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<header') || trimmed.startsWith('</header>')) {
      return {
        title: 'Cabecera Semántica (<header>)',
        purpose: 'Agrupa la identidad de marca, logotipo y barra de navegación superior.',
        detailedExplanation: 'Representa la sección introductoria de la página. Mejora la accesibilidad y la indexación semántica frente a contenedores genéricos <div>.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<nav') || trimmed.startsWith('</nav>')) {
      return {
        title: 'Barra de Navegación Semántica (<nav>)',
        purpose: 'Contiene los enlaces principales de navegación del sitio web.',
        detailedExplanation: 'Informa a lectores de pantalla y buscadores que este bloque contiene la navegación del sitio, permitiendo a los usuarios saltar directamente entre secciones.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('<ul') || trimmed.includes('</ul>') || trimmed.includes('<ol>') || trimmed.includes('<li') || trimmed.includes('</li>')) {
      return {
        title: 'Estructura de Lista Accesible (<ul> / <li>)',
        purpose: 'Organiza un conjunto de elementos o enlaces relacionados.',
        detailedExplanation: 'Estructurar menús mediante listas permite a usuarios con tecnologías de asistencia saber cuántos enlaces existen y navegar por ellos con el teclado.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<main') || trimmed.startsWith('</main>')) {
      return {
        title: 'Contenido Principal (<main>)',
        purpose: 'Encapsula el tema central y exclusivo de este documento web.',
        detailedExplanation: 'Solo debe existir una etiqueta <main> no oculta por página. Permite a los usuarios de accesibilidad saltar la cabecera e ir directo a la información medular.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<section') || trimmed.startsWith('</section>')) {
      return {
        title: 'Sección Temática (<section>)',
        purpose: 'Divide el contenido en capítulos lógicos con su propio encabezado.',
        detailedExplanation: 'Cada sección representa un grupo temático con sentido propio (ej. características, testimonios, galería), promoviendo una arquitectura de información ordenada.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<article') || trimmed.startsWith('</article>')) {
      return {
        title: 'Artículo Independiente (<article>)',
        purpose: 'Contenedor autónomo reutilizable (tarjeta de producto, noticia, post).',
        detailedExplanation: 'Indica un bloque de contenido que tendría sentido completo por sí mismo si se extrajera y compartiera en otra plataforma o agregador RSS.',
        snippet: trimmed,
      };
    }
    if (trimmed.match(/<h[1-6]/i)) {
      const level = trimmed.match(/<h([1-6])/i)?.[1] || '1';
      return {
        title: `Encabezado Jerárquico <h${level}>`,
        purpose: `Establece el nivel de importancia ${level} en la jerarquía del documento.`,
        detailedExplanation: `Los encabezados deben estructurarse sin saltar niveles (h1 -> h2 -> h3). El h1 representa el título primordial de la página para usuarios y algoritmos de búsqueda.`,
        snippet: trimmed,
      };
    }
    if (trimmed.includes('<img')) {
      return {
        title: 'Elemento Gráfico Accesible (<img>)',
        purpose: 'Inserta una imagen con texto alternativo descriptivo (alt).',
        detailedExplanation: 'El atributo alt es obligatorio para accesibilidad WCAG y SEO: describe el contenido de la imagen si esta no carga o si el usuario utiliza un lector de pantalla.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('<a ') || trimmed.startsWith('<a')) {
      return {
        title: 'Hipervínculo Interactivo (<a>)',
        purpose: 'Conecta a otra página, recurso o punto de anclaje interno.',
        detailedExplanation: 'El atributo href define el destino. En enlaces de accesibilidad (skip link), permite saltar al instante al id correspondiente dentro de la página.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('<footer') || trimmed.startsWith('</footer>')) {
      return {
        title: 'Pie de Página Semántico (<footer>)',
        purpose: 'Contiene metadatos de autoría, enlaces legales, derechos y contacto.',
        detailedExplanation: 'Cierra el documento semántico reuniendo navegación secundaria, copyright y datos de la empresa o creador.',
        snippet: trimmed,
      };
    }
  }

  // CSS Explanations
  if (isCss) {
    if (trimmed.startsWith(':root')) {
      return {
        title: 'Variables Globales CSS (:root)',
        purpose: 'Define el sistema de diseño centralizado (tokens de color y espaciado).',
        detailedExplanation: 'Las variables declaradas aquí con --nombre son accesibles en todo el archivo mediante var(--nombre), facilitando temas oscuros y consistencia visual.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('display: flex') || trimmed.includes('display:flex')) {
      return {
        title: 'Modelo de Caja Flexible (Flexbox)',
        purpose: 'Activa la distribución lineal unidimensional de elementos hijos.',
        detailedExplanation: 'Permite alinear, justificar y distribuir el espacio sobrante entre elementos de forma fluida a lo largo de un eje principal o cruzado.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('display: grid') || trimmed.includes('display:grid')) {
      return {
        title: 'Rejilla Bidimensional (CSS Grid)',
        purpose: 'Crea una cuadrícula modular con filas y columnas simultáneas.',
        detailedExplanation: 'Es el sistema más potente de maquetación en CSS. Permite ubicar tarjetas y secciones en matrices responsivas sin hacks de flotación.',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('grid-template-columns')) {
      return {
        title: 'Definición de Columnas de Rejilla',
        purpose: 'Establece el número y dimensiones de las columnas en la cuadrícula.',
        detailedExplanation: 'Patrones como repeat(auto-fit, minmax(280px, 1fr)) crean automáticamente rejillas responsivas que se adaptan a cualquier ancho de pantalla sin media queries.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('@media')) {
      return {
        title: 'Consulta de Medios Responsiva (@media query)',
        purpose: 'Aplica reglas condicionales según el tamaño de la pantalla.',
        detailedExplanation: 'Permite reestructurar la interfaz visual cuando el ancho de la ventana supera o es menor a un breakpoint específico (ej. tablet o móvil).',
        snippet: trimmed,
      };
    }
    if (trimmed.includes('{')) {
      return {
        title: `Regla de Estilos: ${trimmed.split('{')[0].trim()}`,
        purpose: 'Selector que vincula propiedades visuales a elementos del DOM.',
        detailedExplanation: 'Afecta a todos los elementos HTML que coincidan con la clase, id o etiqueta especificada en el selector.',
        snippet: trimmed,
      };
    }
  }

  // JavaScript / TypeScript Explanations
  if (langLower.includes('js') || langLower.includes('ts') || langLower.includes('javascript') || langLower.includes('typescript')) {
    if (trimmed.startsWith('import ') || trimmed.startsWith('export ')) {
      return {
        title: 'Módulo ES6 (Importación/Exportación)',
        purpose: 'Conecta dependencias y expone funciones entre archivos.',
        detailedExplanation: 'Organiza el código en piezas modulares e independientes, evitando contaminar el ámbito global.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('function ') || trimmed.includes('=>')) {
      return {
        title: 'Declaración de Función',
        purpose: 'Encapsula una tarea computacional reutilizable.',
        detailedExplanation: 'Recibe parámetros de entrada, ejecuta la lógica de negocio y produce un valor de retorno o efecto colateral.',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('const ') || trimmed.startsWith('let ')) {
      return {
        title: 'Declaración de Variable de Ámbito de Bloque',
        purpose: 'Almacena un valor o referencia en memoria de forma segura.',
        detailedExplanation: 'const garantiza inmutabilidad del enlace; let permite reasignaciones dentro del bloque léxico actual.',
        snippet: trimmed,
      };
    }
  }

  // Python Explanations
  if (isPython) {
    if (trimmed.startsWith('def ')) {
      return {
        title: 'Definición de Función en Python (def)',
        purpose: 'Declara un bloque ejecutable reutilizable.',
        detailedExplanation: 'En Python la indentación delimita el cuerpo de la función; finaliza obligatoriamente con dos puntos (:).',
        snippet: trimmed,
      };
    }
    if (trimmed.startsWith('if ') || trimmed.startsWith('elif ') || trimmed.startsWith('else:')) {
      return {
        title: 'Estructura de Control Condicional',
        purpose: 'Bifurca el flujo de ejecución según una condición lógica booleana.',
        detailedExplanation: 'Evalúa la expresión; si es verdadera ejecuta el bloque indentado correspondiente.',
        snippet: trimmed,
      };
    }
  }

  // Generic Line Fallback
  return {
    title: `Línea ${lineNum} (${language || 'Código'})`,
    purpose: 'Instrucción ejecutable o declaración estructurada del programa.',
    detailedExplanation: `Esta línea define la sentencia: "${trimmed.slice(0, 60)}${trimmed.length > 60 ? '...' : ''}" que forma parte del funcionamiento del proyecto.`,
    snippet: trimmed,
  };
}

/**
 * Fast client-side deterministic syntax check (< 1ms)
 * Immediately verifies if code has errors or if a manual correction just fixed them!
 */
// Intelligent requirement completion checker
export function isTaskSatisfiedInCode(task: string, code: string): boolean {
  if (!code || !task) return false;
  const codeLower = code.toLowerCase();
  const taskLower = task.toLowerCase();

  // HTML Specific patterns
  if (taskLower.includes('doctype') || taskLower.includes('<!doctype')) {
    if (!codeLower.includes('<!doctype')) return false;
    if (taskLower.includes('lang') && !codeLower.includes('lang=')) return false;
    return true;
  }
  if (taskLower.includes('lang="es"') || (taskLower.includes('lang') && taskLower.includes('html'))) {
    return codeLower.includes('lang=');
  }
  if (taskLower.includes('viewport')) {
    return codeLower.includes('viewport');
  }
  if (taskLower.includes('open graph') || taskLower.includes('og:title') || taskLower.includes('og:description') || taskLower.includes('og:')) {
    return codeLower.includes('og:title') || codeLower.includes('og:description') || codeLower.includes('property="og:') || codeLower.includes('name="og:');
  }
  if (taskLower.includes('descripción') || taskLower.includes('description')) {
    return codeLower.includes('name="description"') || codeLower.includes('og:description') || codeLower.includes('description');
  }
  if (taskLower.includes('saltar') || taskLower.includes('skip') || taskLower.includes('enlace de salto')) {
    return codeLower.includes('skip') || codeLower.includes('#main') || codeLower.includes('#contenido') || codeLower.includes('saltar');
  }
  if (taskLower.includes('<header') || (taskLower.includes('header') && taskLower.includes('nav'))) {
    return codeLower.includes('<header') && codeLower.includes('<nav');
  }
  if (taskLower.includes('<nav') || taskLower.includes('aria-label="navegación') || taskLower.includes('aria-label="nav')) {
    return codeLower.includes('<nav');
  }
  if (taskLower.includes('<ul>') || taskLower.includes('<li>') || taskLower.includes('lista no ordenada') || (taskLower.includes('ul') && taskLower.includes('li'))) {
    return codeLower.includes('<ul') && codeLower.includes('<li');
  }
  if (taskLower.includes('<main')) return codeLower.includes('<main');
  if (taskLower.includes('<section')) return codeLower.includes('<section');
  if (taskLower.includes('<article')) return codeLower.includes('<article');
  if (taskLower.includes('<footer')) return codeLower.includes('<footer');
  if (taskLower.includes('<form')) return codeLower.includes('<form');

  // CSS Specific patterns
  if (taskLower.includes('grid') || taskLower.includes('rejilla')) {
    return codeLower.includes('grid-template') || codeLower.includes('display: grid') || codeLower.includes('display:grid');
  }
  if (taskLower.includes('flex') || taskLower.includes('flexbox')) {
    return codeLower.includes('display: flex') || codeLower.includes('display:flex');
  }

  // Python Specific patterns
  if (taskLower.includes('def ') || taskLower.includes('función') || taskLower.includes('funcion')) {
    const fnMatch = task.match(/def\s+([a-zA-Z0-9_]+)/i) || task.match(/función\s+([a-zA-Z0-9_]+)/i);
    if (fnMatch && fnMatch[1]) {
      return codeLower.includes(`def ${fnMatch[1].toLowerCase()}`);
    }
  }

  const tagMatches = task.match(/<[a-zA-Z0-9_-]+(\s[^>]*)?>/g);
  if (tagMatches && tagMatches.length > 0) {
    const allTagsFound = tagMatches.every((tag) => {
      const pureTagName = tag.replace(/[<>]/g, '').split(' ')[0].toLowerCase();
      return codeLower.includes(`<${pureTagName}`) || codeLower.includes(`</${pureTagName}>`);
    });
    if (allTagsFound) return true;
  }

  const quoted = task.match(/["'`]([^"'`]+)["'`]/g);
  if (quoted && quoted.length > 0) {
    const matchedCount = quoted.filter((q) => {
      const clean = q.replace(/["'`](.*)["'`]/, '$1').trim().toLowerCase();
      return clean.length >= 2 && codeLower.includes(clean);
    }).length;
    if (matchedCount >= Math.ceil(quoted.length / 2)) return true;
  }

  const stopWords = new Set([
    'definir', 'incluir', 'añadir', 'agregar', 'crear', 'usar', 'implementar', 'configurar', 'estructurar',
    'para', 'como', 'este', 'esta', 'estos', 'estas', 'soporte', 'móvil', 'movil', 'con', 'del', 'los', 'las',
    'una', 'uno', 'unos', 'unas', 'sobre', 'hacia', 'desde', 'hasta', 'durante', 'mediante', 'entre',
    'requisito', 'tarea', 'proyecto', 'código', 'codigo', 'archivo', 'etiquetas', 'etiqueta', 'elementos', 'elemento'
  ]);

  const meaningfulWords = task
    .toLowerCase()
    .replace(/[()[\]{},;:.?!<>"']/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 3 && !stopWords.has(w));

  if (meaningfulWords.length === 0) return true;
  const matchedWords = meaningfulWords.filter((w) => codeLower.includes(w));
  return matchedWords.length / meaningfulWords.length >= 0.5;
}

export function generateSnippetForTaskClient(task: string, lang: string, lines: string[]): { targetLine: number; targetLineAction: string; suggestion: string } {
  const tLower = task.toLowerCase();
  const langLower = (lang || '').toLowerCase();
  const isHtml = langLower.includes('html') || lines.some(l => l.includes('<html') || l.includes('<!DOCTYPE') || l.includes('<body'));

  if (isHtml) {
    const headClose = lines.findIndex(l => l.includes('</head>'));
    const bodyOpen = lines.findIndex(l => l.includes('<body'));
    const headOpen = lines.findIndex(l => l.includes('<head'));
    const navOpen = lines.findIndex(l => l.includes('<nav'));

    if (tLower.includes('doctype') || tLower.includes('lang=')) {
      return {
        targetLine: 1,
        targetLineAction: 'Insertar <!DOCTYPE html> con lang="es" en la línea 1',
        suggestion: '<!DOCTYPE html>\n<html lang="es">',
      };
    }
    if (tLower.includes('viewport')) {
      const targetL = headOpen !== -1 ? headOpen + 2 : 4;
      return {
        targetLine: targetL,
        targetLineAction: `Insertar meta viewport en la línea ${targetL}`,
        suggestion: '  <meta name="viewport" content="width=device-width, initial-scale=1.0">',
      };
    }
    if (tLower.includes('open graph') || tLower.includes('og:') || tLower.includes('descripción')) {
      const targetL = headClose !== -1 ? headClose + 1 : 5;
      return {
        targetLine: targetL,
        targetLineAction: `Insertar metadatos en la línea ${targetL}`,
        suggestion: '  <meta name="description" content="Landing page semántica">\n  <meta property="og:title" content="Mi Proyecto Web">\n  <meta property="og:description" content="Aprende y construye con DevMentor Studio.">',
      };
    }
    if (tLower.includes('saltar') || tLower.includes('skip') || tLower.includes('accesibilidad')) {
      const targetL = bodyOpen !== -1 ? bodyOpen + 2 : 2;
      return {
        targetLine: targetL,
        targetLineAction: `Insertar enlace de accesibilidad en la línea ${targetL}`,
        suggestion: '  <a href="#main-content" class="skip-link">Saltar al contenido principal</a>',
      };
    }
    if (tLower.includes('lista') || tLower.includes('ul') || tLower.includes('li')) {
      const targetL = navOpen !== -1 ? navOpen + 2 : (bodyOpen !== -1 ? bodyOpen + 3 : 3);
      return {
        targetLine: targetL,
        targetLineAction: `Insertar lista de enlaces en la línea ${targetL}`,
        suggestion: '    <ul>\n      <li><a href="#cursos">Cursos</a></li>\n      <li><a href="#proyectos">Proyectos</a></li>\n      <li><a href="#contacto">Contacto</a></li>\n    </ul>',
      };
    }
    if (tLower.includes('header') || tLower.includes('cabecera') || tLower.includes('nav')) {
      const targetL = bodyOpen !== -1 ? bodyOpen + 2 : 2;
      return {
        targetLine: targetL,
        targetLineAction: `Insertar cabecera con navegación en la línea ${targetL}`,
        suggestion: '  <header class="main-header">\n    <div class="logo">DevMentor</div>\n    <nav aria-label="Navegación principal">\n      <ul>\n        <li><a href="#inicio">Inicio</a></li>\n        <li><a href="#articulos">Artículos</a></li>\n        <li><a href="#contacto">Contacto</a></li>\n      </ul>\n    </nav>\n  </header>',
      };
    }

    const defaultTarget = bodyOpen !== -1 ? bodyOpen + 2 : Math.max(1, lines.length);
    return {
      targetLine: defaultTarget,
      targetLineAction: `Insertar bloque para "${task}" en la línea ${defaultTarget}`,
      suggestion: `  <section class="task-section">\n    <h2>${task}</h2>\n  </section>`,
    };
  }

  return {
    targetLine: Math.max(1, lines.length),
    targetLineAction: `Insertar código para "${task}" en la línea ${Math.max(1, lines.length)}`,
    suggestion: `// Requisito: ${task}`,
  };
}

/**
 * Fast client-side deterministic syntax check (< 1ms)
 * Immediately verifies if code has errors or if a manual correction just fixed them!
 */
export function runInstantLocalAnalysis(
  code: string,
  language: string,
  milestoneTasks: string[] = []
): { hasErrors: boolean; issues: CodeDiagnosticIssue[]; missingElements: string[] } {
  const lines = code.split('\n');
  const issues: CodeDiagnosticIssue[] = [];
  const missingElements: string[] = [];
  const langLower = (language || '').toLowerCase().trim();

  const isHtml =
    langLower === 'html' ||
    langLower.endsWith('.html') ||
    (!langLower && (code.includes('<!DOCTYPE') || code.includes('<!doctype') || code.includes('<html')));

  const isCss =
    langLower === 'css' ||
    langLower.endsWith('.css') ||
    (!langLower && !isHtml && (code.includes(':root') || code.includes('@media')));

  const isPython = langLower === 'python' || langLower === 'py' || langLower.endsWith('.py');

  if (isHtml) {
    // Check DOCTYPE
    if (!code.includes('<!DOCTYPE html>') && !code.includes('<!doctype html>')) {
      issues.push({
        id: 'html-doctype',
        line: 1,
        targetLine: 1,
        targetLineAction: 'Insertar en la línea 1',
        type: 'warning',
        title: 'Falta declaración <!DOCTYPE html>',
        explanation: 'Todo documento HTML5 debe iniciar con <!DOCTYPE html> para activar el modo estándar.',
        howToFix: 'Escribe <!DOCTYPE html> en la línea 1.',
        fixSuggestion: '<!DOCTYPE html>',
      });
    }

    // Check unclosed tags (ignoring void elements & self closing)
    const VOID_ELEMENTS = new Set([
      'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr'
    ]);
    const strippedCode = code
      .replace(/<!--[\s\S]*?-->/g, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '')
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/"[^"]*"/g, '""')
      .replace(/'[^']*'/g, "''");

    const commonTags = ['header', 'nav', 'main', 'section', 'article', 'form', 'footer', 'title', 'head', 'body', 'html', 'ul', 'ol', 'div', 'table'];
    for (const tag of commonTags) {
      if (VOID_ELEMENTS.has(tag)) continue;
      const tagRegex = new RegExp(`<${tag}(\\s[^>]*?)?(/?)>`, 'gi');
      let openCount = 0;
      let match: RegExpExecArray | null;
      while ((match = tagRegex.exec(strippedCode)) !== null) {
        if (!match[2] && !match[0].endsWith('/>') && !match[0].endsWith('/ >')) {
          openCount++;
        }
      }
      const closeMatches = strippedCode.match(new RegExp(`</${tag}>`, 'gi')) || [];
      if (openCount > closeMatches.length) {
        const tagLineIdx = lines.findIndex((l) => l.match(new RegExp(`<${tag}(\\s[^>]*)?>`, 'i')));
        const openLine = tagLineIdx !== -1 ? tagLineIdx + 1 : 1;
        issues.push({
          id: `unclosed-${tag}`,
          line: openLine,
          targetLine: lines.length,
          targetLineAction: `Cerrar etiqueta </${tag}>`,
          type: 'error',
          title: `Etiqueta <${tag}> sin cerrar`,
          explanation: `Se abrió <${tag}> en la línea ${openLine} pero falta la etiqueta de cierre </${tag}>.`,
          howToFix: `Añade </${tag}> al final del bloque.`,
          fixSuggestion: `</${tag}>`,
        });
      }
    }
  } else if (isCss) {
    let openBraces = 0;
    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const trimmed = line.trim();
      if (line.includes('{')) openBraces++;
      if (line.includes('}')) openBraces--;
      if (openBraces > 0 && trimmed.includes(':') && !trimmed.startsWith('/*') && !trimmed.endsWith(';') && !trimmed.endsWith('{') && !trimmed.endsWith('}')) {
        issues.push({
          id: `css-semicolon-${lineNum}`,
          line: lineNum,
          targetLine: lineNum,
          targetLineAction: `Modificar línea ${lineNum}`,
          type: 'error',
          title: 'Falta punto y coma (;) en propiedad CSS',
          explanation: `La propiedad "${trimmed}" no termina en punto y coma.`,
          howToFix: `Añade un punto y coma ; al final de la línea: "${trimmed};"`,
          fixSuggestion: `${trimmed};`,
        });
      }
    });
    if (openBraces > 0) {
      issues.push({
        id: 'css-unclosed-brace',
        line: 1,
        targetLine: lines.length,
        targetLineAction: `Cerrar llave en la línea ${lines.length}`,
        type: 'error',
        title: 'Llave { sin cerrar en CSS',
        explanation: 'Falta una llave de cierre } para terminar la regla.',
        howToFix: 'Añade una llave de cierre } al final del bloque.',
        fixSuggestion: '}',
      });
    }
  } else if (isPython) {
    lines.forEach((line, idx) => {
      const lineNum = idx + 1;
      const trimmed = line.trim();
      const keywords = ['def ', 'if ', 'elif ', 'else:', 'for ', 'while ', 'class ', 'try:', 'except'];
      for (const kw of keywords) {
        if (trimmed.startsWith(kw) && !trimmed.endsWith(':') && !trimmed.endsWith('\\')) {
          issues.push({
            id: `py-colon-${lineNum}`,
            line: lineNum,
            targetLine: lineNum,
            targetLineAction: `Modificar en línea ${lineNum}`,
            type: 'error',
            title: 'Faltan dos puntos (:) en declaración Python',
            explanation: `Las declaraciones en Python deben terminar con dos puntos (:).`,
            howToFix: `Escribe dos puntos al final de la línea: "${trimmed}:"`,
            fixSuggestion: `${trimmed}:`,
          });
        }
      }
    });
  }

  // Check milestone tasks with smart isTaskSatisfiedInCode
  milestoneTasks.forEach((t, idx) => {
    const satisfied = isTaskSatisfiedInCode(t, code);
    if (!satisfied) {
      missingElements.push(`Falta implementar: ${t}`);
      const snippet = generateSnippetForTaskClient(t, language, lines);
      issues.push({
        id: `client-missing-${idx}`,
        line: snippet.targetLine,
        targetLine: snippet.targetLine,
        targetLineAction: snippet.targetLineAction,
        type: 'missing',
        title: `Requisito pendiente: ${t}`,
        explanation: `Aún no se ha completado: "${t}".`,
        howToFix: `Ubícate en la línea ${snippet.targetLine} e inserta la estructura requerida.`,
        fixSuggestion: snippet.suggestion,
      });
    }
  });

  return {
    hasErrors: issues.some((i) => i.type === 'error'),
    issues,
    missingElements,
  };
}
