# OpenCode Luxafor Orb

**Idiomas:** [English](README.md) · [Français](README.fr.md) · [Русский](README.ru.md) · Español · [Deutsch](README.de.md)

Las versiones inglesa y francesa son las referencias; las versiones rusa, española y alemana se basan en ellas.

Este plugin de OpenCode usa un **Luxafor Orb USB** para mostrar el estado de las sesiones locales de OpenCode. El mismo estado aparece en la interfaz de terminal (TUI) y en OpenCode Desktop.

> **Experimental:** probado con OpenCode 2.7.0 y un Orb en macOS. En Windows 11 ARM64 se validaron la instalación del CLI y sus dependencias; pasaron las 33 pruebas automatizadas y se cargó el módulo HID nativo. No se conectó ningún Orb a Windows, por lo que el control USB en Windows sigue sin verificarse. Linux no está validado. El paquete npm está preparado, pero aún no se ha publicado.

## Funciones

Un color resume las sesiones gestionadas por el servicio local de OpenCode:

| Estado | Color predeterminado | Condición |
|---|---|---|
| `attention` | Rojo `#ff0000` | Hay una solicitud de permiso o un formulario esperando respuesta. |
| `working` | Naranja `#ff8000` | Hay al menos una sesión activa. |
| `idle` | Verde `#00ff00` | No hay un estado de mayor prioridad. |

La prioridad predeterminada es `attention`, después `working` y luego `idle`. Se pueden configurar los colores, la prioridad y el brillo. La interfaz solo muestra un color después de que se acepte el comando USB; ante un error o la pérdida de confirmación, muestra **No disponible**. Que se acepte el comando no garantiza que el Orb haya cambiado de color visiblemente.

El plugin actualiza el estado cada dos segundos y vuelve a intentarlo si el Orb no está conectado. Si falla el descubrimiento inicial del servicio, lo reintenta después de cinco segundos. Si no están disponibles los datos de sesión necesarios, informa del error en lugar de suponer un estado.

Después de una hora continua en estado `idle`, el plugin apaga el Orb. La interfaz muestra **Inactivo — LED apagado**. Al reanudarse una sesión o solicitud, se restaura el color correspondiente. La falta de disponibilidad del servicio pausa el temporizador.

## Alcance y limitaciones

- **Hardware:** Luxafor Orb USB HID con ID de fabricante `04d8`, ID de producto `f372` y un nombre que contiene `LUXAFOR ORB`. Se selecciona el primer dispositivo que coincide.
- **Sesiones y uso simultáneo:** las sesiones y solicitudes se agrupan dentro de un único servicio local compartido de OpenCode. Se puede usar CLI y Desktop a la vez si se conectan a ese mismo servicio. Los servicios separados y las sesiones `--standalone` no se agregan; no se garantiza que varios servicios separados puedan compartir un Orb.
- **API:** el descubrimiento de los slots usa una ruta de diagnóstico de OpenCode que puede cambiar. No se garantiza la compatibilidad con otras versiones; las dependencias de OpenCode están fijadas en 2.7.0.
- **Desktop:** la interfaz usa la API experimental de plugins de OpenCode Desktop y solicita la capacidad `server-rpc`. Desktop puede pedir autorización.
- **HID:** el comando de color fijo sigue la [referencia HID de Luxafor Flag](https://luxafor.com/help/developers/luxafor-flaghid-reference/). El Orb usado durante el desarrollo aceptó el comando en macOS; otros modelos y plataformas no están verificados.

## Requisitos

1. OpenCode **2.7.0** con el servicio local compartido disponible.
2. Node.js y npm. Las pruebas de desarrollo se ejecutaron con Node.js 22 en macOS; no se ha establecido una versión mínima de Node.js para todo el proyecto.
3. Un Luxafor Orb conectado por USB.
4. Permisos de acceso HID. `node-hid` incluye componentes nativos, por lo que los binarios disponibles, la arquitectura y las herramientas de compilación dependen de la plataforma.

### Notas por plataforma

- **macOS:** se detectó un Orb y aceptó un comando USB. Se recomienda comprobar visualmente cada color.
- **Windows 11 ARM64:** se validaron la instalación del CLI y las dependencias, pasaron las 33 pruebas automatizadas y se cargó el módulo HID nativo. No había ningún Orb conectado, así que el acceso al hardware y los cambios de color siguen sin probarse. En PowerShell, usa `npm.cmd` si la directiva de ejecución bloquea `npm.ps1`.
- **Linux:** se pretende ofrecer compatibilidad, pero no se ha probado. El acceso a `hidraw` sin privilegios puede requerir una regla udev adecuada para el VID/PID y la distribución. Comprueba los permisos del dispositivo; no ejecutes OpenCode como administrador para eludirlos.

## Instalación desde npm

### 1. Añade el paquete npm a OpenCode

Cuando se publique esta versión, añade el nombre del paquete al array `plugins` existente de tu `opencode.jsonc` global. OpenCode resolverá el paquete y sus dependencias mediante npm:

No reemplaces el resto de la configuración. El paquete incluye una dependencia USB nativa, por lo que la instalación requiere acceso al registro de npm y binarios `node-hid` o herramientas de compilación compatibles con la plataforma.

```jsonc
{
  "plugins": [
    {
      "package": "opencode-luxafor-orb",
      "options": {
        "enabled": true
      }
    }
  ]
}
```

Una sola entrada carga las partes de servidor, TUI y Desktop. La primera activación en Desktop puede pedir permiso para usar `server-rpc`.

OpenCode puede recargarse al cambiar la configuración. Antes, termina las solicitudes de permiso o los formularios pendientes. En la TUI, usa `/reload` si hace falta; en Desktop, usa la acción **Recargar** del plugin.

### 2. Comprueba el funcionamiento

Conecta el Orb y abre una sesión en la TUI o Desktop. Busca **Luxafor Orb** en la barra lateral. Inicia una sesión y comprueba que el estado y el Orb físico coincidan. De forma predeterminada, una solicitud de permiso o un formulario pendiente tiene prioridad.

Si hay problemas, consulta [Solución de problemas](#solución-de-problemas). Aún es necesario realizar comprobaciones visuales y probar cada plataforma.

## Configuración

Define las opciones en la entrada del plugin. Antes de que se publique el paquete en npm, para el desarrollo local puedes seguir usando la ruta absoluta a este repositorio en `package`.

```jsonc
{
  "package": "opencode-luxafor-orb",
  "options": {
    "enabled": true,
    "brightness": 1,
    "colors": {
      "attention": "#ff0000",
      "working": "#ff8000",
      "idle": "#00ff00"
    },
    "priority": ["attention", "working", "idle"],
    "shutdown": "off"
  }
}
```

| Opción | Valor predeterminado | Descripción |
|---|---:|---|
| `enabled` | `true` | Usa `false` para desactivar el control del Orb. |
| `brightness` | `1` | Multiplicador de cada componente RGB, de `0` a `1` inclusive. |
| `colors.attention` | `#ff0000` | Color de una solicitud pendiente. |
| `colors.working` | `#ff8000` | Color de una sesión activa. |
| `colors.idle` | `#00ff00` | Color cuando no hay un estado de mayor prioridad. |
| `priority` | `["attention", "working", "idle"]` | Debe incluir cada uno de los tres estados exactamente una vez, de mayor a menor prioridad. `idle` siempre es candidato; si se coloca primero, oculta los demás estados. |
| `shutdown` | `"off"` | `"off"` solicita apagar el Orb durante la limpieza; `"keep"` conserva el último color. Una salida forzada puede impedir la limpieza. |

Los colores deben usar el formato `#RRGGBB`. Las opciones omitidas usan sus valores predeterminados. Si alguna opción no es válida, el plugin registra un error y usa toda la configuración predeterminada.

## Solución de problemas

### Estado «No disponible» o el Orb no se ilumina

1. Comprueba la conexión USB, confirma que el dispositivo sea un Orb y asegúrate de que otro programa no lo esté usando.
2. Comprueba la ruta del plugin y que `node-hid` esté instalado en la carpeta del proyecto.
3. Usa el servicio local compartido de OpenCode, no un servidor remoto o `--standalone`.
4. Consulta los registros de OpenCode, normalmente en `~/.local/share/opencode/log/` en macOS y Linux. Busca `luxafor-orb`; la ubicación depende de la plataforma y la configuración.
5. En Linux, comprueba los permisos HID y las reglas udev. En Windows, verifica que las dependencias nativas se instalen para tu arquitectura.

Antes de compartir registros, elimina las rutas locales, el contenido de conversaciones y las credenciales.

### Los colores no coinciden

Comprueba `colors`, `brightness` y `priority`, especialmente si `idle` aparece antes que los demás estados. Espera a la siguiente actualización y compara la interfaz con el Orb. Una respuesta HID confirma la escritura, no el color visible.

### Desactivar o desinstalar

Establece `enabled` en `false` o elimina la entrada del array `plugins` para desactivar el control del Orb. Para desinstalarlo, elimina la entrada y después la copia del proyecto a la que apunta. No borres una carpeta que utilice otra instalación.

## Desarrollo

Tras instalar las dependencias, ejecuta las pruebas:

```sh
npm test
```

Las pruebas con `node:test` cubren la agregación de estados, la configuración, los comandos HID simulados, el ciclo de vida y la presentación del estado. No demuestran la compatibilidad con hardware ni entre plataformas.

| Ruta | Responsabilidad |
|---|---|
| `src/index.mjs` | Inicio del plugin, descubrimiento del servicio y registro RPC. |
| `src/controller.mjs` | Recopila el estado de sesiones y solicitudes. |
| `src/state.mjs` | Valida opciones y prioridades, y convierte colores. |
| `src/hid.mjs` | Detecta y controla el Orb por HID. |
| `src/runner.mjs`, `src/shared.mjs` | Ciclo de actualización y ciclo de vida compartido del dispositivo. |
| `src/rpc.mjs`, `src/tui-status.mjs`, `tui.tsx` | Contrato RPC e indicador TUI. |
| `gui/` | Manifiesto e interfaz del plugin de OpenCode Desktop. |
| `test/` | Pruebas automatizadas sin hardware. |

El plugin descubre el servicio local mediante `@opencode/client` y mantiene sus datos de autenticación en memoria. Lee el estado de las sesiones, pero no responde a solicitudes de permiso ni a formularios.
