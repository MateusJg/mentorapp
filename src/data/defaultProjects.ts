import { Project } from '../types/index';

export const DEFAULT_PROJECTS: Project[] = [
  // ==========================================
  // HTML - BASICO
  // ==========================================
  {
    id: 'html-basic-semantic-landing',
    title: 'Landing Page Semántica & Accesible para Producto Web',
    tagline: 'Estructura una página web profesional con etiquetas semánticas de HTML5, metadatos y accesibilidad básica.',
    description: 'Aprende los cimientos reales de la web: organiza el contenido con etiquetas semánticas (<header>, <nav>, <main>, <section>, <article>, <aside>, <footer>), implementa enlaces de salto accesibles, imágenes responsivas con alt descriptivos y formularios con validación nativa.',
    level: 'Básico',
    language: 'HTML',
    tutorId: 'camila-navarro',
    estimatedHours: 4,
    tags: ['HTML5', 'Semántica', 'Accesibilidad (a11y)', 'SEO Básico', 'Formularios'],
    realWorldImpact: 'Un HTML semántico y limpio es el factor #1 para que Google indexe tu web y para que lectores de pantalla brinden una experiencia accesible a millones de personas.',
    milestones: [
      {
        id: 1,
        title: 'Estructura Global y Metadatos en el <head>',
        description: 'Configura el DOCTYPE, metadatos esenciales de viewport, codificación UTF-8, título y Open Graph para compartir en redes.',
        tasks: [
          'Definir <!DOCTYPE html> con lang="es"',
          'Incluir <meta name="viewport"> para soporte móvil',
          'Añadir etiquetas meta de descripción y Open Graph (og:title, og:description)',
        ],
        hint: 'El viewport con content="width=device-width, initial-scale=1.0" es indispensable para que los navegadores móviles escalen correctamente.',
        solutionSample: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="description" content="Aprende desarrollo de software práctico con proyectos reales.">
  <meta property="og:title" content="DevMentor Studio">
  <title>DevMentor - Aprende a Programar</title>
</head>
`,
      },
      {
        id: 2,
        title: 'Cabecera (<header>) y Navegación Accesible (<nav>)',
        description: 'Crea una barra de navegación con logotipo, enlaces principales y atributos ARIA para usuarios de lectores de pantalla.',
        tasks: [
          'Usar elemento <header> y <nav aria-label="Navegación principal">',
          'Estructurar enlaces con lista no ordenada <ul> y <li>',
          'Añadir enlace de accesibilidad "Saltar al contenido principal"',
        ],
        hint: 'Un enlace de salto <a href="#contenido-principal" class="sr-only"> permite a usuarios de teclado ir directo al contenido.',
        solutionSample: `<header>
  <a href="#main-content" class="skip-link">Saltar al contenido</a>
  <div class="logo">
    <img src="/logo.svg" alt="DevMentor Studio - Logotipo oficial" width="140" height="40">
  </div>
  <nav aria-label="Navegación principal">
    <ul>
      <li><a href="#cursos">Cursos</a></li>
      <li><a href="#proyectos">Proyectos Reales</a></li>
      <li><a href="#contacto">Contacto</a></li>
    </ul>
  </nav>
</header>
`,
      },
      {
        id: 3,
        title: 'Cuerpo Principal (<main>) con Secciones y Artículos',
        description: 'Estructura la sección Hero, características principales con <section> y testimonios o casos con <article>.',
        tasks: [
          'Incluir un único <h1> en toda la página',
          'Definir <section> con sus correspondientes <h2> jerárquicos',
          'Estructurar tarjetas de producto con <article> y elementos <figure>/<figcaption>',
        ],
        hint: 'Usa <article> para bloques de contenido que tienen sentido por sí mismos de forma independiente.',
        solutionSample: `<main id="main-content">
  <section id="hero">
    <h1>Domina el Desarrollo Web con Proyectos de Producción</h1>
    <p>Aprende HTML, CSS y programación guiado por mentores con experiencia en la industria.</p>
    <a href="#registro" class="cta-button">Comenzar Gratis</a>
  </section>

  <section id="caracteristicas">
    <h2>¿Por qué aprender con proyectos?</h2>
    <article>
      <h3>Enfoque 100% Real</h3>
      <p>Sin ejercicios teóricos abstractos; construyes herramientas aplicables desde el día 1.</p>
    </article>
  </section>
</main>
`,
      },
      {
        id: 4,
        title: 'Formulario de Contacto y Pie de Página (<footer>)',
        description: 'Construye un formulario con validaciones nativas de HTML5 (required, type="email", pattern) y footer con información legal.',
        tasks: [
          'Asociar cada <label for="..."> con su correspondiente <input id="...">',
          'Utilizar types semánticos: email, tel, number',
          'Cerrar con <footer> conteniendo copyright y enlaces de privacidad',
        ],
        hint: 'No uses placeholders como reemplazo de <label>. El atributo for es vital para la accesibilidad.',
        solutionSample: `<section id="registro">
  <h2>Solicita información</h2>
  <form action="/enviar" method="POST">
    <label for="nombre">Nombre completo:</label>
    <input type="text" id="nombre" name="nombre" required minlength="3">

    <label for="correo">Correo electrónico:</label>
    <input type="email" id="correo" name="correo" required>

    <button type="submit">Enviar solicitud</button>
  </form>
</section>

<footer>
  <p>&copy; 2026 DevMentor Studio. Todos los derechos reservados.</p>
  <nav aria-label="Enlaces legales">
    <a href="/privacidad">Privacidad</a> | <a href="/terminos">Términos</a>
  </nav>
</footer>
`,
      },
    ],
    files: [
      {
        name: 'index.html',
        content: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Landing Page Semántica - DevMentor</title>
</head>
<body>

  <!-- TODO 1: Implementa el <header> con logotipo y <nav> -->
  <header>
    <!-- Tu navegación aquí -->
  </header>

  <!-- TODO 2: Implementa el <main> con secciones <section> y <article> -->
  <main id="main-content">
    <section>
      <h1>Bienvenido a DevMentor</h1>
      <p>Construye tu primera página semántica y accesible.</p>
    </section>
  </main>

  <!-- TODO 3: Implementa el formulario de contacto con etiquetas semánticas -->

  <!-- TODO 4: Implementa el <footer> -->
  <footer>
    <p>&copy; 2026 DevMentor Studio</p>
  </footer>

</body>
</html>
`,
      },
    ],
  },

  // ==========================================
  // HTML - INTERMEDIO
  // ==========================================
  {
    id: 'html-inter-dashboard-modal',
    title: 'Portal de Formularios Avanzados & Modales Nativos con <dialog>',
    tagline: 'Construye interfaces web ricas usando elementos nativos de HTML5: <dialog>, <details>, <template> y tablas accesibles.',
    description: 'Lleva tu HTML a un estándar profesional: implementa modales nativos con el elemento <dialog> sin librerías externas, acordeones con <details>/<summary>, tablas de datos con encabezados <th> y atributos scope, y listas de sugerencias con <datalist>.',
    level: 'Intermedio',
    language: 'HTML',
    tutorId: 'camila-navarro',
    estimatedHours: 6,
    tags: ['HTML5 Avanzado', '<dialog>', 'Accesibilidad', 'Tablas de Datos', '<details>'],
    realWorldImpact: 'Los elementos nativos como <dialog> y <details> ahorran cientos de kilobytes de JavaScript y ofrecen soporte de teclado y accesibilidad integrado por el propio navegador.',
    milestones: [
      {
        id: 1,
        title: 'Tabla de Datos Accesible con <caption>, <thead>, y scope',
        description: 'Estructura una tabla de transacciones de usuarios asegurando que lectores de pantalla asocien cada celda con sus encabezados.',
        tasks: [
          'Incluir <caption> que resuma el propósito de la tabla',
          'Usar <thead>, <tbody> y <tfoot>',
          'Definir scope="col" y scope="row" en los <th>',
        ],
        hint: 'El atributo scope="row" indica que un <th> describe a toda la fila horizontal.',
        solutionSample: `<table class="data-table">
  <caption>Resumen de Suscripciones Activas - Trimestre Q4</caption>
  <thead>
    <tr>
      <th scope="col">ID Usuario</th>
      <th scope="col">Plan</th>
      <th scope="col">Monto Mensual</th>
      <th scope="col">Estado</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th scope="row">USR-1042</th>
      <td>Desarrollador Pro</td>
      <td>$29.00 USD</td>
      <td><span class="badge active">Activo</span></td>
    </tr>
  </tbody>
</table>
`,
      },
      {
        id: 2,
        title: 'Ventana Modal Nativa con el Elemento <dialog>',
        description: 'Implementa un diálogo modal de confirmación y formulario emergente usando la API nativa de HTML dialog.showModal().',
        tasks: [
          'Crear elemento <dialog id="modal-edicion">',
          'Implementar <form method="dialog"> para cierre automático con botones',
          'Asegurar el manejo de tecla Escape nativo de HTML',
        ],
        hint: 'Cuando un form tiene method="dialog", al hacer submit el diálogo se cierra automáticamente retornando el valor del botón pulsado.',
        solutionSample: `<button type="button" onclick="document.getElementById('modal-usuario').showModal()">
  Editar Perfil
</button>

<dialog id="modal-usuario" aria-labelledby="modal-titulo">
  <form method="dialog">
    <h2 id="modal-titulo">Editar Información</h2>
    <p>Modifica los campos y pulsa Guardar para confirmar.</p>
    
    <label for="input-cargo">Cargo actual:</label>
    <input type="text" id="input-cargo" name="cargo" required>
    
    <menu>
      <button value="cancel">Cancelar</button>
      <button value="confirm" class="primary">Guardar Cambios</button>
    </menu>
  </form>
</dialog>
`,
      },
      {
        id: 3,
        title: 'Acordeón Interactivo con <details> y <summary>',
        description: 'Diseña una sección de Preguntas Frecuentes (FAQ) que se expanda y colapse de forma nativa sin JavaScript.',
        tasks: [
          'Usar elemento <details> para cada pregunta',
          'Definir <summary> con el título de la pregunta',
          'Añadir contenido interno (párrafos, listas)',
        ],
        hint: 'El navegador maneja el estado open y el foco del teclado de <details> sin necesidad de JS.',
        solutionSample: `<section id="faq">
  <h2>Preguntas Frecuentes</h2>
  <details>
    <summary>¿Cómo funcionan los proyectos reales?</summary>
    <p>Cada proyecto simula un encargo de producción de una empresa tecnológica con hitos y criterios de aceptación.</p>
  </details>
  <details>
    <summary>¿Qué nivel de conocimientos previos requiero?</summary>
    <p>Puedes empezar desde nivel Básico; no necesitas experiencia previa en programación.</p>
  </details>
</section>
`,
      },
      {
        id: 4,
        title: 'Inputs Inteligentes con <datalist> y <output>',
        description: 'Mejora la experiencia del usuario con autocompletado nativo y cálculo reactivo en pantalla.',
        tasks: [
          'Asociar <input list="lenguajes-lista"> con un <datalist>',
          'Utilizar elemento <output> para reflejar el valor de un slider <input type="range">',
          'Verificar validaciones HTML5 antes de enviar el formulario',
        ],
        hint: '<datalist> ofrece sugerencias sin impedir que el usuario escriba un valor personalizado.',
        solutionSample: `<label for="lenguaje-input">Lenguaje preferido:</label>
<input list="lenguajes-lista" id="lenguaje-input" name="lenguaje">

<datalist id="lenguajes-lista">
  <option value="HTML">
  <option value="CSS">
  <option value="JavaScript">
  <option value="TypeScript">
  <option value="Python">
</datalist>
`,
      },
    ],
    files: [
      {
        name: 'portal.html',
        content: `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Portal de Administración - HTML Intermedio</title>
</head>
<body>

  <h1>Dashboard de Gestión de Estudiantes</h1>

  <!-- TODO 1: Crea una tabla con caption, thead, tbody y scope en los th -->

  <!-- TODO 2: Agrega un botón para abrir el <dialog> modal -->

  <!-- TODO 3: Implementa la ventana modal con <dialog> -->

  <!-- TODO 4: Agrega una sección de FAQ usando <details> y <summary> -->

</body>
</html>
`,
      },
    ],
  },

  // ==========================================
  // CSS - BASICO
  // ==========================================
  {
    id: 'css-basic-product-cards',
    title: 'Sistema de Tarjetas E-Commerce con CSS Flexbox & Box Model',
    tagline: 'Construye una vitrina de productos responsiva dominando el modelo de caja y alineación con Flexbox.',
    description: 'Aprende las bases esenciales del CSS moderno: domina el box-sizing: border-box, espaciados consistentes con margin y padding, alineación de elementos con display: flex, tipografía fluida y transiciones suaves al interactuar.',
    level: 'Básico',
    language: 'CSS',
    tutorId: 'camila-navarro',
    estimatedHours: 4,
    tags: ['CSS3', 'Flexbox', 'Box Model', 'Hover Effects', 'Tipografía'],
    realWorldImpact: 'El 99% de las tiendas en línea y aplicaciones web estructuran sus interfaces y componentes mediante Flexbox.',
    milestones: [
      {
        id: 1,
        title: 'Reset CSS Moderno y Variables de Color (Custom Properties)',
        description: 'Configura un reset limpio con box-sizing y define una paleta de colores cohesiva mediante variables CSS.',
        tasks: [
          'Aplicar *, *::before, *::after { box-sizing: border-box; margin: 0; }',
          'Definir variables en :root (--color-primary, --color-bg, --radius, --font-sans)',
          'Establecer estilos base para el body (fondo oscuro, tipografía legible)',
        ],
        hint: 'Definir variables en :root permite cambiar todo el tema de la aplicación desde un solo lugar.',
        solutionSample: `:root {
  --color-primary: #6366f1;
  --color-primary-hover: #4f46e5;
  --color-bg: #0f172a;
  --color-surface: #1e293b;
  --color-text: #f8fafc;
  --color-text-muted: #94a3b8;
  --radius-lg: 16px;
  --radius-sm: 8px;
}

*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  background-color: var(--color-bg);
  color: var(--color-text);
  font-family: system-ui, -apple-system, sans-serif;
  line-height: 1.5;
  padding: 2rem;
}
`,
      },
      {
        id: 2,
        title: 'Estructura de la Tarjeta con Flexbox Vertical',
        description: 'Organiza la imagen del producto, título, precio y botón de compra alineados verticalmente.',
        tasks: [
          'Aplicar display: flex y flex-direction: column a la tarjeta',
          'Añadir fondo, bordes suaves y sombra con box-shadow',
          'Hacer que la imagen ocupe el ancho completo manteniendo su relación de aspecto',
        ],
        hint: 'Usa object-fit: cover en las imágenes para que no se deformen al cambiar de tamaño.',
        solutionSample: `.card {
  background-color: var(--color-surface);
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-lg);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
  transition: transform 0.25s ease, box-shadow 0.25s ease;
}

.card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 25px -5px rgba(99, 102, 241, 0.2);
}

.card-img {
  width: 100%;
  height: 200px;
  object-fit: cover;
}

.card-content {
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
}
`,
      },
      {
        id: 3,
        title: 'Fila de Precios y Botón con Flexbox Horizontal',
        description: 'Coloca el precio y el botón de añadir al carrito en una fila horizontal usando justify-content: space-between.',
        tasks: [
          'Crear contenedor .card-footer con display: flex y align-items: center',
          'Distribuir elementos con justify-content: space-between',
          'Diseñar botón estilizado con padding, border-radius y cursor pointer',
        ],
        hint: 'El margin-top: auto en el footer empuja el botón siempre al fondo de la tarjeta independientemente de la longitud del texto.',
        solutionSample: `.card-footer {
  margin-top: auto;
  padding-top: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.price {
  font-size: 1.25rem;
  font-weight: 700;
  color: #38bdf8;
}

.btn-buy {
  background-color: var(--color-primary);
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: var(--radius-sm);
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.2s ease;
}

.btn-buy:hover {
  background-color: var(--color-primary-hover);
}
`,
      },
      {
        id: 4,
        title: 'Grilla de Tarjetas Responsiva con Flexbox Wrap',
        description: 'Permite que múltiples tarjetas se acomoden una al lado de otra y bajen de línea al reducir la pantalla.',
        tasks: [
          'Contenedor .cards-grid con display: flex y flex-wrap: wrap',
          'Establecer espacio con gap: 1.5rem',
          'Definir flex: 1 1 280px en cada tarjeta para responsividad automática sin media queries complejas',
        ],
        hint: 'flex: 1 1 280px significa: crece si hay espacio, encógete si falta, y calcula desde una base de 280px.',
        solutionSample: `.cards-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  max-width: 1200px;
  margin: 0 auto;
}

.card {
  flex: 1 1 280px;
}
`,
      },
    ],
    files: [
      {
        name: 'styles.css',
        content: `/* Proyecto: Tarjetas de Producto E-Commerce
 * Tutor: Camila Navarro
 * Nivel: Básico
 */

/* TODO 1: Configura el reset y variables CSS en :root */
:root {
  --primary: #6366f1;
  --bg: #0f172a;
  --surface: #1e293b;
  --text: #ffffff;
}

/* TODO 2: Aplica Flexbox vertical a la clase .card */
.card {
  /* Tu código aquí */
}

/* TODO 3: Aplica Flexbox horizontal al .card-footer para alinear precio y botón */
.card-footer {
  /* Tu código aquí */
}

/* TODO 4: Configura el contenedor .cards-container con flex-wrap y gap */
.cards-container {
  /* Tu código aquí */
}
`,
      },
    ],
  },

  // ==========================================
  // CSS - INTERMEDIO
  // ==========================================
  {
    id: 'css-inter-grid-magazine',
    title: 'Layout Editorial Responsive con CSS Grid & Dark Mode',
    tagline: 'Construye un portal de noticias asimétrico con grid-template-areas, media queries y soporte para tema oscuro.',
    description: 'Domina la herramienta de maquetación bidimensional definitiva: CSS Grid. Diseña layouts de revista con artículos destacados de tamaño doble, barras laterales, soporte automático para dark/light mode con prefers-color-scheme y tipografía con clamp() para responsividad perfecta.',
    level: 'Intermedio',
    language: 'CSS',
    tutorId: 'camila-navarro',
    estimatedHours: 6,
    tags: ['CSS Grid', 'grid-template-areas', 'Dark Mode', 'clamp()', 'Responsive'],
    realWorldImpact: 'Portales de medios como The Verge, New York Times y Stripe utilizan CSS Grid para construir composiciones editoriales llamativas y adaptables.',
    milestones: [
      {
        id: 1,
        title: 'Definición de Grilla Asimétrica con grid-template-columns',
        description: 'Crea una grilla de 12 columnas o fraciones (fr) con minmax() para evitar desbordes en pantallas pequeñas.',
        tasks: [
          'Definir display: grid con gap de 24px',
          'Usar grid-template-columns: repeat(12, 1fr)',
          'Hacer que el artículo principal ocupe 8 columnas y la barra lateral 4 columnas',
        ],
        hint: 'Usa grid-column: span 8 para que un artículo ocupe 8 de las 12 columnas disponibles.',
        solutionSample: `.magazine-layout {
  display: grid;
  grid-template-columns: repeat(12, 1fr);
  gap: 1.5rem;
  max-width: 1280px;
  margin: 0 auto;
}

.featured-article {
  grid-column: span 8;
  grid-row: span 2;
}

.sidebar {
  grid-column: span 4;
}
`,
      },
      {
        id: 2,
        title: 'Nombres Visuales con grid-template-areas',
        description: 'Estructura el layout completo mapeando las áreas: "header", "hero", "sidebar", "footer" de forma intuitiva.',
        tasks: [
          'Definir grid-template-areas en el contenedor principal',
          'Asignar cada elemento hijo con grid-area: nombre-area',
          'Reordenar las áreas en pantallas móviles usando un solo @media query',
        ],
        hint: 'grid-template-areas te permite leer la disposición de tu web visualmente en el propio archivo CSS.',
        solutionSample: `.layout {
  display: grid;
  grid-template-areas:
    "header  header"
    "main    sidebar"
    "footer  footer";
  grid-template-columns: 2fr 1fr;
  gap: 1.5rem;
}

@media (max-width: 768px) {
  .layout {
    grid-template-areas:
      "header"
      "main"
      "sidebar"
      "footer";
    grid-template-columns: 1fr;
  }
}
`,
      },
      {
        id: 3,
        title: 'Tipografía Fluida con clamp() y Aspect Ratio',
        description: 'Haz que los títulos escalen suavemente entre móviles y pantallas 4K sin saltos bruscos de media queries.',
        tasks: [
          'Definir font-size: clamp(1.5rem, 4vw, 3rem) en el titular principal',
          'Aplicar aspect-ratio: 16 / 9 en imágenes para evitar Cumulative Layout Shift (CLS)',
          'Implementar texto con efecto degradado moderno (background-clip: text)',
        ],
        hint: 'clamp(min, preferido, max) garantiza que el texto nunca sea ni demasiado pequeño ni excesivamente gigante.',
        solutionSample: `.hero-title {
  font-size: clamp(1.75rem, 5vw, 3.5rem);
  line-height: 1.1;
  background: linear-gradient(135deg, #a855f7, #6366f1);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}

.article-thumb {
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
  border-radius: 12px;
}
`,
      },
      {
        id: 4,
        title: 'Tema Oscuro/Claro Automático con prefers-color-scheme',
        description: 'Sincroniza los colores con las preferencias del sistema del usuario usando variables CSS.',
        tasks: [
          'Variables base para tema claro en :root',
          'Sobrescribir variables dentro de @media (prefers-color-scheme: dark)',
          'Añadir selector .dark-theme para toggle manual',
        ],
        hint: 'Al cambiar solo las variables en el media query, todos los componentes se adaptan sin duplicar código.',
        solutionSample: `:root {
  --bg-color: #ffffff;
  --text-color: #1e293b;
  --card-bg: #f8fafc;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg-color: #0b0f19;
    --text-color: #f1f5f9;
    --card-bg: #111827;
  }
}
`,
      },
    ],
    files: [
      {
        name: 'magazine.css',
        content: `/* Proyecto: Layout Editorial con CSS Grid
 * Tutor: Camila Navarro
 * Nivel: Intermedio
 */

/* TODO 1: Diseña la grilla con grid-template-areas */
.editorial-grid {
  display: grid;
  /* Configura áreas aquí */
}

/* TODO 2: Aplica aspect-ratio y tipografía fluida con clamp() */
.headline {
  /* font-size con clamp() */
}

/* TODO 3: Implementa Dark Mode con prefers-color-scheme */
@media (prefers-color-scheme: dark) {
  /* Sobrescribe variables */
}
`,
      },
    ],
  },

  // ==========================================
  // JAVASCRIPT - BASICO
  // ==========================================
  {
    id: 'js-basic-todo-storage',
    title: 'Aplicación de Tareas con Persistencia LocalStorage y DOM',
    tagline: 'Aprende JavaScript puro manipulando el DOM, eventos interactivos y persistencia en el navegador.',
    description: 'Construye una aplicación completa desde cero sin frameworks: añade, marca y elimina tareas, persiste el estado con LocalStorage para que no se pierda al recargar, implementa filtros por estado (Todas / Pendientes / Completadas) y valida entradas vacías.',
    level: 'Básico',
    language: 'JavaScript',
    tutorId: 'mateo-silva',
    estimatedHours: 4,
    tags: ['JavaScript', 'DOM API', 'LocalStorage', 'Eventos', 'Filtros'],
    realWorldImpact: 'El manejo fluido del DOM nativo y el almacenamiento en el navegador es el fundamento sobre el que se sustentan React, Vue y Angular.',
    milestones: [
      {
        id: 1,
        title: 'Modelo de Datos y Sincronización con LocalStorage',
        description: 'Crea las funciones getTasks() y saveTasks() utilizando JSON.parse() y JSON.stringify().',
        tasks: [
          'Definir clave STORAGE_KEY = "devmentor_tasks"',
          'Función getTasks(): leer y retornar array, o array vacío si no existe',
          'Función saveTasks(tasks): guardar array serializado',
        ],
        hint: 'Envuelve JSON.parse en try/catch para evitar caídas si el almacenamiento tiene datos corruptos.',
        solutionSample: `const STORAGE_KEY = 'devmentor_tasks';

function getTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error al leer LocalStorage', e);
    return [];
  }
}

function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}
`,
      },
      {
        id: 2,
        title: 'Renderizado Dinámico del DOM con createElement',
        description: 'Crea una función renderTasks(tasks) que construya los elementos <li> con su texto, checkbox y botón de eliminar.',
        tasks: [
          'Limpiar contenedor con listElement.innerHTML = "" antes de pintar',
          'Crear elementos con document.createElement() para prevenir inyecciones XSS',
          'Asignar clases y atributos según task.completed',
        ],
        hint: 'Evita innerHTML con datos del usuario para prevenir ataques de Cross-Site Scripting (XSS); prefiere textContent.',
        solutionSample: `function renderTasks(tasks, container) {
  container.innerHTML = '';
  
  if (tasks.length === 0) {
    const emptyMsg = document.createElement('li');
    emptyMsg.className = 'empty-msg';
    emptyMsg.textContent = 'No hay tareas pendientes. ¡Buen trabajo!';
    container.appendChild(emptyMsg);
    return;
  }

  tasks.forEach(task => {
    const li = document.createElement('li');
    li.className = task.completed ? 'task-item completed' : 'task-item';
    li.dataset.id = task.id;

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.checked = task.completed;
    checkbox.addEventListener('change', () => toggleTask(task.id));

    const span = document.createElement('span');
    span.textContent = task.title;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.textContent = '✕';
    deleteBtn.addEventListener('click', () => deleteTask(task.id));

    li.append(checkbox, span, deleteBtn);
    container.appendChild(li);
  });
}
`,
      },
      {
        id: 3,
        title: 'Operaciones CRUD: Agregar, Alternar y Eliminar',
        description: 'Conecta el formulario para crear nuevas tareas con ID único (Date.now()) y maneja el estado completado.',
        tasks: [
          'Capturar evento submit del formulario e impedir recarga con event.preventDefault()',
          'Validar que el texto no esté vacío con trim()',
          'Función toggleTask(id) para invertir el booleano completed',
        ],
        hint: 'Usa Date.now().toString() para generar identificadores únicos de manera sencilla.',
        solutionSample: `function addTask(title) {
  const cleanTitle = title.trim();
  if (!cleanTitle) return;

  const tasks = getTasks();
  const newTask = {
    id: Date.now().toString(),
    title: cleanTitle,
    completed: false,
    createdAt: new Date().toISOString()
  };

  tasks.unshift(newTask);
  saveTasks(tasks);
  updateUI();
}
`,
      },
      {
        id: 4,
        title: 'Filtros de Estado y Contador de Pendientes',
        description: 'Permite filtrar las tareas visualizadas por "Todas", "Pendientes" y "Completadas", y muestra el total.',
        tasks: [
          'Filtrar array con .filter(t => !t.completed)',
          'Actualizar contador con tasks.filter(t => !t.completed).length',
          'Resaltar el botón de filtro activo',
        ],
        hint: 'Mantén el estado del filtro activo en una variable global filter = "all" | "active" | "completed".',
        solutionSample: `let currentFilter = 'all';

function getFilteredTasks(tasks, filter) {
  if (filter === 'active') return tasks.filter(t => !t.completed);
  if (filter === 'completed') return tasks.filter(t => t.completed);
  return tasks;
}
`,
      },
    ],
    files: [
      {
        name: 'app.js',
        content: `/**
 * Proyecto: Gestor de Tareas con LocalStorage
 * Tutor: Mateo Silva
 * Nivel: Básico
 */

const STORAGE_KEY = 'devmentor_tasks';

// TODO 1: Implementa getTasks() y saveTasks(tasks)
function getTasks() {
  // Tu código aquí
  return [];
}

function saveTasks(tasks) {
  // Tu código aquí
}

// TODO 2: Implementa addTask(title)
function addTask(title) {
  // Tu código aquí
}

// TODO 3: Implementa toggleTask(id) y deleteTask(id)
function toggleTask(id) {
  // Tu código aquí
}

console.log("Iniciando aplicación de tareas...");
`,
      },
    ],
  },

  // ==========================================
  // TYPESCRIPT - BASICO
  // ==========================================
  {
    id: 'ts-basic-cart',
    title: 'Motor de Reglas de Carrito & Descuentos E-Commerce',
    tagline: 'Aprende TypeScript construyendo un sistema de cálculo de precios, cupones acumulables e inventario.',
    description: 'Desarrolla una base sólida en TypeScript: modela productos, promociones y reglas de negocio complejas usando tipos algebraicos, generics simples, inmutabilidad y funciones puras.',
    level: 'Básico',
    language: 'TypeScript',
    tutorId: 'mateo-silva',
    estimatedHours: 5,
    tags: ['TypeScript', 'Tipado Estricto', 'E-Commerce', 'Inmutabilidad', 'Unit Testing'],
    realWorldImpact: 'Toda tienda online como Shopify o MercadoLibre basa su checkout en un motor de reglas de descuentos estricto y sin errores de redondeo.',
    milestones: [
      {
        id: 1,
        title: 'Diseño de Tipos de Dominio y Modelos de Dinero',
        description: 'Define interfaces y tipos para Producto, ItemCarrito, Cupon y Cents (para evitar problemas de punto flotante).',
        tasks: [
          'Definir tipo Product con id, name, priceInCents y stock',
          'Definir tipo CartItem con product y quantity',
          'Crear tipo unión para tipos de descuento: porcentaje | monto_fijo | 2x1',
        ],
        hint: 'Nunca almacenes dinero como float simple. Usa centavos enteros (priceInCents) o tipos dedicados.',
        solutionSample: `export type DiscountType = 
  | { type: 'percentage'; percent: number }
  | { type: 'fixed'; amountInCents: number }
  | { type: 'buy_one_get_one' };

export interface Product {
  id: string;
  name: string;
  priceInCents: number;
  category: string;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
`,
      },
      {
        id: 2,
        title: 'Operaciones Inmutables del Carrito',
        description: 'Implementa funciones puras para añadir producto, actualizar cantidad y remover ítems sin mutar el array original.',
        tasks: [
          'Función addToCart(cart, product, quantity): CartItem[]',
          'Validar que quantity no exceda el stock disponible',
          'Incrementar quantity si el producto ya estaba en el carrito',
        ],
        hint: 'Usa map y filter en lugar de push o splice para mantener inmutabilidad.',
        solutionSample: `export function addToCart(cart: CartItem[], product: Product, quantity = 1): CartItem[] {
  if (quantity <= 0) return cart;
  
  const existing = cart.find(item => item.product.id === product.id);
  const currentQty = existing ? existing.quantity : 0;
  
  if (currentQty + quantity > product.stock) {
    throw new Error(\`Stock insuficiente para \${product.name}. Disponible: \${product.stock}\`);
  }
  
  if (existing) {
    return cart.map(item => 
      item.product.id === product.id 
        ? { ...item, quantity: item.quantity + quantity }
        : item
    );
  }
  
  return [...cart, { product, quantity }];
}
`,
      },
      {
        id: 3,
        title: 'Motor de Descuentos y Cupones Acumulables',
        description: 'Aplica lógica de cupones calculando el subtotal, descuentos por categoría y total neto final.',
        tasks: [
          'Calcular subtotal bruto sumando priceInCents * quantity',
          'Aplicar cupón con validación de compra mínima',
          'Calcular impuestos sobre la base descontada',
        ],
        hint: 'El total neto nunca puede ser negativo, usa Math.max(0, subtotal - discount).',
        solutionSample: `export interface CartSummary {
  subtotalInCents: number;
  discountInCents: number;
  taxInCents: number;
  totalInCents: number;
}

export function calculateCartSummary(cart: CartItem[], discount?: DiscountType, taxRate = 0.19): CartSummary {
  const subtotalInCents = cart.reduce((acc, item) => acc + (item.product.priceInCents * item.quantity), 0);
  
  let discountInCents = 0;
  if (discount) {
    if (discount.type === 'percentage') {
      discountInCents = Math.round(subtotalInCents * (discount.percent / 100));
    } else if (discount.type === 'fixed') {
      discountInCents = Math.min(subtotalInCents, discount.amountInCents);
    }
  }
  
  const taxableBase = Math.max(0, subtotalInCents - discountInCents);
  const taxInCents = Math.round(taxableBase * taxRate);
  const totalInCents = taxableBase + taxInCents;
  
  return { subtotalInCents, discountInCents, taxInCents, totalInCents };
}
`,
      },
      {
        id: 4,
        title: 'Formateador de Moneda y Checkout',
        description: 'Crea utilidades para formatear centavos a moneda local ($12.50 USD) y generar el resumen imprimible de la orden.',
        tasks: [
          'Función formatCurrency(cents, currencyCode)',
          'Generar resumen detallado con desglose de ítems',
          'Exportar función checkout para vaciar el inventario',
        ],
        hint: 'Usa Intl.NumberFormat para formateo internacional nativo.',
        solutionSample: `export function formatCurrency(cents: number, locale = 'es-CO', currency = 'COP'): string {
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
  }).format(cents / 100);
}
`,
      },
    ],
    files: [
      {
        name: 'cart.ts',
        content: `/**
 * Proyecto: Motor de Reglas de Carrito de Compras
 * Tutor: Mateo Silva
 * Nivel: Básico
 */

export interface Product {
  id: string;
  name: string;
  priceInCents: number;
  stock: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export function addToCart(cart: CartItem[], product: Product, quantity: number): CartItem[] {
  // Tu código aquí
  return cart;
}

console.log("Iniciando pruebas del motor de carrito...");
const demoProduct: Product = { id: 'p1', name: 'Teclado Mecánico', priceInCents: 8500, stock: 10 };
console.log("Producto cargado:", demoProduct.name);
`,
      },
    ],
  },

  // ==========================================
  // PYTHON - BASICO
  // ==========================================
  {
    id: 'py-basic-finances',
    title: 'CLI de Finanzas & Presupuestos Personales',
    tagline: 'Construye una herramienta de terminal para registrar ingresos, egresos y generar balances mensuales.',
    description: 'Aprende Python estructurado construyendo una app real de finanzas que almacena datos en JSON, valida entradas, calcula balances con categorías y emite alertas de presupuesto.',
    level: 'Básico',
    language: 'Python',
    tutorId: 'elena-vega',
    estimatedHours: 4,
    tags: ['Python', 'JSON', 'CLI', 'Validaciones', 'Estructuras de Datos'],
    realWorldImpact: 'Las utilidades CLI con persistencia son la base de herramientas internas en toda empresa de software.',
    milestones: [
      {
        id: 1,
        title: 'Modelado de Transacciones y Almacenamiento JSON',
        description: 'Define la estructura de datos para transacciones y las funciones para leer y guardar en archivo json de forma segura.',
        tasks: [
          'Crear función cargar_datos(ruta) que maneje FileNotFoundError',
          'Crear función guardar_datos(ruta, transacciones) que escriba con indent=2',
          'Definir validación de tipos para montos positivos',
        ],
        hint: 'Usa try/except para capturar FileNotFoundError y retornar una lista vacía inicial.',
        solutionSample: `import json

def cargar_datos(ruta="finanzas.json"):
    try:
        with open(ruta, "r", encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, json.JSONDecodeError):
        return []

def guardar_datos(transacciones, ruta="finanzas.json"):
    with open(ruta, "w", encoding="utf-8") as f:
        json.dump(transacciones, f, indent=2, ensure_ascii=False)
`,
      },
      {
        id: 2,
        title: 'Registro de Transacción con Validación',
        description: 'Implementa la lógica para agregar ingresos y egresos asegurando que el monto sea un número válido y la categoría exista.',
        tasks: [
          'Validar que monto > 0',
          'Permitir tipos: "ingreso" o "gasto"',
          'Asignar timestamp ISO o formato legible',
        ],
        hint: 'Crea una lista de CATEGORIAS_VALIDAS para verificar la categoría elegida.',
        solutionSample: `from datetime import datetime

CATEGORIAS = ["Alimentación", "Transporte", "Vivienda", "Salario", "Educación", "Ocio"]

def agregar_transaccion(transacciones, tipo, monto, categoria, descripcion=""):
    if tipo not in ["ingreso", "gasto"]:
        raise ValueError("El tipo debe ser 'ingreso' o 'gasto'")
    if monto <= 0:
        raise ValueError("El monto debe ser estrictamente positivo")
        
    nueva = {
        "id": len(transacciones) + 1,
        "tipo": tipo,
        "monto": float(monto),
        "categoria": categoria,
        "descripcion": descripcion,
        "fecha": datetime.now().strftime("%Y-%m-%d %H:%M")
    }
    transacciones.append(nueva)
    return nueva
`,
      },
      {
        id: 3,
        title: 'Cálculo de Balance y Desglose por Categoría',
        description: 'Calcula el total de ingresos, total de gastos, saldo neto restante y el porcentaje gastado por categoría.',
        tasks: [
          'Calcular suma total de ingresos y egresos',
          'Agrupar gastos por categoría en un diccionario',
          'Detectar si el balance es deficitario',
        ],
        hint: 'Usa dict.get(cat, 0) o un bucle sobre transacciones para sumarizar eficientemente.',
        solutionSample: `def calcular_resumen(transacciones):
    total_ingresos = sum(t["monto"] for t in transacciones if t["tipo"] == "ingreso")
    total_gastos = sum(t["monto"] for t in transacciones if t["tipo"] == "gasto")
    balance_neto = total_ingresos - total_gastos
    
    gastos_por_categoria = {}
    for t in transacciones:
        if t["tipo"] == "gasto":
            cat = t["categoria"]
            gastos_por_categoria[cat] = gastos_por_categoria.get(cat, 0) + t["monto"]
            
    return {
        "ingresos": total_ingresos,
        "gastos": total_gastos,
        "balance": balance_neto,
        "por_categoria": gastos_por_categoria
    }
`,
      },
      {
        id: 4,
        title: 'Menú Interactivo y Presentación Formateada',
        description: 'Arma la interfaz de línea de comando que permita al usuario interactuar continuamente con la aplicación.',
        tasks: [
          'Implementar bucle while con menú principal',
          'Formatear salidas con tablas o líneas separadoras',
          'Mostrar advertencia si los gastos superan el 80% de los ingresos',
        ],
        hint: 'Usa f-strings para alinear columnas con formato monetario $ {:,.2f}.',
        solutionSample: `def mostrar_reporte(resumen):
    print("=" * 40)
    print("        REPORTE FINANCIERO MENSUAL")
    print("=" * 40)
    print(f" (+) Ingresos Totales:   \${resumen['ingresos']:,.2f}")
    print(f" (-) Gastos Totales:     \${resumen['gastos']:,.2f}")
    print("-" * 40)
    print(f" (=) Balance Neto:       \${resumen['balance']:,.2f}")
    print("=" * 40)
`,
      },
    ],
    files: [
      {
        name: 'main.py',
        content: `"""
Proyecto: CLI de Finanzas Personales
Tutor: Dra. Elena Vega
Nivel: Básico
"""
import json
from datetime import datetime

# TODO 1: Implementa cargar_datos y guardar_datos
def cargar_datos(ruta="finanzas.json"):
    pass

def guardar_datos(transacciones, ruta="finanzas.json"):
    pass

# TODO 2: Implementa agregar_transaccion
def agregar_transaccion(transacciones, tipo, monto, categoria, descripcion=""):
    pass

def main():
    print("Bienvenido a tu Gestor de Finanzas en Python")
    print("Listo para comenzar el Hito 1!")

if __name__ == "__main__":
    main()
`,
      },
    ],
  },

  // ==========================================
  // SQL - BASICO
  // ==========================================
  {
    id: 'sql-basic-ecommerce',
    title: 'Base de Datos de E-Commerce: Consultas, Filtros y Agregaciones',
    tagline: 'Aprende SQL relacional estructurando tablas, consultas SELECT, filtros WHERE y agrupaciones.',
    description: 'Domina el lenguaje de bases de datos estándar de la industria: diseña las tablas para usuarios, productos y órdenes, realiza inserciones de datos masivas, formula filtros con operadores lógicos, ordenamientos y resúmenes con COUNT, SUM y AVG.',
    level: 'Básico',
    language: 'SQL',
    tutorId: 'valeria-rios',
    estimatedHours: 4,
    tags: ['SQL', 'PostgreSQL/SQLite', 'SELECT', 'WHERE', 'GROUP BY', 'Agregaciones'],
    realWorldImpact: 'Toda aplicación de software interactúa con motores SQL; es la habilidad más solicitada y duradera en la industria tecnológica.',
    milestones: [
      {
        id: 1,
        title: 'Creación de Tablas Relacionales (DDL) con Claves Primarias',
        description: 'Define las tablas clientes, productos y pedidos con tipos de datos correctos y restricciones NOT NULL.',
        tasks: [
          'Crear tabla clientes con id SERIAL PRIMARY KEY, email UNIQUE y fecha_registro',
          'Crear tabla productos con precio_centavos, stock CHECK(stock >= 0)',
          'Crear tabla pedidos con FOREIGN KEY referenciando a clientes',
        ],
        hint: 'Usa restricciones CHECK para validar reglas de negocio a nivel del motor de base de datos.',
        solutionSample: `CREATE TABLE clientes (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    email VARCHAR(150) UNIQUE NOT NULL,
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE productos (
    id SERIAL PRIMARY KEY,
    nombre VARCHAR(150) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    precio NUMERIC(10, 2) NOT NULL CHECK (precio > 0),
    stock INT NOT NULL DEFAULT 0 CHECK (stock >= 0)
);
`,
      },
      {
        id: 2,
        title: 'Consultas de Filtrado con WHERE, LIKE y Operadores Lógicos',
        description: 'Escribe consultas para buscar productos con bajo inventario, clientes registrados recientemente y rangos de precio.',
        tasks: [
          'Buscar productos de categoría "Electrónica" con precio menor a $100',
          'Filtrar clientes con dominios de correo específicos usando LIKE "%@empresa.com"',
          'Ordenar resultados con ORDER BY precio DESC',
        ],
        hint: 'El operador BETWEEN incluye ambos extremos del rango especificado.',
        solutionSample: `SELECT id, nombre, precio, stock
FROM productos
WHERE categoria = 'Electrónica' 
  AND precio <= 100.00
  AND stock > 0
ORDER BY precio DESC;
`,
      },
      {
        id: 3,
        title: 'Agregaciones de Negocio con COUNT, SUM y GROUP BY',
        description: 'Calcula el inventario valorizado total y el número de productos disponibles por categoría.',
        tasks: [
          'Calcular el total de productos por categoría con COUNT(*)',
          'Calcular el valor total del inventario con SUM(precio * stock)',
          'Filtrar categorías con más de 5 productos usando HAVING COUNT(*) > 5',
        ],
        hint: 'WHERE filtra filas antes de agrupar; HAVING filtra los grupos resultantes del GROUP BY.',
        solutionSample: `SELECT 
    categoria,
    COUNT(*) AS total_productos,
    ROUND(AVG(precio), 2) AS precio_promedio,
    SUM(precio * stock) AS valor_inventario
FROM productos
GROUP BY categoria
HAVING COUNT(*) > 2
ORDER BY valor_inventario DESC;
`,
      },
      {
        id: 4,
        title: 'Unión de Tablas con INNER JOIN y LEFT JOIN',
        description: 'Cruza la información de clientes con sus pedidos para saber quién ha comprado y quién no.',
        tasks: [
          'Combinar pedidos y clientes con INNER JOIN para listar compradores activos',
          'Identificar clientes sin compras usando LEFT JOIN y WHERE pedidos.id IS NULL',
          'Calcular el ticket promedio de compra por usuario',
        ],
        hint: 'LEFT JOIN conserva todos los registros de la tabla izquierda aunque no tengan coincidencia en la derecha.',
        solutionSample: `SELECT 
    c.id AS cliente_id,
    c.nombre,
    COUNT(p.id) AS total_pedidos,
    COALESCE(SUM(p.total), 0) AS gasto_acumulado
FROM clientes c
LEFT JOIN pedidos p ON c.id = p.cliente_id
GROUP BY c.id, c.nombre
ORDER BY gasto_acumulado DESC;
`,
      },
    ],
    files: [
      {
        name: 'queries.sql',
        content: `-- Proyecto: Consultas y Agregaciones SQL
-- Tutor: Valeria Ríos
-- Nivel: Básico

-- TODO 1: Define las tablas clientes y productos
CREATE TABLE clientes (
    id INT PRIMARY KEY,
    nombre VARCHAR(100),
    email VARCHAR(100)
);

-- TODO 2: Escribe la consulta para obtener los 5 productos más caros
SELECT * FROM productos;

-- TODO 3: Escribe la consulta con GROUP BY por categoría
-- Tu consulta aquí
`,
      },
    ],
  },
];
