# TRASANDINO

Un juego de terror e historia en primera persona, en el navegador.

Mendoza, sobre las vías del viejo Ferrocarril Trasandino. Siete estaciones, desde Cacheuta hasta Las Cuevas y el túnel de la cumbre, en el límite con Chile. Cada capítulo cuenta un pedazo de la historia del tren, y en cada uno aparece el Futre, el hombre sin cabeza.

**Jugar:** https://robertozapata-has.github.io/Trasandino/

## Instalarlo en el cel

Entrá a la página desde el celular y tocá **Instalar en el cel**. Te queda como una app más, con su ícono, y se abre a pantalla completa.

Ya instalado, ese mismo botón pasa a decir **Jugar sin internet**: baja los 7 capítulos (unos 35 MB) para que se puedan jugar sin conexión. Si no lo tocás, igual se va guardando cada capítulo a medida que lo jugás.

## Capítulos

1. Cacheuta (`cacheuta.html`)
2. Guido (`guido.html`)
3. Potrerillos (`potrerillos.html`)
4. Uspallata (`uspallata.html`)
5. Punta de Vacas (`puntavacas.html`)
6. Puente del Inca (`puentedelinca.html`)
7. Las Cuevas y el túnel, el final (`lascuevas.html`)

La portada (`index.html`) lleva a todos. Al terminar cada capítulo, un botón te pasa al siguiente.

## Controles

- **WASD / flechas:** caminar
- **Mouse:** mirar (hacé clic en la pantalla para capturar el mouse)
- **E:** interactuar
- **Shift:** correr

Se juega mejor con auriculares.

## Cómo está hecho

- three.js r128 con un shader toon propio.
- Los escenarios se modelaron en Blender: modelado procedural por script, horneado de luz y AO, y exportación a GLB. Después se embeben como JS en base64 (`*_model.js`).
- `fuente/` tiene los scripts que arman cada capítulo, para el que quiera ver cómo funciona por dentro.

## Jugar en tu compu

Descargá el repo y abrí `index.html` en el navegador. Si algún navegador bloquea los archivos locales, levantá un servidor simple en la carpeta:

```
python -m http.server
```

y entrá a http://localhost:8000.

---
Hecho por Roberto Zapata.
