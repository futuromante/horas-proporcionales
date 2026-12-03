# Publicar cambios

El sitio se sirve con GitHub Pages desde la rama `main` (carpeta raíz, sin compilación). Esta lista es para revisar antes de subir cambios.

## Lista de control antes de publicar
- [ ] `node --test tests/*.test.js` pasa completo (Node 20 o posterior).
- [ ] `TZ=UTC node --test tests/*.test.js` también pasa (simula un dispositivo en UTC).
- [ ] Si se tocó `julia/`: `node tests/gen-ref-web-horas.mjs && julia julia/test/runtests.jl` pasa.
- [ ] `node tools-gen-sw.mjs` ejecutado después del último cambio (la versión de la caché cambia).
- [ ] Prueba en subdirectorio: servir la carpeta **padre** con el repo como `horas-proporcionales/` (`python3 -m http.server`) y abrir `http://localhost:8000/horas-proporcionales/`: sin errores de consola, manifiesto sin errores, instalable, service worker con alcance `/horas-proporcionales/`, funciona sin conexión.
- [ ] Sin GPS y con zona `Etc/UTC` aparece el aviso de elegir ciudad; tras elegirla, queda guardada.
- [ ] Auditoría de privacidad sobre los archivos versionados (`git ls-files`): sin rutas locales, nombres de usuario o de máquinas, IP, correos personales ni claves. Por ejemplo:
      `git ls-files -z | xargs -0 grep -n -I -i -E '/home/|/workspace|C:\\\\Users|[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}|api[_-]?key|token|password|ghp_|sk-'`
      (las coincidencias en fixtures o en textos de la Bibliografía se revisan a mano).
- [ ] Enlaces de la Bibliografía revisados de nuevo (los pendientes figuran en `docs/FUENTES-VERIFICADAS.md` § 8).
- [ ] README (es/en), `LICENSE` (MIT, código) y `LICENSE-CONTENT` (CC BY 4.0, textos y dibujos) presentes.

## Publicación
Pages está activado con origen `main` y carpeta `/`. Cada `git push` a `main` actualiza el sitio en 1–2 minutos:
<https://futuromante.github.io/horas-proporcionales/>. El sitio es estático (sin compilación) y `.nojekyll` ya está.

## Después de publicar un cambio
- [ ] Abrir el enlace en un teléfono: instalar la PWA, cortar la red y comprobar que sigue funcionando.
- [ ] Comprobar en *Ajustes* que la ubicación elegida se conserva al reabrir.
