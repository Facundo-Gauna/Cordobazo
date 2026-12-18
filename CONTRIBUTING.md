# Cómo proponer cambios

Gracias por querer sumar. Todo el contenido del mapa (temas, semanas y recursos) está en un solo archivo, `js/data.js`, así que la mayoría de los aportes se hacen ahí, sin tocar el resto.

## Lo más común: sumar o corregir un recurso

1. Abrí `js/data.js` y buscá la estación (el tema) donde va. Cada estación tiene una lista `x` con sus recursos.
2. Si el recurso se usa en una sola estación, agregalo directo en su lista `x`:

   ```js
   {n:'Nombre del recurso, Autor', u:'https://link-oficial', k:'Libro', g:'Gratis', l:'Español', d:'Una nota corta, opcional.'}
   ```

   Si se usa en varias, agregalo una vez en el diccionario `R` (arriba del archivo) y en cada lista poné `R.tuId`.
3. Campos:
   - `n` nombre que se muestra, con el autor si corresponde.
   - `u` link a la página oficial (editorial, universidad, canal, sitio del autor). Nada de copias no autorizadas.
   - `k` tipo: `Libro`, `Libro en línea`, `Curso`, `Video`, `Podcast`, `Texto`, `Datos`, `Foro` o `Revista`.
   - `g` costo: `Gratis`, `Pago`, `Muestra gratis`, `Inscripción gratis` o `Biblioteca`.
   - `l` idioma, si no es español (opcional).
   - `d` una aclaración útil: cuánto dura, qué capítulo leer, si pide inscripción (opcional).

## Sumar o cambiar una estación

Las estaciones están en la lista `N`, con los campos explicados al principio de `js/data.js`.

- **No cambies el `id` de una estación que ya existe.** El progreso de cada persona está guardado con ese `id`.
- Cambiar el link (`u`) de un recurso hace que se pierda la marca de "visto" de ese recurso. Hacelo solo si el link anterior dejó de funcionar.
- Las semanas (`w`) son las del plan de 1 año. Los ritmos de 18 meses y 2 años las estiran solos.
- `r` lista lo que conviene haber hecho antes. Usá `id` que existan.

## Antes de mandar el pull request

- Abrí `index.html` en el navegador y revisá que el mapa cargue y que tu recurso aparezca en su estación.
- Probá que cada link nuevo abra la página correcta.
- En la descripción del pull request contá qué agregaste y por qué sirve en ese punto del plan.

## Cambios en el código

Bienvenidos también. El proyecto no usa dependencias ni paso de build a propósito, así que preferimos mantenerlo así. Si agregás o sacás un archivo que la página carga, actualizá la lista `FILES` de `sw.js` y subí su `VERSION`.

Nunca subas claves de IA ni archivos `.env` al repositorio.

## Sumar un término al glosario

El glosario es la lista `GLOSS`, al final de `js/data.js`. Cada término tiene `t` (el término), `d` (una definición corta en palabras simples) y `s` (los `id` de las estaciones donde aparece). Si el término es propio de una escuela, decí de quién es la idea ("Para Keynes…"), así no se lee como un hecho.
