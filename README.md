# Cordobazo

Un mapa de un año para aprender economía y política.

Página estática (HTML, CSS y JavaScript, sin dependencias ni paso de build) con un plan de un año para aprender economía y política: estaciones por concepto, qué toca cada semana, links a cada recurso, notas propias con formato, tarjetas de repaso espaciado, cronómetro y registro de horas, búsqueda, progreso guardado en el navegador y un asistente de IA que conecta el modelo que elijas.

[![Deploy en Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https://github.com/Facundo-Gauna/Cordobazo)


## Cómo funciona para quien lo usa

Cualquiera puede abrir la página y usarla sin crear una cuenta. No hay base de datos ni servidor que guarde nada de nadie:

- **Tus datos quedan en tu navegador.** Progreso, notas, tarjetas, horas y charlas con la IA se guardan en el `localStorage` de cada persona. Quien publica la página no los ve ni los recibe.
- **Tu plan arranca cuando entrás.** La primera vez, la fecha de inicio es el lunes de esa semana. Se cambia en "Cómo vas".
- **La IA es con tu propia clave o tu modelo local.** La clave queda en tu navegador y se manda directo al proveedor que elegiste (o por el proxy de la página, si lo activás). Cada uno paga lo suyo.
- **Para seguir en otro dispositivo, usá el respaldo.** "Bajar respaldo" te da un archivo; lo guardás donde quieras (Drive, mail, un chat tuyo) y en el otro dispositivo lo cargás con "Combinar las dos cosas". Detalles en [Tu progreso](#tu-progreso).
- **Si borrás los datos del navegador, se pierde el avance** que no hayas respaldado. La página te recuerda bajar un respaldo cada 7 días.

## Archivos

```
index.html            estructura de la página
css/styles.css        estilos (tema claro, oscuro o automático)
js/data.js            TODO el contenido: líneas, etapas, estaciones y recursos
js/study.js           repaso espaciado, horas y racha, combinar respaldos (sin interfaz)
js/ai.js              conexión con el modelo de IA (Claude, OpenAI, Gemini, locales…)
js/app.js             lógica: mapa, semana actual, panel, asistente, progreso, respaldo
js/lab.js             el Laboratorio (cuatro modelos para tocar) y el glosario
api/chat.js           proxy OPCIONAL para la IA (función de Vercel)
package.json          solo marca el proyecto como módulos ES para api/chat.js; no hay nada que instalar
sw.js                 copia para uso sin conexión (solo en tu dominio)
manifest.webmanifest  permite "Agregar a pantalla de inicio" en el celular
icon.svg, icon-*.png  íconos
img/guilloche*.svg     rosetones de billete que decoran la portada y el panel de cada estación
icon.svg, icon-*.png, favicon-32.png   el ícono: un engranaje y un libro, por los obreros y estudiantes del Cordobazo de 1969
vercel.json           encabezados de seguridad y caché del service worker
LICENSE               licencia MIT
CONTRIBUTING.md       cómo proponer temas, recursos o cambios
.gitignore            deja afuera claves, .env, la carpeta .vercel y los respaldos bajados
```

## Probarlo en tu computadora

Abrí `index.html` con doble clic: funciona sin servidor (el asistente también, salvo con el proxy). Para probar también el modo sin conexión hace falta un servidor local:

```
npx serve .
```

## Subirlo a GitHub y Vercel

1. Descomprimí el zip en una carpeta nueva. Abrí `LICENSE` y cambiá `[TU NOMBRE]` por tu nombre o tu usuario de GitHub.
2. Creá un repositorio público vacío en GitHub llamado `cordobazo` (sin README ni licencia, porque ya vienen en esta carpeta).
3. Desde esta carpeta, cambiando `TU-USUARIO` por tu usuario de GitHub:

   ```
   git init
   git add .
   git commit -m "Primera versión de Cordobazo"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/cordobazo.git
   git push -u origin main
   ```

4. En vercel.com elegí "Add New… > Project", importá el repositorio y dejá todo como viene (Framework Preset: Other, sin Build Command, Output Directory vacío). Cada `git push` vuelve a publicar.
5. **No cargues ninguna clave en las variables de entorno de Vercel.** En un deploy público, cada persona trae la suya. Ver [El proxy opcional](#el-proxy-opcional-apichatjs).

También se puede publicar sin GitHub, desde la terminal:

```
npm i -g vercel
vercel          # la primera vez te pide iniciar sesión y crear el proyecto
vercel --prod   # publica la versión final
```


## Asistente de IA

En la sección **Asistente de IA** elegís proveedor, modelo y clave. Después, cada estación tiene "Preguntale a la IA" y hay un asistente general (botón en "Esta semana"). El asistente recibe, como contexto, la estación abierta (qué aprender, por qué, recursos, lo que ya viste), tus notas de esa estación y tu progreso. Modos: charla libre, explicar simple, repaso con preguntas, revisar tu respuesta a un ejercicio y generar ejercicios. Las respuestas llegan de a poco (streaming), se pueden parar, copiar o pasar a tus notas.

### Proveedores

| Proveedor | URL base | Clave | Notas |
|---|---|---|---|
| Claude (Anthropic) | `https://api.anthropic.com` | sí, de [platform.claude.com](https://platform.claude.com/) | Modelos sugeridos: `claude-opus-5-5` (el más capaz), `claude-sonnet-5-5`, `claude-haiku-5-5` (el más barato, alcanza para repasos). La página manda el encabezado `anthropic-dangerous-direct-browser-access: true`, que Anthropic exige para pedidos desde el navegador. Con Opus 5.5 y Sonnet 5.5 pide además la red de respaldo del servidor (`fallbacks: "default"`): si el modelo rechaza una pregunta por error, responde otro modelo. Si tu cuenta no la acepta, la página reintenta sin ella. |
| OpenAI | `https://api.openai.com/v1` | sí | Tocá "Probar y ver modelos" y elegí uno de la lista. |
| Google Gemini | `https://generativelanguage.googleapis.com/v1beta/openai` | sí, de AI Studio | Usa el modo compatible con OpenAI. |
| OpenRouter | `https://openrouter.ai/api/v1` | sí | Una clave para modelos de muchas empresas. |
| Groq | `https://api.groq.com/openai/v1` | sí | |
| Ollama | `http://localhost:11434/v1` | no | Gratis y privado. Ver CORS abajo. |
| LM Studio | `http://localhost:1234/v1` | no | Prendé el servidor local y activá "Enable CORS" en su configuración. |
| Otro | la que termine en `/v1` | según el servidor | Cualquier servidor con la API de OpenAI: vLLM, llama.cpp, LocalAI, Mistral, DeepSeek… |

### Dónde queda la clave

- En `localStorage` (clave `mapa-ia-config-v1`) solo si tildás "Recordar la clave"; si no, en `sessionStorage` y se borra al cerrar el navegador.
- Nunca va en el respaldo. Las charlas sí van en el respaldo, guardadas junto con tu progreso (`chats`).
- Cualquier script o extensión con acceso a la página podría leerla: usá una clave con límite de gasto. "Olvidar configuración y clave" la borra del navegador.

### CORS: cuándo hace falta configurar algo

El navegador solo deja que la página hable con un servidor que lo permita (CORS).

- **Claude, OpenAI, OpenRouter, Groq:** aceptan pedidos directos desde el navegador. No hace falta nada.
- **Gemini u otro proveedor que falle con "no pudo conectarse":** activá el proxy (ver abajo).
- **Ollama:** por defecto solo acepta páginas de `localhost`. Para usarlo desde tu página en Vercel, decile qué dominio aceptar con `OLLAMA_ORIGINS` (sin barra al final) y reiniciá Ollama:
  - macOS: `launchctl setenv OLLAMA_ORIGINS "https://tu-proyecto.vercel.app"` y cerrá y abrí la app de Ollama.
  - Windows: agregá la variable de entorno de usuario `OLLAMA_ORIGINS` con ese valor (Configuración > Variables de entorno) y reiniciá Ollama.
  - Linux con systemd: `sudo systemctl edit ollama`, agregá `[Service]` y `Environment="OLLAMA_ORIGINS=https://tu-proyecto.vercel.app"`, y después `sudo systemctl restart ollama`.
  - Comprobalo con `curl -si -H 'Origin: https://tu-proyecto.vercel.app' http://127.0.0.1:11434/api/version`: la respuesta tiene que traer `Access-Control-Allow-Origin`.
  - No uses `*`: dejaría que cualquier página que visites use tu Ollama.
- **Modelos locales en general:** Chrome puede pedirte permiso para que la página acceda a la red local; aceptalo. El proxy no sirve para modelos locales, porque corre en Vercel y no ve tu computadora.

### Política de seguridad del navegador (CSP)

`vercel.json` le dice al navegador que solo ejecute los scripts de este mismo sitio. Así, aunque una respuesta de la IA o un respaldo trajera código escondido, el navegador no lo corre, y tu clave queda más protegida. Las conexiones salientes quedan abiertas a cualquier dirección `https:` o `http:` para que funcione el modelo que elijas, incluidos los locales. Si agregás un script o una fuente de otro sitio, sumalo en `script-src` o `font-src`, o la página no lo va a cargar.

### El proxy opcional (`api/chat.js`)

Es una función de Vercel que reenvía el pedido al proveedor. Se usa marcando "Usar el proxy de esta página" en las opciones avanzadas. Sirve para dos cosas:

1. **Un proveedor que no acepta pedidos desde el navegador.** La clave sigue en tu navegador y viaja por el proxy.
2. **Guardar la clave en Vercel en vez del navegador (solo para un deploy privado).** Cargá en Vercel (Project > Settings > Environment Variables) la clave (`ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY` o `GROQ_API_KEY`) y **también** `PROXY_TOKEN`, una contraseña inventada por vos. En la página dejá la clave vacía y poné esa contraseña. Sin `PROXY_TOKEN` el proxy se niega a usar la clave de Vercel, porque cualquiera que abra tu página podría gastar tu saldo.

> **En un deploy público no uses esta opción.** No cargues `ANTHROPIC_API_KEY`, `OPENAI_API_KEY` ni ninguna otra clave en las variables de Vercel: si la contraseña del proxy se filtra, cualquiera gasta tu saldo. Sin claves cargadas, el proxy solo reenvía la clave que trae cada persona, y lo único que te cuesta es el uso de funciones de Vercel, que en el plan gratis alcanza para esto.
>
> Si preferís que ninguna clave ajena pase por tu deploy, borrá la carpeta `api/` y `package.json`. La IA sigue funcionando directo desde el navegador con Claude, OpenAI, OpenRouter, Groq y los modelos locales; solo Gemini u otro proveedor que no acepte pedidos desde el navegador deja de andar.

Protecciones: solo reenvía por HTTPS a los proveedores de la tabla (sumá otros con `PROXY_EXTRA_HOSTS=api.mistral.ai,api.deepseek.com`), solo atiende pedidos de su propia página, pasa únicamente los encabezados necesarios y limita el tamaño del pedido. Si definís `PROXY_TOKEN`, todo pedido sin esa contraseña se rechaza. Los pedidos con streaming pueden durar más que el límite por defecto de las funciones de tu plan; si una respuesta larga se corta, subí la duración máxima en la configuración de funciones de Vercel.

Si no vas a usar el proxy, podés borrar la carpeta `api/` y `package.json`: el resto funciona igual.

## Herramientas para estudiar

- **El diseño** imita una página de diario económico y político: titulares en Libre Caslon, filetes de diario, una franja de indicadores arriba (avance, semana, horas contra tu ritmo, racha, tarjetas del día), rosetones de billete y, en "Cómo vas", un hemiciclo donde cada banca es una estación que se llena cuando la terminás. El mapa conserva la forma de plano de subte. Cada gráfico lleva un titular que dice la conclusión y la fuente abajo, como en los diarios.
- **Laboratorio.** Cuatro modelos para tocar: oferta y demanda (con precio máximo y faltante), el multiplicador del gasto, la inflación y lo que compra tu plata (un pan por cada unidad, al estilo de los isotipos de Otto Neurath) y un mapa político de dos ejes (Nolan) que se compara con los ejes de Bobbio. Cada uno tiene pasos de a uno, un desafío, una pregunta con devolución y el link a su estación. Está inspirado en las explicaciones explorables de Nicky Case y en las figuras paso a paso del libro CORE.
- **Glosario.** 40 términos con definiciones cortas. Aparecen en el panel de cada estación como "Conceptos clave", en el Laboratorio y en la búsqueda.

- **Esta semana** arranca con una franja de hoy: tarjetas para repasar, horas de la semana contra lo que pide tu ritmo, racha, temas que marcaste como flojos y un aviso si hace más de 7 días que no bajás un respaldo.
- **Tarjetas de repaso.** En cada estación podés crear tarjetas (pregunta y respuesta) a mano, pedirle a la IA que proponga unas cuantas sobre la estación, o tocar "Hacer tarjetas" en una respuesta del chat. Las de la IA se revisan antes de guardarlas. El repaso usa una versión simple del algoritmo SM-2 (el de Anki): "Otra vez" la muestra de nuevo al final, "Difícil", "Bien" y "Fácil" la mandan a 1, 2 o 4 días la primera vez y después estiran el intervalo según cuánto te cuesta. Una tarjeta cuenta como firme cuando su próximo repaso queda a 21 días o más. Atajos en el repaso: barra espaciadora para ver la respuesta, 1 a 4 para calificar.
- **¿Cuánto lo entendés?** Poco, más o menos o bien, en cada estación. Las que marcás con "poco" aparecen en "Para reforzar", y el asistente lo tiene en cuenta.
- **Cronómetro.** "Empezar a medir" en una estación sigue contando aunque cierres el panel o recargues la página; se ve arriba, en la barra. Si quedó prendido, al pararlo se cortan las horas en 4. Los botones de ±15 min corrigen o suman tiempo sin cronómetro. En "Cómo vas" hay un gráfico de las últimas 12 semanas con la línea de lo que pide tu ritmo, que también se puede ver como tabla.
- **Búsqueda** en la portada (atajo: tecla `/`): busca en estaciones, recursos, tus notas y tus tarjetas, sin importar acentos ni mayúsculas.
- **Notas con formato.** Se escriben en Markdown simple (negrita, listas, títulos) y "Ver con formato" las muestra prolijas. Las fórmulas van en texto (por ejemplo `PBI = C + I + G + X - M`): no hay LaTeX, a propósito, para no sumar una librería externa pesada que además no funcionaría sin conexión.

## Tu progreso

- Se guarda en el `localStorage` del navegador, con la clave `mapa-eco-pol-v1`. Es por dominio y por navegador: lo que marques en la versión de Claude no aparece en la de Vercel, y lo del celular no aparece en la computadora.
- Para pasarlo de un lugar a otro, o para no perderlo, usá **Bajar respaldo** y **Cargar un respaldo** en la sección "Cómo vas". El archivo es un JSON con tus marcas, notas, tarjetas, horas, charlas con la IA, fecha de inicio y ritmo. No incluye la configuración ni la clave de la IA.
- Antes de importar o borrar, la página guarda una copia del estado anterior en `mapa-eco-pol-v1-antes-de-importar` o `mapa-eco-pol-v1-antes-de-borrar`.
- **Varios dispositivos.** Bajá el respaldo en uno (en el celular, "Compartir respaldo" lo manda a Drive, al mail o a un chat tuyo) y cargalo en el otro con **Combinar las dos cosas**: suma lo terminado y los recursos vistos, se queda con la versión más reciente de cada tarjeta, junta las charlas sin repetir mensajes, toma el mayor registro de cada día y estación (así el mismo registro no se cuenta dos veces) y, si una nota es distinta en cada lado, deja las dos una debajo de la otra. La fecha de inicio, el ritmo y el tema quedan como en el navegador donde cargás.
- **Por qué no hay sincronización automática.** Hacerla con un Gist de GitHub obligaría a guardar un token de GitHub en el navegador, con el mismo riesgo que una clave de IA, y a resolver qué pasa si cambiaste lo mismo en dos lados. Si algún día la querés, el camino más prolijo es una base de datos con inicio de sesión (por ejemplo Supabase, o Vercel KV detrás de una función con contraseña) que guarde el mismo JSON del respaldo y use la función de combinar de `js/study.js`.

## Cambiar el contenido

Todo está en `js/data.js`, explicado al principio del archivo.

- No cambies el `id` de una estación: el progreso guardado lo usa.
- Las marcas de cada recurso se guardan por su link. Si cambiás un link, esa marca se pierde; el resto queda igual.
- Las semanas (`w`) están escritas para el plan de 1 año. Los ritmos de 18 meses y 2 años las estiran solos.
- La copia sin conexión siempre busca primero la versión publicada, así que cada deploy se ve al recargar. Si agregás o sacás archivos, actualizá la lista `FILES` de `sw.js` y subí su `VERSION`.

## Aportes y licencia

Para proponer temas, recursos o cambios, mirá [CONTRIBUTING.md](CONTRIBUTING.md). Todo el contenido está en `js/data.js`, así que la mayoría de los aportes son un cambio en ese archivo.

El código se publica con licencia MIT (ver `LICENSE`). Los libros, cursos y videos enlazados son de sus autores; el mapa solo pone el link a sus páginas oficiales.

## Revisado

Links verificados en sus páginas oficiales el 18 de diciembre de 2026, salvo los foros de Reddit y Stack Exchange, que no se pudieron abrir para revisar.

El asistente se probó con respuestas simuladas de Claude y de servidores compatibles con OpenAI (incluido el formato de Ollama), y el proxy con pedidos simulados. No se probó todavía contra los servidores reales ni en un deploy de Vercel.

Las tarjetas, el cronómetro, la búsqueda, el gráfico y la combinación de respaldos se probaron con un navegador simulado (jsdom), sin ver el diseño en un navegador real.
