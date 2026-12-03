# Auditoría final — nueva web frente a la original

**Negocio:** Kosmetik am Marktplatz · Nadja Gambino · Hauptstraße 122, 69469 Weinheim
**Fecha:** 30.08.2026
**URL pública:** https://kosmetik-am-marktplatz.geraldhe21.workers.dev

---

## 1. Web anterior — problemas importantes

Detalle completo y con fuentes en `docs/source-audit.md` (§9). Los más graves:

### Legales
1. **No existía Datenschutzerklärung.** `/datenschutz/` devolvía 404.
2. Impressum incompleto, con el marcador de plantilla `[bitte eintragen]` publicado.
3. Identificador fiscal etiquetado como USt-IdNr pero con formato de Steuernummer.

### Errores de contenido
4. **El mapa de «Ihr Weg zu uns» apuntaba a la Puerta de Brandeburgo, en Berlín** (52.516270, 13.377778) — a unos 500 km del estudio.
5. `Aktuelles` y `Produkte`, ambas en la navegación principal, estaban **completamente vacías**.
6. `Maria Galland Shop` contenía únicamente un banner del socio.
7. Una imagen rota del CMS publicada como si fuera contenido.
8. La metadescripción anunciaba **Permanent Make-up y Massage**, y las palabras clave **Pediküre y Maniküre** — ninguno de esos servicios existe en la web ni en la lista de precios.
9. La metadescripción usaba **«Nadja Pilz»**, un nombre que ya no coincide con el del Impressum.
10. La foto principal era **stock de la plantilla IONOS**, mientras 12 fotos reales del estudio estaban escondidas en una subpágina de tercer nivel.

### Conversión
11. **El formulario de contacto prohibía expresamente pedir cita:** «Kontaktformular (Bitte KEINE Terminanfragen)». La única vía era el teléfono.
12. No existía ningún sistema de solicitud de cita.
13. Los Gutscheine se mencionaban dos veces **sin ninguna forma de comprarlos**.
14. Los precios vivían en `/behandlungen/preise/`, a tres niveles de profundidad.
15. Ninguna llamada a la acción visible en la parte superior.

### Técnica, accesibilidad y SEO
16. `maximum-scale=1` en el viewport, que **bloquea el zoom** — barrera de accesibilidad.
17. Fotografías servidas a 105×158 px; sin `srcset` ni formatos modernos.
18. Sin datos estructurados ni canonical propio.
19. Enlaces de administración («Login», «Seite bearbeiten») visibles para el visitante.

---

## 2. Nueva web — qué se ha mejorado

- **Una sola decisión por pantalla** y cinco destinos en la navegación, siempre visibles, también en móvil.
- **Termin-Assistent de tres pasos** con fecha y hora exactas, alternativa opcional y resumen que se escribe solo. Sustituye al «no pida cita aquí» de la web anterior.
- **Configurador de tratamiento** que reproduce la regla real de la lista de precios y calcula el importe exacto antes de contactar.
- **Diez subpáginas de tratamiento**, cada una con su propio FAQ y su propio asistente con la behandlung ya seleccionada — sin devolver al visitante a la portada.
- **Tienda de Gutscheine** con vista previa en vivo del vale y proceso de compra completo.
- **Lista de precios en el segundo nivel**, legible y enlazada desde todas partes.
- **Las 12 fotografías reales del estudio** pasan al primer plano; se retira la foto de stock.
- **Datenschutzerklärung** que describe el tratamiento técnico real de esta web.
- **Mapa correcto** de Weinheim y con carga en dos pasos por privacidad.
- Zoom desbloqueado, contraste AA verificado, foco visible, navegación por teclado.
- Imágenes en WebP con `srcset`, tipografías propias, sin peticiones a terceros.
- Datos estructurados `BeautySalon`, canonical, Open Graph, sitemap.
- `X-Robots-Tag: noindex, nofollow, noarchive` en **todas** las respuestas, más CSP, HSTS y demás cabeceras de seguridad.

---

## 3. Identidad conservada

Lo que ya existía y se ha mantenido o rescatado:

| Elemento | Origen |
|---|---|
| Nombre, titular, dirección, teléfono | Impressum y pie de la web original |
| **El rótulo de la pared del estudio** («KOSMETIK» en versales + «am Marktplatz» cursivo) | Fotografía real del empleado — es la única marca gráfica que el negocio posee |
| **Champán/oro mate** como color de marca | Muestreado de las letras aplicadas en la pared |
| **Turquesa** como acento funcional | Los pañuelos del uniforme y los tapones de las ampollas Maria Galland |
| Crema, albaricoque, rosa palo, terracota | Paredes y suelo del estudio, en las fotos |
| Carácter geométrico de la tipografía | La web anterior usaba Josefin Sans; se conserva el carácter, no el archivo |
| Trato de usted, tono cálido y sereno | Textos originales del negocio |
| Frases propias | «Unser Gesicht ist der Spiegel der Seele», «Verschenken Sie Entspannung», «die Hektik des Alltags vergessen», entre otras |
| Precios, horarios, equipo, Maria Galland | Sin una sola modificación |

**No se ha inventado logotipo.** El favicon es una figura abstracta de entramado, no un símbolo que pueda confundirse con una marca.

---

## 4. Exploración creativa

Se desarrollaron tres direcciones antes de escribir la interfaz.

### Dirección A — «Die Schwelle» (el umbral) — **elegida**
El negocio se llama literalmente «Cosmética en la plaza del mercado» y su propio texto promete dejar atrás «die Hektik des Alltags». La web escenifica ese paso: empieza en la plaza de Weinheim —adoquines, casas de entramado, gente— y entra en una sala en silencio. La temperatura de color se calienta al avanzar, y la geometría del entramado se reduce a finas escuadras de esquina.

### Dirección B — «Die Ampulle»
El estudio trabaja con las ampollas monodosis de Maria Galland. La web como una gradilla de ampollas: cada tratamiento una dosis con su color, retícula precisa, lenguaje casi farmacéutico.
**Descartada** porque el protagonismo pasaba a una marca ajena y porque el registro clínico contradice lo que muestran las fotos: un Altbau cálido con araña de cristal, mimbre y suelo de terracota.

### Dirección C — «Der Terminkalender»
El estudio funciona al 100 % con cita previa. La web como una agenda abierta: fichas, franjas horarias, el tiempo como material.
**Descartada** porque el negocio **no publica horas de apertura** — sólo «Termine nach Vereinbarung». Una agenda visual sin horas o queda vacía u obliga a inventarlas. Su mejor idea (el tiempo como material) sobrevive en las duraciones del asistente.

### Por qué ganó la A
Nace de tres hechos verificables y no transferibles: el **nombre**, la **ubicación** (geocodificación: el edificio está a unos 20 m del Marktplatz, en esquina) y el **texto propio** del negocio. Además es la única que aprovecha las dos fotografías más valiosas que tienen: la plaza de Weinheim y el rótulo de su pared.

---

## 5. Dirección de arte

### Design Thesis
> **«Vom Marktplatz in die Ruhe.»** El visitante debe sentir que cruza un umbral: fuera, la plaza; dentro, tiempo y silencio. Cálido, señorial y artesanal — nunca clínico.

### Concepto visual
El **entramado (Fachwerk)** de las casas del Marktplatz, reducido a su mínima expresión: líneas finas y **escuadras de esquina** en lugar de esquinas redondeadas. Aparece como marca de encuadre en tarjetas, imágenes y paneles, como trama diagonal en la vista previa del mapa y del vale, y como barra de cabecera de sección.

### Composición
- El Hero **no** es un 50/50 de texto e imagen: una franja apaisada de la plaza, el titular **cruzando el borde inferior de la foto** (el umbral literal), y debajo dos columnas asimétricas.
- Los tratamientos son **una lista de precios impresa**, con línea de puntos y ficha por fila — no una rejilla de tarjetas iguales.
- La galería es un mosaico asimétrico con piezas dobles.
- La zona de citas es un panel de papel sobre fondo de cal.

### Tipografía
- **Marcellus** para titulares: serifa romana inscripcional, de trazo grabado — el equivalente tipográfico del rótulo aplicado en la pared del estudio.
- **Jost** para texto e interfaz: geométrica, de la misma familia de formas que la Josefin Sans que usaba la web anterior, pero legible en tamaños pequeños.
- Ambas **autoalojadas**: cero peticiones a terceros.

### Color
Paleta muestreada de las fotos reales: cal `#F7F2EA`, champán `#B08D63`, albaricoque, rosa palo, terracota, y **turquesa `#2E7F7C`** como único color interactivo. El tono de texto champán se oscureció a `#7A5C3A` para alcanzar 4,5:1 en todas las superficies.

**Tema único claro**, por decisión: el estudio es luz de ventana, paredes de cal y una araña de cristal. Un modo oscuro contradiría su identidad, y además todas las demos recientes del sector recurren a superficies oscuras.

### Iconografía
**13 signos dibujados para este estudio** sobre la misma retícula de 24 px y con el mismo grosor de trazo fino que la escritura grabada: un perfil de rostro, **una araña de cristal para la Luxusbehandlung** (la del recibidor), una gota, olas de algas para Thalasso, una máscara con radios de calor para la Modellage, un cristal facetado para la Microdermabrasion, un pulso con flechas de introducción para la Mesoporación, un reloj de arena, pestañas, cejas y una ampolla. No se ha usado ninguna librería de iconos.

### Motion
Deliberadamente escaso y con intención:
- La franja de la plaza **se queda ligeramente atrás** al desplazarse: refuerza el umbral, no decora.
- El arco de la valoración de Google se dibuja una vez.
- Estados de selección, foco y apertura de acordeones.
- Sin la sucesión de «aparecer desde abajo» que domina las webs de plantilla.
- Todo se desactiva con `prefers-reduced-motion`.

---

## 6. Signature Moment — «Stellen Sie Ihren Termin zusammen»

Un **configurador de precio** construido sobre una regla que el propio negocio publica en su lista de precios:

> «Zusatzbehandlung sind nur mit einer Gesichtsbehandlung kombinierbar»

Funcionamiento: las Zusatzbehandlungen aparecen **bloqueadas y con la razón escrita**; al elegir una Gesichtsbehandlung se liberan y el aviso cambia de tono. El importe total se compone en vivo y el botón traslada la selección completa —tratamiento, variante y extras— al Termin-Assistent mediante parámetros de URL.

Por qué pertenece a **este** negocio y no a otro:
- La regla de combinación es literal de su lista de precios.
- Los importes (60/74/116/55/45/84/100 €, +14/+10/+13/+25 €) son los suyos.
- Responde a la objeción real de un estudio con precios por tratamiento: «¿cuánto me va a costar mi cita?».
- Es un **comparador/configurador**, no un selector de categorías con panel — el patrón que repiten las demos recientes.

---

## 7. Diferenciación frente a demos recientes

Se revisaron las demos de estética más recientes del repositorio antes de diseñar:

| Demo | Su concepto y lenguaje | Qué hace distinto esta demo |
|---|---|---|
| **Beauty Suite** (26.08) | Ciruela oscuro + oro, hero cinematográfico, Cormorant Garamond + DM Sans, «Behandlungs-Kompass» vertical | Tema claro de luz diurna; sin superficie oscura; otra tipografía; el Signature es un configurador de precio, no un compás de categorías |
| **Luxus Beautylounge** (26.08) | «Beauty Canvas», Cormorant + DM Sans, banda de categorías + 21 iconos | Sin metáfora de lienzo ni banda de categorías; los tratamientos son una lista de precios impresa |
| **Kosmetik & Fußpflege am Berliner Platz** (19.08) | Huella dactilar SVG, cita tipográfica grande sobre fondo oscuro | Sin motivo de piel/huella; motivo de entramado del lugar; reseñas como panel de valoración y fichas, no cita sobre oscuro |
| **Salon Lakatos** | Paneles-espejo, tres mundos espaciales | Sin espejos ni mundos; un solo umbral |
| **Shirodhara** | Recorrido de ritual | Sin narrativa de ritual |

Decisiones tomadas expresamente para no repetirse:
- **Marcellus + Jost** — ninguna demo reciente las usa (Cormorant Garamond aparecía en dos).
- **Sin modo oscuro** y sin secciones oscuras salvo el pie y la barra de resultado.
- **Escuadras de esquina** en lugar de esquinas redondeadas, en todo el sistema.
- **Iconos propios**, ninguno de librería (las demos anteriores usaban Lucide o sets genéricos).
- **Lista de precios con línea de puntos** en lugar de rejilla de tarjetas.
- **Mapa con carga en dos pasos** — no aparece en ninguna demo anterior.
- **Tienda de Gutscheine con vista previa en vivo** — elemento nuevo.
- Reseñas: **arco de valoración + ficha de cartulina con clip**, no tarjeta blanca con estrellas amarillas y comillas.

---

## 8. Móvil

Decisiones tomadas específicamente para móvil, no heredadas del escritorio:

- **Cabecera de dos filas, sin menú hamburguesa.** Los cinco destinos quedan visibles siempre; por debajo de 420 px las etiquetas se acortan («Pflege», «Preise», «Studio», «Gutschein», «Termin») en lugar de esconderse.
- El Hero **se recompone**: la franja de la plaza baja de altura, el titular reduce escala y la foto del interior pasa a formato apaisado. En horizontal la franja baja a 130 px para no comerse la pantalla.
- En el Termin-Assistent, **la barra de progreso muestra sólo el paso activo con texto**; los otros quedan como número.
- En el paso 3, **el resumen se coloca antes de los campos**: primero se ve qué se pide, después se escribe.
- Las tarjetas de tratamiento pasan a dos columnas y ocultan la descripción secundaria; por debajo de 380 px, a una columna.
- **Un solo botón flotante** abajo a la derecha (54 px) que despliega cuatro acciones útiles: llamar, pedir cita, gutschein y ruta. **No hay barra fija de CTA a lo ancho.**
- `scroll-padding-top` compensa la cabecera fija, de modo que ningún CTA queda oculto al saltar por anclas — comprobado con una prueba específica.
- Objetivos táctiles de al menos 44 px y respeto de `env(safe-area-inset-bottom)`.
- Comprobado sin desbordamiento horizontal a 320, 360, 390, 430 px, en horizontal, tableta y escritorio.

---

## 9. Conversión

El problema comercial de la web anterior era claro: **prohibía pedir cita por escrito**. El recorrido nuevo:

1. El Hero dice qué, dónde y cuál es el siguiente paso, con el estado del día calculado a partir de los horarios reales.
2. El configurador permite componer el termin y ver el importe **antes** de contactar.
3. Cada tratamiento tiene su subpágina con precio, duración, FAQ y **su propio asistente ya preseleccionado** — sin rebotes a la portada.
4. El asistente son tres pasos: tratamiento → fecha y hora exactas (+ alternativa opcional) → contacto con resumen vivo.
5. El contexto elegido **nunca desaparece**: un ticket persistente muestra área, tratamiento, duración y precio, con un botón discreto «Ändern».
6. El teléfono está presente en cabecera, pie, botón flotante y en cada estado de error.

**No se simula ningún envío.** Mientras el transporte de correo no esté configurado, la API responde 503 y la interfaz ofrece el teléfono y un botón para copiar los datos introducidos, de modo que el visitante no pierde lo escrito. La lógica de transporte está aislada en `anfrageSenden()` y `zahlungStarten()`: conectar Resend o Stripe no obliga a rediseñar nada.

---

## 10. Confianza

- **Perfil de Google verificado de forma inequívoca**: nombre, dirección, teléfono y web devueltos por Google coinciden exactamente con las fuentes oficiales del negocio (`docs/source-audit.md` §8).
- Se muestra **4,7 de 5** con fuente y fecha de consulta.
- **No se muestra el número de reseñas** porque no pudo verificarse.
- **No se ha inventado ninguna reseña, autor, fecha ni avatar.** El carrusel está implementado y probado, y aparece automáticamente en cuanto `src/data/reviews.ts` reciba textos verificados.
- Los tres enlaces a Google se construyen con el **Place ID verificado** y patrones oficiales; los tres se comprobaron con petición real (§12).
- El botón «Bewertung schreiben» apunta al destino oficial de Google para escribir una reseña.
- Datos reales y contrastables en toda la web: precios, horarios, titulación del equipo (2000 y 1982), marca de producto y dirección.
- Los datos estructurados **omiten deliberadamente `aggregateRating`**: sin número de reseñas verificado, publicarlo sería una afirmación incompleta.

---

## 11. Elementos y secciones añadidos

Todos con información verificable:

1. **Configurador de tratamiento** (Signature Moment).
2. **Termin-Assistent** de tres pasos, en la portada, en `/termin` y en las diez subpáginas.
3. **Diez subpáginas de tratamiento** con FAQ propio (la web anterior no tenía ninguna).
4. **Tienda de Gutscheine** con vista previa en vivo y proceso de compra.
5. **Sección de reseñas de Google** con arco de valoración y enlaces oficiales.
6. **FAQ general** de ocho preguntas.
7. **Datenschutzerklärung** (no existía).
8. **Página 404** con salidas útiles.
9. **Botón flotante** de acciones rápidas.
10. **Mapa correcto con carga en dos pasos** y enlace de ruta.
11. **Estado del día** calculado en el navegador a partir de los horarios publicados.
12. Sitemap y `robots.txt`.

---

## 12. Verificación — sólo lo realmente ejecutado

### Comprobaciones automatizadas
- **190 pruebas de Playwright** (95 en escritorio 1440×900 y 95 en móvil Pixel 5 / 390×844), en 6 ficheros.
- **Resultado: 190 de 190 superadas, 0 fallidas** (ejecución completa final).
- Cobertura: carga de las 20 páginas, cabeceras HTTP, 404 propio, metadatos y canonical, datos estructurados, Impressum y Datenschutz, ausencia de datos falsos heredados, las 16 pruebas obligatorias del carrusel, el Termin-Assistent completo, deep-linking contextual, la compra de Gutschein de principio a fin, responsive a 320/360/390/430 px más horizontal, tableta y escritorio, navegación móvil sin hamburguesa, objetivos táctiles, controles sin acción, textos prohibidos, precios y horarios.
- **Accesibilidad:** `axe-core` con las reglas `wcag2a`, `wcag2aa`, `wcag21a` y `wcag21aa` sobre 10 páginas, **sin exclusiones y sin violaciones**. Incluye contraste AA, que detectó dos tonos insuficientes (`--champagner-tief` a 3,92:1 y `--tinte-zart` a 3,03:1); ambos se corrigieron a 4,90:1 y 4,67:1.
- **Control negativo deliberado:** se añadió una prueba que afirmaba que el asistente tiene cuatro pasos. Falló como se esperaba (`Expected: 4, Received: 3`), lo que demuestra que el mecanismo detecta errores reales. La prueba se eliminó acto seguido y no forma parte de la batería.

### Comprobaciones de compilación
- `astro check`: 0 errores, 0 advertencias, 0 sugerencias.
- `tsc --noEmit` sobre el Worker: sin errores.
- `wrangler deploy`: 65 ficheros, Worker de 5,71 KiB (2,36 KiB comprimido).

### Comprobación en la URL pública
Sobre `https://kosmetik-am-marktplatz.geraldhe21.workers.dev`:

- **14 pruebas de Playwright basadas en peticiones HTTP: 14 superadas, 0 fallidas.** Cubren las 9 páginas principales con sus cabeceras, las 10 subpáginas de tratamiento, los ficheros estáticos y los tres endpoints de la API.
- 17 rutas comprobadas además con `curl`: todas 200, salvo `/noexiste` → 404 con página propia.
- `/pruefstand/karussell` → **404**, lo que confirma que el banco de pruebas no llega a producción.
- Cabeceras verificadas en la respuesta pública: `X-Robots-Tag: noindex, nofollow, noarchive`, CSP, HSTS, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.
- `POST /api/termin` → 503 con mensaje honesto; `GET /api/termin` → 405.
- `POST /api/gutschein` → 503 con mensaje honesto.
- Contenido real comprobado en 8 páginas (titular del Hero, precio 116,00 €, «Soin Pureté», Impressum con el identificador fiscal, «DSGVO», «Susanne Eckert», etc.).
- Los cuatro enlaces a Google presentes en el HTML desplegado llevan el Place ID verificado.
- **El HTML publicado coincide byte a byte con la compilación local** (MD5 `bf78a16c…` en ambos), por lo que las pruebas de navegador ejecutadas sobre esa misma compilación describen exactamente el artefacto desplegado.

#### Limitación del entorno de pruebas
El navegador headless de este entorno **no alcanza ningún host externo** (`ERR_CONNECTION_RESET`, comprobado también contra `example.com`), mientras que las peticiones HTTP sí salen. Por eso las 190 pruebas de navegador se ejecutaron contra la **misma compilación y el mismo código de Worker** servidos localmente por `wrangler dev`, y la URL pública se verificó mediante peticiones HTTP y comparación de contenido. No se declara como ejecutado en remoto nada que se haya ejecutado en local.

### No verificado / excluido
- **Texto, autor y fecha de reseñas individuales:** no obtenibles desde este entorno (Google corta la conexión del navegador y sus endpoints internos responden 404/403). No se inventó ninguna.
- **Número total de reseñas de Google:** no obtenido; no se muestra.
- **Correo electrónico del negocio:** no publicado en ninguna fuente; no se inventó.
- **Redes sociales:** existe una página de Facebook, pero no fue posible confirmar su contenido ni su vigencia; no se enlaza.
- **Aparcamiento y accesibilidad del local:** sin datos publicados; no se afirma nada.
- **Duración de los tratamientos distintos del clásico:** sólo 60 y 90 minutos están publicados; el resto se muestra como «nach Absprache».
- **Envío real de correo y cobro real:** no activados; ninguno de los dos se simula.
- **Revisión jurídica de los textos legales:** pendiente por parte de la propietaria.

---

## 13. Siguientes mejoras, por impacto y esfuerzo

1. **Activar el envío de las solicitudes de cita.** *(Impacto alto · esfuerzo bajo)*
   Definir los tres secrets del Worker (`RESEND_API_KEY`, `TERMIN_EMPFAENGER`, `TERMIN_ABSENDER`) y verificar el dominio remitente. El código ya está escrito y aislado; no requiere tocar la interfaz.

2. **Incorporar las reseñas de Google verificadas.** *(Impacto alto · esfuerzo bajo)*
   Basta con pegar texto, autor, valoración y fecha en `src/data/reviews.ts`. El carrusel, ya implementado y probado, aparece solo.

3. **Conectar la compra de Gutscheine con Stripe.** *(Impacto alto · esfuerzo medio)*
   Sustituir `zahlungStarten()` por una Checkout Session y generar el PDF del vale. Todo el recorrido de compra y la vista previa ya están construidos.

4. **Confirmar y completar los datos legales.** *(Impacto medio · esfuerzo bajo)*
   Aclarar si `83 701 962 246` es Steuernummer o USt-IdNr, decidir sobre la participación en arbitraje de consumo y someter la Datenschutzerklärung a revisión jurídica.

5. **Encargar una sesión fotográfica actual.** *(Impacto medio · esfuerzo medio)*
   Las fotos disponibles llegan a 800×533 px como máximo. Imágenes nuevas en alta resolución permitirían un Hero a pantalla completa y una galería mayor sin pérdida de nitidez.
