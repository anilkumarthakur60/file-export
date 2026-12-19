# Styling

Every XLSX/ODS export is styled out of the box — bold white-on-blue header, frozen header row,
auto-filter dropdowns, and wrapped text. You can override the defaults per export, style the
worksheet directly, or set workbook-wide defaults.

## Default styling

Defaults come from the `styling` config section:

| Setting | Default | Effect |
| --- | --- | --- |
| `header_bold` | `true` | Bold header text |
| `header_font_size` | `12` | Header font size |
| `header_font_color` | `FFFFFF` | White header text |
| `header_background` | `4472C4` | Blue header fill |
| `wrap_text` | `true` | Wrap long cell text |
| `freeze_header` | `true` | Freeze the header row |
| `auto_filter` | `true` | Filter dropdowns on the header |
| `serial_number_header` | `S.N.` | Serial-column label |

Colors are ARGB/RGB hex — a 6-digit value is auto-prefixed with opaque `FF`. An empty string
disables a color.

## Override styling per export

Pass a `StyleConfig` to `withStyling()`:

```php
use Anil\FileExport\DataTransferObjects\StyleConfig;

$style = new StyleConfig(
    headerBold: true,
    headerFontSize: 14,
    headerFontColor: 'FFFFFF',
    headerBackground: 'FF0000',   // red header
    wrapText: false,
    freezeHeader: true,
    autoFilter: false,
    serialNumberHeader: '#',
);

$exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn (User $u) => [$u->name, $u->email])
    ->withStyling($style)
    ->store();
```

All `StyleConfig` properties are optional and fall back to the config defaults.

## Style the worksheet directly

`styleUsing()` hands you the raw PhpSpreadsheet `Worksheet` after the data is written — style any
range with the full PhpSpreadsheet API:

```php
use PhpOffice\PhpSpreadsheet\Worksheet\Worksheet;

$exporter
    ->styleUsing(fn (Worksheet $sheet) => $sheet
        ->getStyle('A1:Z1')
        ->getFont()
        ->setBold(true)
        ->setSize(13)
    )
    ->store();
```

This is the escape hatch for anything the fluent API doesn't cover — borders, conditional formatting,
merged cells, per-cell colors, freezing arbitrary panes, and so on.

## Workbook-wide default style

`defaultStyleUsing()` applies to every cell via the workbook's default style — for example a global
font:

```php
use PhpOffice\PhpSpreadsheet\Style\Style;

$exporter
    ->defaultStyleUsing(fn (Style $style) => $style->getFont()->setName('Calibri')->setSize(11))
    ->store();
```

## Default cell background

`background()` fills all cells with a color (RGB hex string) or applies a style array:

```php
->background('F3F4F6')                              // light grey everywhere
->background(['fill' => ['fillType' => 'solid', 'color' => ['rgb' => 'F3F4F6']]])
```

## Pre-calculate formulas

If your cells contain formulas, `precalculateFormulas()` evaluates them before saving so the file
opens with computed values already in place:

```php
->precalculateFormulas()
```

## How styling is applied

The engine's `SheetStyler` applies your config to the rendered worksheet: it styles the header range
`A1:{lastCol}1`, freezes the pane at `A2` when `freezeHeader` is on, applies wrap-text + auto-filter
across the used range when full-range styling is enabled, then applies per-column number formats and
widths.

::: tip Large sheets skip expensive styling
On [auto-split](/export/large-datasets) or very large sheets, full-range styling and auto-column-sizing
are skipped automatically (config: `auto_split.disable_styling_on_large_sheets` and
`disable_autosize`) because measuring/styling millions of cells is impractical. Use explicit
`withColumnWidths()` there.
:::
