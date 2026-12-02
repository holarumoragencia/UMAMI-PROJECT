# Umami Projects — Videos

Videos hechos con [Remotion](https://www.remotion.dev/):

- **UmamiEscala**: vertical 1080×1920, 35 s, 30 fps.
- **PuntoMuerto**: LinkedIn 4:5 (1080×1350), 54 s, 30 fps. Explica el punto muerto con los datos del ejemplo ficticio de la guía de Umami Academy. Copy del post en `copys/punto-muerto-linkedin.md`.

## Uso

```bash
npm install
npm run studio   # previsualizar y editar en el navegador
npm run render   # genera out/umami-escala.mp4
npm run render:punto-muerto   # genera out/umami-punto-muerto.mp4
```

## Estructura

- `src/UmamiEscala.tsx`: guion, escenas y duraciones (en frames, 30 = 1 s).
- `src/PuntoMuerto.tsx`: video del punto muerto (guion, gráfico y cifras en la lista `ESCENAS` al final).
- `public/fotos/`: fotos recortadas de la guía del punto muerto.
- `src/componentes.tsx`: paleta de marca, texto animado, bloques de color y clips.
- `public/clips/`: clips de stock recortados a 1080×1920.
- `public/brand/`: logo.

Para cambiar un texto, un color o un clip, editá la escena correspondiente en `src/UmamiEscala.tsx` y volvé a renderizar.
