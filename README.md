# OpenCode Luxafor Orb

**Languages:** English · [Français](README.fr.md) · [Русский](README.ru.md) · [Español](README.es.md) · [Deutsch](README.de.md)

The English and French editions are the references; the Russian, Spanish, and German editions follow them.

The OpenCode plugin uses a **Luxafor Orb USB** to show the state of local OpenCode sessions. It also shows the same status in the terminal UI (TUI) and OpenCode Desktop.

> **Experimental:** tested with OpenCode 2.7.0 and one Orb on macOS. On Windows 11 ARM64, CLI installation and all 33 automated tests passed, and the native HID module loaded. No Orb was connected to Windows, so Windows USB control remains unverified. Linux is unvalidated. The npm package is prepared but has not been published.

## What it does

One color summarizes sessions handled by the local OpenCode service:

| State | Default color | Condition |
|---|---|---|
| `attention` | Red `#ff0000` | A permission request or form is waiting for a response. |
| `working` | Orange `#ff8000` | At least one session is active. |
| `idle` | Green `#00ff00` | No higher-priority state is present. |

The default priority is `attention`, then `working`, then `idle`. Colors, priority, and brightness can be configured. The status UI reports a color only after the USB command is accepted; it shows **Unavailable** after an error or loss of confirmation. An accepted command does not prove that the Orb visibly changed color.

The plugin refreshes every two seconds and retries when the Orb is absent. Initial service discovery retries after five seconds. If the required session data is unavailable, the plugin reports an error instead of guessing.

After one continuous hour in `idle`, the plugin turns the Orb off. The UI then shows **Idle — LED off**. A resumed session or request restores the corresponding color. Service unavailability pauses the timer.

## Scope and limitations

- **Hardware:** Luxafor Orb USB HID device with vendor ID `04d8`, product ID `f372`, and a product name containing `LUXAFOR ORB`. The first matching device is selected.
- **Sessions and simultaneous use:** sessions and requests are aggregated within one shared local OpenCode service. CLI and Desktop can be used together when they connect to that same service. Separate services and `--standalone` sessions are not aggregated; using separate services with one Orb is not guaranteed to work.
- **API:** slot discovery uses an OpenCode diagnostic route that may change. Compatibility with other OpenCode versions is not guaranteed; OpenCode dependencies are pinned to 2.7.0.
- **Desktop:** the GUI uses OpenCode's experimental Desktop plugin API and requests the `server-rpc` capability. Desktop may ask you to approve it.
- **HID:** the fixed color command follows the [Luxafor Flag HID reference](https://luxafor.com/help/developers/luxafor-flaghid-reference/). A command was accepted by the development Orb on macOS; other models and platforms are unverified.

## Requirements

1. OpenCode **2.7.0** with its shared local service available.
2. Node.js and npm. Development tests were run with Node.js 22 on macOS; a minimum Node.js version has not been established for the complete project.
3. A USB-connected Luxafor Orb.
4. HID access permissions. `node-hid` includes native components, so available binaries, architecture, and build tools depend on the platform.

### Platform notes

- **macOS:** an Orb was detected and accepted a USB command. Visually confirming each color is still recommended.
- **Windows 11 ARM64:** CLI installation, dependency installation, and all 33 automated tests were validated. The native HID module loaded, but no Orb was connected, so hardware access and color changes remain untested. In PowerShell, use `npm.cmd` if the execution policy blocks `npm.ps1`.
- **Linux:** intended to be supported but untested. Unprivileged `hidraw` access may require a suitable udev rule for the VID/PID and distribution. Check your system's device permissions; do not run OpenCode as administrator to bypass them.

## npm installation

### 1. Add the npm package to OpenCode

After this version is published, add the package name to the existing `plugins` array in your global `opencode.jsonc`. OpenCode will resolve the package and its dependencies through npm:

Do not replace the rest of your configuration. The package includes a native USB dependency, so installation requires npm registry access and platform-compatible `node-hid` binaries or build tools.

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

One entry loads the server, TUI, and Desktop parts. The first Desktop activation may ask for permission to use `server-rpc`.

OpenCode may reload after a configuration change. Finish any pending permission requests or forms first. In the TUI, use `/reload` if needed; in Desktop, use the plugin's **Reload** action.

### 2. Verify

Connect the Orb and open a session in the TUI or Desktop. Find **Luxafor Orb** in the sidebar. Start a session and check that the status and physical Orb match. A pending permission request or form should take priority by default.

For troubleshooting, see [Troubleshooting](#troubleshooting). Visual checks and testing on each platform are still required.

## Configuration

Set options on the plugin entry. Before the npm package is published, local development can still use the absolute path to this repository in `package`.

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

| Option | Default | Description |
|---|---:|---|
| `enabled` | `true` | Set to `false` to disable Orb control. |
| `brightness` | `1` | RGB component multiplier from `0` to `1`, inclusive. |
| `colors.attention` | `#ff0000` | Color for a waiting request. |
| `colors.working` | `#ff8000` | Color for an active session. |
| `colors.idle` | `#00ff00` | Color when no higher-priority state is present. |
| `priority` | `["attention", "working", "idle"]` | Must contain each of the three states exactly once, from highest to lowest priority. `idle` is always a candidate; putting it first masks other states. |
| `shutdown` | `"off"` | `"off"` requests that the Orb turn off during cleanup; `"keep"` leaves the last color. A forced process exit may skip cleanup. |

Colors must use `#RRGGBB`. Omitted options use their defaults. If any option is invalid, the plugin logs an error and uses the complete default configuration.

## Troubleshooting

### Unavailable status or no light

1. Check the USB connection, confirm the device is an Orb, and make sure another program is not using it.
2. Check the plugin path and confirm `node-hid` is installed in the project directory.
3. Use the shared local OpenCode service, not a remote or standalone server.
4. Check OpenCode logs, commonly under `~/.local/share/opencode/log/` on macOS and Linux. Search for `luxafor-orb`; log locations vary by platform and configuration.
5. On Linux, check HID device permissions and udev rules. On Windows, check that native dependencies install for your architecture.

Before sharing logs, remove local paths, conversation content, and credentials.

### Colors do not match

Check `colors`, `brightness`, and `priority`, especially if `idle` is listed before the other states. Wait for the next refresh and compare the UI with the Orb. A successful HID response confirms the write, not the visible color.

### Disable or uninstall

Set `enabled` to `false` or remove the plugin entry from `plugins` to disable Orb control. To uninstall, remove the entry and then delete the project copy it references. Do not delete a directory that another installation still uses.

## Development

Run the automated tests after installing dependencies:

```sh
npm test
```

Tests use `node:test` and cover state aggregation, configuration, simulated HID commands, lifecycle, and status presentation. They do not prove hardware or cross-platform compatibility.

| Path | Responsibility |
|---|---|
| `src/index.mjs` | Plugin startup, service discovery, and RPC registration. |
| `src/controller.mjs` | Collects session and request state. |
| `src/state.mjs` | Validates options, priorities, and color conversion. |
| `src/hid.mjs` | Detects and controls the Orb over HID. |
| `src/runner.mjs`, `src/shared.mjs` | Refresh loop and shared device lifecycle. |
| `src/rpc.mjs`, `src/tui-status.mjs`, `tui.tsx` | RPC contract and TUI status indicator. |
| `gui/` | OpenCode Desktop plugin manifest and UI. |
| `test/` | Automated tests without hardware. |

The plugin discovers the local service with `@opencode/client` and keeps its authentication data in memory. It reads session state but does not answer permission requests or forms.
