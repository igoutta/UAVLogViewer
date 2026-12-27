# UI standard

One system, two size tiers. Every value below is extracted from existing code, not invented. Change the standard here, then change the code.

## Two tiers

|                    | Sidebar tier     | Widget tier                              |
| ------------------ | ---------------- | ---------------------------------------- |
| Control height     | 32px (2rem)      | 28px (1.75rem)                           |
| Font size          | 13px (0.8125rem) | 11px (0.6875rem), buttons 12px (0.75rem) |
| Horizontal padding | 12px (0.75rem)   | 12px (0.75rem)                           |
| Icon in a button   | 18px (1.125rem)  | the text's size                          |

Rationale: sidebar is primary UI, widget content is 11px dense text — 32px buttons inside 11px content look broken. Two tiers, not three.

Every button of the sidebar, Plot and 3D included, has the icon in a 44px square, with at least 10px around it, and the name beside it, outside. The whole item is clickable, and 8px separate the rows. Plot and 3D and the start page's buttons are centered; the actions of the plots share one line and the tools go in columns. The sections and the rows of the lists are not buttons of this kind, see Sidebar. The only exceptions are Open, in the file's row, and Undo (`.text-button`): 28px, with the text inside, like the widgets' buttons; and the axis, the color and the trash of a plot: 32px squares, as tall as its expression. The buttons of the widgets are small: the icon and the text go inside. The same icon means the same thing everywhere.

## Radii

| Element                                                    | Radius          |
| ---------------------------------------------------------- | --------------- |
| All controls (buttons, inputs, selects, swatches, toggles) | 4px             |
| Widget shells (.uav-widget)                                | 5px (unchanged) |
| Panels over the 3D view, and its error messages            | 5px             |
| Swatch chips, checkboxes                                   | 2px             |

No pills. The only exceptions are the two instruments, below.

## Surfaces

Sidebar (surface #22272f; its header, section bars and footer #1a1e24):

| Element                                        | Background | Text    |
| ---------------------------------------------- | ---------- | ------- |
| Buttons, selects, axis toggles, color swatches | #1a1e24    | #fff    |
| Text inputs                                    | #fff       | #141924 |

Widgets (light surface rgb(253 254 255 / 96%)):

| Element              | Background | Text    |
| -------------------- | ---------- | ------- |
| Buttons              | #1a1e24    | #fff    |
| Title bar            | #1a1e24    | #fff    |
| Text inputs, selects | #fff       | #141924 |

3D view (panels rgb(26 30 36 / 80%) over the map, with the border of the buttons):

| Element                                 | Background | Text    |
| --------------------------------------- | ---------- | ------- |
| Cesium's toolbar buttons, and selects   | #1a1e24    | #fff    |
| Text and number inputs                  | #fff       | #141924 |
| Sliders and checkboxes (`accent-color`) | #a0a8b8    |         |

The controls in the panels have the sizes of the widget tier. The toolbar's buttons keep Cesium's 32px square, 5px apart. The help, the imagery and the settings open in the same place, under the toolbar at the right, one at a time; the scene modes open to the left of their button. All of them fade in and out in 0.2s ease, without moving.

Inputs are the one place the user types into, so they are white everywhere. Buttons look the same everywhere: #1a1e24 with a thin border. The close button of a widget is part of its title bar, without a border, and the resize corner is only an icon, `#4b5563`.

## Borders

| Context                      | Border                          |
| ---------------------------- | ------------------------------- |
| Buttons, and selects on dark | 1px solid rgb(91 100 117 / 76%) |
| Sidebar inputs on white      | 1px solid rgb(133 133 133)      |
| Widget inputs / selects      | 1px solid rgb(133 133 133)      |

## Focus — amber glow

Every control the keyboard reaches uses the same focus treatment, declared once in
`shared/ui/controls.css`. Components have no focus styles of their own.

    outline: 1px solid #d47f00;
    outline-offset: -1px;
    box-shadow: 0 0 4px 0 rgb(212 127 0 / 40%);

The outline covers the control's border, or stands in for it where there is none. The
sidebar's buttons show it on the icon's square. Whatever acts as a button is a
`<button>`, or the keyboard never reaches it.

The amber `#d47f00` (plane icon in Sidebar.vue) is the single accent for focus, everywhere.

## Hover

|                 | Background change                                     | Timing     |
| --------------- | ----------------------------------------------------- | ---------- |
| Buttons         | #1a1e24 to color-mix(in srgb, #1a1e24 92%, white)     | 0.15s ease |
| Widget's close  | none to #252b33                                       | 0.15s ease |
| Selects, inputs | border-color to #a0a8b8                               | 0.15s ease |
| Rows, icons     | none to rgb(255 255 255 / 6%), rgb(255 255 255 / 12%) | 0.15s ease |

## Active / pressed

| Context | Background                            |
| ------- | ------------------------------------- |
| Buttons | #252b33 (one step lighter than hover) |

## Selected

The sidebar's buttons whose view or window is open, and the 3D view's follow button while it follows:
`#252b33` with a `#a0a8b8` border. Amber stays for focus only.

## Disabled

    background: #b8c0cc;
    color: #444;
    cursor: not-allowed;

The sidebar's buttons keep their colors, at 45% opacity, and the tooltip says why.
No transition when disabled.

## Transitions

| Purpose                                  | Timing     |
| ---------------------------------------- | ---------- |
| Interactive state (hover, focus, active) | 0.15s ease |
| Open / close (panel, menu, dialog)       | 0.2s ease  |
| Everything else                          | none       |

No 0.5s, no 1s. Two durations, everywhere.

What is part of a list (sections, folders, messages) opens by its height; what goes over the
rest (menus, the color picker, dialogs) fades without moving. Their styles are in
`shared/ui/controls.css`: `Collapse.vue`, `Modal.vue`, and `<Transition name="fade">` for
the others. What the search opens and closes shows at once, without an animation.

## Typography

- Family: Nunito Sans, with all its weights, part of the app (`@fontsource-variable/nunito-sans`). Inherit it everywhere; monospace only in ExpressionEditor.
- No uppercase, except in the two instruments.
- Buttons: normal weight and case, no letter-spacing.

## Carets / collapse indicators

Two icons, no rotation:

    <i class="expand--closed fa-solid fa-caret-right"></i>
    <i class="expand--open fa-solid fa-caret-down"></i>

Their styles are in `shared/ui/controls.css`, for the whole app.

Rotating a filled fa-caret-down shifts its visual center. Two static glyphs are centered by construction. Do not reintroduce a rotate transform on filled carets.

`v-collapse-toggle` (see `collapseToggle.js`) goes on the button itself: it gets `.is-open` and `aria-expanded`.

## Sidebar

It is 320px wide in every window, and the views take the rest. The header (50px, the logo and the name), the file's row, the views, the search and the
footer (32px) stay in place. Plots, Presets and Fields scroll between the search and the
fixed sections, Tools and Files, which open upwards from the footer. The header, the
sections and the footer are `#1a1e24`, with a `1px solid rgb(91 100 117 / 40%)` line.

- Section (`PanelSection.vue`): 34px, 13px at weight 700, the caret at the left and, at
  the right, how many things it has. Only Plots, Tools (its open windows) and Files count.
  Its own buttons, if any, go at the end of the bar.
- The bar of Plots stays at the top while the three lists scroll under it. At its end is the help, which
  opens the Plot Guide: `fa-circle-question` in a 28px square without a border, `#64e9ff` while it is open.
- Row (`TreeRow.vue`): 28px, 13px, the caret or an icon at the left, 14px of indentation
  per level, white at 6% over it when hovered. Units, descriptions and sizes are 11px, `#a0a8b8`,
  and what does not fit ends in an ellipsis. Its other buttons, as the trash, are beside it.

Both are real buttons, so the keyboard reaches them.

A field has a 10px square instead of the caret: empty, or with the color of its line while
it is plotted. Its row is then lit, with the trash at the right: only an icon, to leave the room to the text.

A tool shows only when the log has its data (`needs`, in `features/sidebar/lib/tools.js`).

The search shows only what it finds, in open sections, with the text that matches in bold and
underlined. The sections without results go away, and Plots folds.

Undo is in the bar of Plots, before the help, with how many plots were removed or replaced in the place
of the count, so nothing moves under the mouse. It goes away when the plots change. What can be undone never asks first.

Plot and 3D are switches: lit while their view shows. The plot has no close button
of its own. Hiding a view never deletes anything.

The logo is `assets/images/logo.svg`: Font Awesome's `fa-jet-fighter` at 30 degrees, from
`#64e9ff` at the tail to white. The browser's tab has it on `#141924` (`public/icon.svg`).

## What is NOT part of this standard

- Element layout (flex, grid, gap) — per-component.
- Widget shell geometry (position, min-size, shadow) — see widget.css.
- Cesium's clock, timeline and full screen button: they keep Cesium's look.

## Plot

White, with the title and the switches of the events and the parameter changes in one row, and the
legend under it, never over the data. The legend and the overview go from edge to edge.

- The switches are `.text-button` with their count. Off they are white with `#141924` text, as the
  plot; on, `#252b33` as any selected button.
- Legend: the expression, cut at 36 characters (whole on hover), and
  [_min:_ 0.00, _max:_ 1.00, _mean:_ 0.50, _std:_ 0.10] in `#0b5394`, `#a3120a`, `#1a7f37` and `#6b2fa0`.
- The y axes, up to 10, five at each side, have no title. Their numbers have the color of their line, halfway to `#444444`; when
  several lines share an axis they are `#444444`, and the top one has a dot of each line's color.
  Only the first axis has a grid.
- The date and the time zone (or what the time is) go once, under the times and at the center of the
  axis, at 12px.
- Labels of events (`#141924`) and parameter changes (`#0b5394`): 11px over white at 85%, with a
  dotted line at their time. One never covers another: those without room are counted (+3) in the
  previous label, which lists them on hover, and a zoom separates them.
- Overview: the whole log on `#f8f8f8`, what is not on screen under black at 40%. Its handles are
  12px wide with 4px radius, the color of the buttons, and two lines.

## Tool windows

- Title bar (`WidgetBar.vue`): 28px, the tool's icon (`#a0a8b8`) and its name in the sidebar, 12px
  at weight 700, and the X at its right. The window moves by the bar.
- Content: 11px in normal case, and 13px in the Plot Guide, which is a text to read. Only headers, the first column of a table and short labels are bold.
- A table with a name in each row has a header with what each column is.
- Parts of a window (Mag Fit) have a `1px solid #d2d6dc` line between them, not a box each. What goes
  together takes one line, and a title that repeats the header of its table is left out.
- An example of the Plot Guide is a 32px row, `#e9ecf0`, with its button at the right only if the log has its
  data. The button is `#252b33` with a `#64e9ff` icon while the example is plotted.
- They open 200px from the sidebar or more, clear of "Color by", and under the 3D view's toolbar.

## Start page

`#141924`, with the drop zone in the center and Open Sample under it. The progress and the
errors of a log that does not open take the same place. A log can be dropped anywhere, also over
another one. While it is dragged the drop zone looks selected or, with a log open, the page dims
(black at 75%).

## Progress

A 96px ring, 6px thick, that fills clockwise from the top with `#64e9ff`, the
color of the loading animation, over `rgb(91 100 117 / 40%)`. The percentage goes
inside and the name of the task below. It goes away when the task ends, with no
message; only errors leave a text.

The plot and the 3D view, which cannot tell how much is left, show the atom of
`LoadingVeil` (200px, `#64e9ff`, over black at 75%) on their own area only. The rest
of the page stays usable.

## Dialogs

`Modal.vue`, for the whole app; never `confirm()`, which stops the page. A panel of the sidebar over
the dimmed page (black at 50%): `#22272f`, 420px, 5px radius and the border of the buttons, with a
bar like a section's for the title and the X.

- The title says what is about to happen, and the button what it does: "Save", "Open",
  "Delete", never "OK".
- Its buttons are `.text-button`, at the right, Cancel first. The other one is `#252b33` with a
  `#a0a8b8` border. It has the focus, unless there is something to type.
- A dialog asks for confirmation only before losing what cannot be undone.

## Errors

Next to what failed: under the expression of a plot, under the drop zone for a file.
The class `.error-text` gives them a soft red, `#f28b82`, 14px and weight 600. The
letters are centered on their own, with the `fa-circle-exclamation` icon at their
left. Never `alert()`, which stops the page.

In a longer white text, only the part that matters most is in bold, such as the
file types of the drop zone.

## Table headers

The header of a widget's table is not like its rows: `#4b5563`, weight 700 and a
`1px solid #d2d6dc` line below, as in MagFit's results. Use
`.uav-widget__table`.

## Message levels

The message window colors each message by its MAVLink severity. The name of the
level shows on hover, so color is not the only sign. The time has its own color.

| Severity                                   | Color                                   |
| ------------------------------------------ | --------------------------------------- |
| Emergency, alert, critical, error (0 to 3) | `#a3120a`                               |
| Warning (4)                                | `#7a4b00`                               |
| Notice (5)                                 | `#0b5394`                               |
| Info (6), or no level (DataFlash logs)     | `#141924`, the text color of the window |
| Debug (7)                                  | `#4b5563`                               |
| Time                                       | `#3f5878`                               |

## Status lights

Whether something works is a light with its name, not `true` or `false`, as in the
EKF window. It says what the value means, in words: `GPS glitching`, `No GPS
glitches`. Each has its own icon, so color is not the only sign; the log's name and
value show on hover. A problem stands out, what works stays quiet.

| Meaning                | Icon                         | Background                             |
| ---------------------- | ---------------------------- | -------------------------------------- |
| Good                   | `fa-circle-check`, `#1a7f37` | `#1a7f37` at 12%, its border at 35%    |
| Problem                | `fa-triangle-exclamation`    | `#a3120a`, white text                  |
| Only informs, active   | `fa-circle`, solid           | `#263547`, white text                  |
| Only informs, inactive | `fa-circle`, regular         | none, `#4b5563` text, `#d2d6dc` border |

## Instruments

The attitude indicator and the RC inputs are instruments, not windows with
controls. Each has its own colors; the moving parts and the buttons are alike:

| Element        | Value                                                                                                                                |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Surface        | Attitude: black `#111`, `1px solid #3a3a3a` border. RC inputs: green `#01a08b`, `#01856f` edge                                       |
| Shape          | Attitude: a circle. RC inputs: a gamepad, two round ends joined by a bar. Nothing around them                                        |
| Inside         | Attitude: sky, ground and the heading on the black part. RC inputs: dark green, `#0c4a3f` to `#00241b`                               |
| Moving parts   | `#ff7f00`, the attitude indicator's aircraft symbol                                                                                  |
| Move and close | Sunk into the instrument: 20px circles with the same shadow on every side, `#2a2a2a` (RC inputs: `#00241b`), white icon when hovered |

The RC inputs also hold the radio mode: one button that changes it, like the axis
buttons of the plots, `#00241b` with white text.

Every other tool window uses the common shell, with its title bar.

## Implementation map

Sidebar tier — declared per file:

- `PlotSetup.vue` — the axis and the trash of a plot (`.plot-button`)
- `ColorPicker.vue` — trigger, item cells
- `Sidebar.vue` — the search
- `PanelSection.vue`, `TreeRow.vue` — the sections and the rows of the lists
- `FileManager.vue` — the drop zone and Open
- `ExpressionEditor.vue` — `.code-input`

Both tiers:

- `shared/ui/controls.css` — focus, the carets, the trash of a row (`.remove-button`, a 24px icon without a frame), and every button of the sidebar (`.menu-item`, in a `.menu-grid`, and `.text-button`)

Widget tier — declared once, shared:

- `features/widgets/core/widget.css` — `.uav-widget button`, `.uav-widget input[type="text"]`, `.uav-widget select`
- `features/widgets/core/WidgetBar.vue` — the title bar and its close button
- `features/widgets/core/widget.css` — `.uav-widget--instrument`: surface, border and handles of the two instruments
- Per-widget `<style scoped>` blocks must not override height, padding, radius, background or colour, and no component has focus styles. Strip them when found; the shared rule wins.
