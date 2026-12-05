# Reforma del chalet

App para organizar la reforma de la casa: planos por planta, estancias con medidas, fotos y revisión, materiales con cálculo por m², presupuesto por capítulos y fases (con o sin factura), guía de obra y vista 3D.

- **Web:** https://alvaromorente1212-cyber.github.io/chaletreforma/
- **Datos:** Supabase (proyecto `tablero-equipo`), tablas `rf_*` y bucket privado `rf-media`. Nada de la casa se guarda en este repositorio.
- **Acceso:** email y contraseña (cuentas creadas por el administrador con contraseña provisional, que se cambia al entrar la primera vez). Solo entran los emails de la tabla `rf_miembros`. El enlace mágico está programado pero apagado (`enlace: true` en `js/config.js` lo activa; antes hay que poner la URL de la web en Authentication › URL Configuration).

## Estructura

| Archivo | Qué hace |
|---|---|
| `index.html` | Página, estilos y pantalla de entrada |
| `js/config.js` | URL y clave publicable de Supabase |
| `js/supa.js` | Sesión, lectura y escritura con sincronización en tiempo real, fotos privadas con URLs firmadas |
| `js/kb.js` | Conocimiento de reforma: capítulos, materiales, avisos, guía, normativa |
| `js/core.js` | Estado, cálculo de superficies, presupuesto (importes sin IVA, IVA por partida, con IVA y a pagar, colchón) y avisos |
| `js/plan3d.js` | Planos SVG editables, hoja de toma de datos, DXF y vista 3D (three.js) |
| `js/ayudas.js` | Ayudas, subvenciones y deducciones (fuentes oficiales), simulador de lo que vuelve y novedades semanales (tabla `rf_novedades`; cambios a fichas en `rf_ayudas`) |
| `js/comousar.js` | Guía de uso de la app |
| `js/ui.js` | Pantallas y acciones |
| `supabase/schema.sql` | Tablas, políticas RLS y bucket |

Sin paso de compilación: GitHub Pages sirve los ficheros tal cual.

## Configuración en Supabase (una vez)

1. **Authentication › URL Configuration:** poner `https://alvaromorente1212-cyber.github.io/chaletreforma/` como *Site URL* y añadirla a *Redirect URLs*.
2. **Correos a otras personas:** el servidor de correo que trae Supabase solo envía a miembros del equipo de la organización. Para que le llegue el enlace a alguien más, o se le invita al equipo (Organization › Team) o se configura un SMTP propio (Authentication › Emails › SMTP Settings; sirve Gmail con contraseña de aplicación).
3. **Opcional, código en el correo:** en *Authentication › Emails › Magic Link* añadir `{{ .Token }}` a la plantilla. Así también se puede entrar escribiendo el código.

## Dar acceso a alguien

```sql
insert into public.rf_miembros (email, nombre) values ('correo@ejemplo.com', 'Nombre');
```
