# Changelog

Every change since ArduPilot's `master` at `01f9d51`, by topic. New changes go
under the first heading, in the same commit as the change.

The work is split in two:

- [**2.0.0, unreleased**](#200-unreleased): the `upgrade` branch, with a pull
  request of its own.
- [**Modernization**](#modernization-pull-request-485): the `modernize` branch,
  [pull request #485](https://github.com/ArduPilot/UAVLogViewer/pull/485).
  `upgrade` contains it too.

## 2.0.0, unreleased

### Plots

- The time axis shows the local time where the flight was, with the date.
  Without an absolute time in the log, it shows the time since boot from
  00:00:00.
- Presets: 62 of the 485 built-in graphs failed. They needed functions that were
  missing here, or had errors in their expressions. All but four work now; those
  four use functions that pymavlink does not have either (`link_up`,
  `flow_vel_ef`, `gps_vel_body`), so the menu leaves them out.
- New functions for expressions, as in pymavlink: `gravity`, `mag_yaw`,
  `expected_mag_yaw`, `earth_field_error`, `distance_two`, `distance_home`,
  `diff`, `sim_body_rates`, and `delta` with a time. `getParam()`, `ln`,
  `arcsin`, `arccos` and `arctan` work too.
- A [guide to plot expressions](docs/expressions.md): the fields, operators and functions,
  with examples for each kind of log. The help button of Plots, always in sight, shows it
  in a window, to read while you write, also without a connection. The examples that your
  log has the data for are plotted with a click, and removed with another. It also opens
  in a tab of its own.
- DataFlash logs: the functions that use a position (`expected_mag`, `mag_yaw`,
  `earth_field_error`, `distance_home`...) work, and so do their presets. They took the
  coordinates for degrees, and the log has them multiplied by 10,000,000.
- Presets: the altitude from the pressure in a tlog works with the parameters of today's
  ArduPilot, for each barometer (it was a line at 0), and the relative altitude next to the
  rangefinder is in meters (it was divided by 1,000 twice).
- `getParam()` no longer reads the parameters of the log opened before, nor fails in a
  log without parameters, as DJI's.
- MAVExplorer's `value{condition}` plots only the samples that meet the
  condition.
- One expression with an error no longer blocks the others: it shows its error
  and the rest are drawn.
- Text in quotes and constants such as `PI` are not taken for messages.
- Values that are not finite, such as the square root of a negative number,
  leave a gap instead of breaking the plot.
- 10 preset colors instead of 6, and a picker with a custom color for each plot.
- Typing an expression redraws the plot when you pause, not on every key.
- The toolbar keeps its CSV and "open in new window" buttons after a redraw, and
  titles stay editable.
- Flight mode bands cover the whole flight after zooming out, and get their
  colors when the modes arrive late.
- The CSV has a column with the local time, and no `NaN` in its first row.
- The detached window zooms with the main one, no longer changes the main plot,
  and its CSV works.
- The `?ranges=` time range in the URL applies.
- Clear also closes the plot, and no longer opens the save dialog.
- Adding a line to a plot and zooming take half the time: each change draws the plot once.
- Min, Max and Mean in a plot's legend leave out the gaps in the data, which counted as
  zeros, and no longer fail with very long logs.
- A plot in its own window has the events and the parameter changes (its buttons showed
  nothing) and the whole time line, keeps the space of its axes when zoomed, exports to
  CSV what is on screen, shows the plot again when reloaded, and also opens when the app is
  in a subfolder.
- The time cursor of the plots stays on its time after a zoom, a resize or a new line.
- Events and parameter changes have a switch each, with how many there are, and stay on when
  the plots change. Their labels no longer cover each other: those close in time share one,
  which lists them on hover, and a zoom separates them.
- Only the parameters that really changed are shown, with the previous value on hover. The
  values at the start of a log are left out, and what the autopilot writes by itself
  (statistics, ground pressure, telemetry rates…).
- The legend is above the data instead of over it, with the statistics in color and a new
  one, the standard deviation. Long expressions are cut there, and whole on hover and in
  the CSV.
- Every line shows without one on axis 0, such as after removing the first plot. Only the
  last one did.
- 10 y axes instead of 6. They take the room of their numbers, without titles, and there is
  one grid instead of one for each axis. An axis that several lines share has a dot of the
  color of each one.
- The time zone is next to the date; it was cut under the time line. Both are at the center under
  the times, and stay there in a zoom. A flight past midnight shows both days.
- The legend and the time line below the plot go from edge to edge, and its handles are bigger.
- The name of a flight mode stays on screen when its start is not.
- A zoom is faster. It no longer works out the track of a hidden 3D view, which is drawn when
  the view is shown.
- Plots added together have different colors.
- The image of a plot (PNG) has its name, legend, axes and data, without the time line below,
  at twice the size and with the name of the log.

### 3D view

- Every vehicle is drawn at its real size, one meter to a glTF unit. The submarine was a
  third too small, the "+" quad and the copter without a model of its own less than half
  as large as a real one, and the boat and the helicopter a tenth too large.
- A zoom stays when the 3D view opens after it, and when the height offset or the colors
  of the track change. The `?ranges=` of a link had no effect on the time for this.
- The plots keep all their data when the 3D view opens: they lost what was logged before the
  first position.
- The 3D view opens with fewer stops, and shorter ones: the light of the sky on the
  vehicles is stored instead of worked out at every load, and their shaders are compiled
  once instead of twice. Vehicles no longer reflect the sky, so their colors have no
  blue tint.
- The frames of the "+" quad and the generic copter, and the wings and the tail of the
  plane, were lit from the wrong side.
- The vehicle keeps its outline after changing the height offset or the attitude source.
- Playing the flight no longer stops for a moment every second, while the color of the
  vehicle's outline was checked.
- The dates of the clock and the timeline are the local ones at the flight, as in the
  plots. The clock had the UTC date next to the local time, and the timeline was in UTC.
- Zooming the timeline draws the track once, when it stops, instead of at every step.
- Compared tracks load at the same time and are drawn once. One that did not load held the
  others for 9 seconds, and choosing two in a row could draw them twice.
- Logs longer than a day keep their times in the 3D view.
- The ground shows in a copy of the app without its own terrain on a server that answers
  404 for it, such as nginx or GitHub Pages: ArduPilot's terrain, or the flat globe without
  a connection. There was only the sky.
- The flat globe is solid. Near the vehicle it was blue and could be seen through, as when
  it is under water.
- Without detailed terrain (offline, for example), the view opens on the flight, and Home
  goes back to it: both showed empty ground.
- The vehicle no longer jumps to level when it points straight up or down, in logs with
  quaternions.
- The clock shows the time at the flight, not at the camera. DataFlash logs start
  at the right moment, and tlog and DJI logs no longer show 25 March 2015.
- The sun lights the scene as it did at the time and place of the flight, and the
  vehicle has an outline that contrasts with its background.
- Tracks colored by an expression or by the rangefinder use the colors of their
  legend.
- The settings open from Cesium's toolbar, with icons, and sliders for the
  model size and the altitude offset. The first was called "Wingspan (m)", but it
  multiplies the vehicle's size.
- The frame rate counter shows only in the dev server.
- The toolbar, the legend and the settings look like the rest of the app, and
  their buttons react at once instead of fading for a second.
- The help, the imagery and the settings open in the same place, one at a time
  and with the same animation. The 3D/2D menu opens to the left.
- The buttons' tooltips say what each one does.
- One button on the toolbar follows the vehicle or frees the camera, with a drone
  icon for each mode; it replaces the camera setting. The old "Center vehicle"
  button often did not follow it.
- The bathymetry button has an icon of contour lines instead of a ship.
- The legend says what its selector is for: "Color by". The track can be colored
  by the rangefinder in the logs with `RFND[0]` too, and goes back to the flight
  modes when the expression that colors it is replaced in the plot.
- The 3D view downloads 3.2 MB less: an aerial photo of a house in Brazil, a test of 2020
  that was laid over everyone's map. The boat's model takes 0.8 MB instead of 9.3,
  and the submarine's 0.6 instead of 2.9; they look the same.
- X quads are drawn as a 3DR Iris, the copter of ArduPilot's simulator, with orange
  propellers at the front. Hexacopters, helicopters and QuadPlanes have their own models
  too: a Pollux V3, a T-Rex 700 and a Doosan VTOL. The rest of the copters (octos,
  tricopters…) keep the previous model.
- Ground rovers are drawn as a rover, on the terrain. Before, a `.bin` rover was a boat
  at sea level and a `.tlog` one was a plane.
- A waypoint without a position no longer shifts the numbers and heights of the
  ones after it.

### Logs

- The page appears sooner: it no longer stops for almost half a second at the start
  to read the descriptions of the log messages. They are merged when the app is
  built (0.13 MB instead of 2.4).
- The descriptions of messages and fields are those of the log's vehicle. Plane's
  `CTUN` and `NTUN` and Copter's `GUIP` had another vehicle's, or none.
- The first screen downloads less than half: 0.9 MB instead of 2.5, compressed.
  The plots' code (Plotly) downloads right after it, so a log can still be plotted
  if the connection is lost, and the 3D view's (Cesium) when a log starts to load.
  If a download fails, the view says so and tries again the next time it is shown.
- DJI: the menu has every field of the log that can be plotted, about 130: the gimbal's
  too, the voltage of each cell, the wind, the distance to the home... Yes and no
  are 1 and 0; they drew nothing.
- DJI: logs with other aircraft around (ADS-B) open; they failed.
- DJI: older logs open without a connection. Only the encrypted ones, since version
  13, ask DJI for their keys.
- DJI: the encrypted logs asked for their keys through a server that no longer exists.
  Now the app's own server asks for them: the dev server does, others need a rule
  (see the README). Without the keys, the message says why the log does not open.
- DJI: the Attitude and RC Inputs windows work with its logs. They stayed still.
- DJI: the oldest logs, before version 8, have the temperature of the battery.
- DJI: the 3D track starts at the takeoff. It had a vertical line from sea level.
- DJI: newer aircraft and correct dates for recent ones (a Mini 4 Pro log started
  in 1970). Two fields changed name: `isGpdUsed` is `isGpsUsed`, and
  `isAcceletorOverRange` is `isAccelerometerOverRange`.
- Flight modes: complete tables for every vehicle, including VTOL, Blimp and
  retired modes. An unknown one shows as `Mode(n)`.
- tlog: modes and arming come from the vehicle, not from the ground station.
- The positions from before the GPS fix, next to latitude 0, longitude 0, are left out. A log
  that began with them had its times in UTC and a track that started in the sea off Africa.
- tlog: a trimmed log keeps the timestamp of each packet, and is the whole log when no view
  has been open. It was not downloaded then.
- tlog: big logs open much sooner, above all in Firefox. One of 267 MB, with a log
  downloaded over telemetry inside, took 104 seconds and takes 1. The progress moves
  from the start.
- tlog: the fields after a list had other values: `BATTERY_STATUS.current_battery` was the
  voltage of a cell. Lists plot value by value, as in `BATTERY_STATUS.voltages[0]`, and
  `id` is no longer empty.
- tlog: 1 of every 65,000 packets was lost, messages with many zeros at the end came
  empty, and bytes of a downloaded log appeared as messages that were not there.
- tlog: `SYSTEM_TIME` had every time twice.
- The leap seconds come from IANA's list, included in the app, with a built-in
  table as a fallback.
- DataFlash: the messages of EKF's replay (`RRNI`, `RISI`, `RBRI`...) can be plotted. They
  have no time of their own: they take that of their frame, in `RFRH`.
- Time zones: current data, from a maintained package.

### Tool windows and sidebar

- Device IDs names the compasses on the CAN bus and of external AHRS. It showed the name of
  an old chip.
- The tool windows share one design: a bar with the name, which moves the window, the
  close button, scrollbars and controls. The attitude indicator and the RC inputs have
  their own, as instruments. The RC inputs can be closed.
- Closing the plots no longer stops the attitude, radio, message and EKF windows
  from following the time.
- The tool windows open to the right of the sidebar, and no longer over "Color by" in the
  3D view. They are less transparent, and their text is not in capitals.
- Sensors is a table: the parameter, the sensor, its address and its bus.
- Mag Fit takes half the space: the position and the comparison of two compasses are a line
  each, and what a fit finds shows in the same table, under the values of the log, with the
  number of its compass (New 0, New 1…).
- Save, in Parameters, and the download of Mag Fit write `.param` files as Mission Planner's
  (`NAME,value`), which it opens directly. They were `.txt` files with another format each.
  They keep their comments.
- A log can be dropped anywhere on the page, also over another one: it asks before losing
  plots. Outside its box, the browser used to leave the app and open or download the file.
- The start page has the drop zone, the progress and the errors in the center.
- The sidebar is as wide in every window, and there is no black strip beside it in the
  widest ones.
- The font comes with the app, so it looks the same without a connection, does not ask
  Google for it, and has real bold letters.
- Open, beside the file's name, loads another log without reloading the page. The tool
  windows stay open, with the new log. It warns before losing plots, and so does the
  browser when you close or reload the page.
- The sidebar's name, buttons and search stay in place: only the lists scroll. A footer
  has the links to GitHub and the guide, and the version. The Home button is gone.
- Plot and 3D show or hide their view, and are lit while it shows. Hiding keeps everything: the
  plots and their zoom, the camera and the moment of the flight; hidden, the 3D view uses no processor and does not load again.
  A log without positions says why it has no 3D view.
- The RC inputs open without the 3D view.
- The search is above the lists and finds messages (`CTUN`), instances (`GPS[0]`), fields,
  presets, tools and files; it only found fields. `att roll` or `att.roll` find that
  field. It underlines what it found. While you type, the plots fold; clear it, with its X
  or Esc, and everything is as it was, open folders included.
- Opening a preset replaces the plots, and Clear removes them: Undo, in the bar of
  the plots, brings them back, one preset at a time.
- The plots' buttons take one line, the list of plots is as tall as its content, and each
  plotted field has the color of its line.
- The sidebar is graphite, with darker bars, instead of a blue gradient.
- Everything that opens and closes takes 0.2 seconds: the sidebar's sections and folders,
  the color picker and the dialogs. What a search opens shows at once.
- The dialogs look like the sidebar, and their button says what it does: Save, Open or
  Delete. Deleting a preset asks in one of them, not in a window of the browser.
- The app has a logo, a jet taking off, also in the browser's tab.
- A file that is not a log says so; it opened as an empty one, or never finished.
- The sidebar has five sections that open and close: Plots, Presets, Fields, Tools and
  Files. The last two were behind a menu that hid the lists; now they are always at the
  bottom. Tools says how many windows are open.
- The presets, messages, fields and files are rows of one kind, and all of them work
  with the keyboard. All the sidebar's buttons look alike and show which one is active.
- Two preset folders with the same name in different places open separately.
- The files inside a DataFlash log are listed with their folder and size, and so is the
  trimmed telemetry log.
- The loading animation covers only the plot or the 3D view that is loading: you can
  plot, open windows and use the sidebar while the map arrives.
- The loading progress is a ring with the percentage inside. It only goes up: the
  old bar started full and went back several times.
- The sidebar's sections appear as soon as the log is ready, without "Processed!" and its
  two seconds of waiting.
- After a file that cannot be read, another one can be chosen.
- Errors no longer stop the page with a dialog. A plot whose message is not in the
  log says so next to its expression, at once and without dropping the other plots;
  a log that cannot be downloaded, in the start page.
- The start page mentions DJI logs, and its file window shows only logs.
- The message window has all the messages from the start; it was empty until the
  time moved.
- The 3D clock has no button for the present time: it never worked with a log.
- The buttons of the tool windows look like the sidebar's.
- What was left of sharing a log by uploading it is gone: it had no button since 2020.
  Its old links, and any wrong address, open the start page.
- The views no longer write their steps to the browser's console, nor each plot all its data:
  the warnings and errors are easier to find.
- The messages have a color for the time and, in telemetry logs, one for each
  level: error, warning, notice, info and debug. They no longer end in boxes.
- The tables of the parameters and the EKF set their header apart from the rows.
- MagFit no longer fails with logs whose compass messages lack the usual fields.
- MagFit fits the compasses of telemetry logs: it took their attitude, in radians, as
  degrees, so the fitness and the new offsets were wrong.
- MagFit never ends worse than it started: a fit of a compass that was already right lost
  its best values on the way, more than half of the times.
- MagFit plots the headings of telemetry logs recorded without the parameters: it takes
  the declination of the place. They were empty, and any log had gaps where a
  component of the field was 0.
- MagFit leaves out the compasses that the vehicle lacks, always at 0. If the log does not
  have the current offsets, it says so and does not offer new ones to download.
- The sidebar only offers the tools that the log has data for: with a DJI log there
  is no Mag Fit, Sensors, Messages or EKF Helper, which were empty or kept waiting.
- New attitude indicator: one horizon in the whole face, a roll scale with marks
  at 10, 20, 30, 45, 60 and 90 degrees, a pitch scale with numbers, and the
  heading. The horizon no longer stops at 30 degrees of pitch. It has no window
  around it: its move and close buttons are inside.
- The RC inputs, called Radio Sticks before, are a green gamepad with a
  transmitter's sticks and the name of each channel. The sticks no longer go
  outside their frame, and the radio mode is chosen there instead of in the
  sidebar.
- The RC inputs appear sooner, also follow the plot's cursor with telemetry logs,
  and no longer ask forever for data the log does not have. The throttle is at the
  bottom at zero: it was in the center when `RC3_TRIM` is its minimum.
- The RC inputs draw the pitch of ArduPilot logs the right way: a low value is the stick
  forward, and it showed back. Reversed channels (`RCn_REVERSED`) are no longer mirrored.
- The attitude, RC inputs, EKF and message windows open at the current moment of the
  flight. The first two stayed level and centered until the time moved.
- At the start of the flight the 3D view announced a time one day later: the
  parameters showed their values at the end of the log until it moved.
- The EKF window stops waiting when the log has no EKF status. It is now
  a panel of lights with plain names and a summary: green for what works, red for a
  problem, gray for what only informs; the less common ones
  open under "Advanced". Past the last sample they no longer all turn
  false.
- Buttons, text boxes, arrows and focus follow
  [one standard](docs/ui-standard.md).
- Icons that say what each button does: the wiki no longer has Wikipedia's W, Record
  no longer looks like Open Sample, nor "fit the whole flight" like the full screen
  button, and the compass is Mag Fit's. The buttons of Mag Fit have icons too.
- Every control shows the same amber focus. The buttons that close a window or remove
  a plot or a preset also work with the keyboard.
- Record, End Rec and Trimmed log work with the keyboard, and images and fields
  have labels for screen readers.

### Security

- Plot expressions run in an evaluator that allows only known names. They used to
  run as any JavaScript.
- Vite 8.4.6 fixes remote code execution in an exposed dev server
  (GHSA-p4f5-76q4-ffq7). `npm run dev` listens only on this computer;
  `npm run dev -- --host` opens it to the network.
- `npm audit` reports nothing, development tools included.
- Google Analytics loads only on ArduPilot's sites (`*.ardupilot.org`). Forks, containers and
  development servers counted as visits of plot.ardupilot.org.

### For contributors

- Vue 2.7 to 3.5, and Vue Router 3 to 5.
- Webpack to Vite 8: a build takes seconds. Babel is gone.
- Jest to Vitest 5. New tests cover the presets, the expression functions
  (against pymavlink's results), the extractors, the time axis, the CSV, the
  terrain and the leap seconds.
- `npm run bench` measures how fast a build loads a log, draws the 3D view and plots,
  and compares it with another one.
- Nightwatch to Playwright: `npm run e2e` now opens a log, plots it, zooms, opens the
  plot's own window and the 3D view, also in Firefox, and runs in the CI (where
  Firefox leaves out the 3D view). It needs no network and 220 packages fewer.
- Plotly 2 to 4.4, Cesium 1.115 to 1.148, Bootstrap 4 to 5.3, Font Awesome 5 to 7
  and Stylelint 17 to 18.
- `src/` is organized by feature: `app`, `features`, `shared` and `assets`.
  Imports from another folder use `@/`.
- The 3D view's toolbar, map list, bathymetry, track lines, mission, fences,
  vehicle motion, clock and timeline are in their own files, out of `CesiumViewer.vue`
  (2967 to 1519 lines).
- The sidebar's styles no longer reach the rest of the app: each component has its own.
- Simpler functions: ESLint allows a cognitive complexity of 10 instead of 15.
- Over 30 unused packages removed. Only `serve` is needed at runtime.
- bootstrap-vue, vue-flight-indicators, file-saver, d3 and int64-buffer replaced
  by small modules of our own or by code the app already had.
- A closed tool window stops listening to the parameters, and the event hub has no
  `$once`: nothing used it, and `$off` did not cancel it.
- `Containerfile.dev`: a development container with hot reload.
- The README shows what the app does, with pictures and a new preview.
- The guides match the code: how to add a tool window, the development container
  and the Python version that the terrain tiler needs.
- The DataFlash parser comes from a fork until its own
  [pull request #26](https://github.com/Williangalvani/JsDataflashParser/pull/26)
  is merged.

### What to know before upgrading

- Node 22.22.2, 24.15 or 26 is required to build.
- The app no longer writes `.gz` copies of its files; `npm start` compresses them
  as it serves them.
- The plots' time axis shows the local time instead of the elapsed time, and the
  CSV has one more column.

## Modernization (pull request #485)

The pull request's description has the details and the checks.

### Fixes

- 3D view: closing it frees its memory, and a "3D" button opens it again.
- 3D view: the StatKart imagery works again, from its new address.
- 3D view: the loading screen waits for the map, up to 10 s.
- Loading a second log starts clean, and the open tool windows follow it.
- A `?file=` log is not downloaded and parsed again when going back to the home
  tab.
- Plots: `?plots=` in the URL works, and loading recovers when a message is
  missing.
- Plots: `lowpass()`, `altitude()` and `altitude2()` use all their arguments, and
  `Math.PI` works.
- Plots: the CSV interpolates between samples, and "Add expression" uses the
  first free axis.
- tlog: repeated parameter dumps are not shown as parameter changes.
- The parser handles each message once.

### Offline use and Docker

- The app works offline: icons and a world map are included, and you can mount
  your own terrain.
- Terrain comes from the app's own `/quantized/`, then ArduPilot's server when
  online, else a flat globe.
- Without detailed terrain at the takeoff, the flight is placed on the visible
  ground.
- The image is built in two stages and runs as a normal user.
- The leftover Cesium ion token settings are gone.

### Code and tools

- The dev server no longer serves the repository folder, with its git history, to
  the network.
- One format for the whole code (Prettier), and ES modules.
- ESLint, Stylelint, markdownlint, Ruff, ShellCheck, hadolint and actionlint, all
  run by CI with no findings.
- Unit and browser tests work again, and CI uses current ArduPilot logs.
- `CLAUDE.md` describes the architecture and the conventions.
