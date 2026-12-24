# Configuration

Publish the config file to customize defaults:

```bash
php artisan vendor:publish --tag=file-export-config
```

This writes `config/file-export.php`. **Every value here is a default** - each one can be overridden
per export at runtime (see [Runtime Overrides](/export/runtime-overrides)). Under the hood the array
is hydrated into an immutable `ExportConfig` singleton that every exporter resolves from.

## Full config file

```php
// config/file-export.php
return [
    'disk'           => env('FILE_EXPORT_DISK', 'public'),
    'path'           => env('FILE_EXPORT_PATH', 'exports'),
    'expire_days'    => (int) env('FILE_EXPORT_EXPIRE_DAYS', 7),
    'default_format' => env('FILE_EXPORT_FORMAT', 'xlsx'),
    'max_rows'       => (int) env('FILE_EXPORT_MAX_ROWS', 1000000),
    'chunk_size'     => (int) env('FILE_EXPORT_CHUNK_SIZE', 1000),

    'auto_split' => [
        'enabled'                         => (bool) env('FILE_EXPORT_AUTO_SPLIT', true),
        'rows_per_sheet'                  => (int) env('FILE_EXPORT_ROWS_PER_SHEET', 1000000),
        'disable_autosize'                => (bool) env('FILE_EXPORT_LARGE_DISABLE_AUTOSIZE', true),
        'disable_styling_on_large_sheets' => (bool) env('FILE_EXPORT_LARGE_DISABLE_STYLING', true),
    ],

    'queue' => [
        'connection' => env('FILE_EXPORT_QUEUE_CONNECTION'),
        'queue'      => env('FILE_EXPORT_QUEUE'),
    ],

    'csv' => [
        'delimiter'              => env('FILE_EXPORT_CSV_DELIMITER', ','),
        'enclosure'              => env('FILE_EXPORT_CSV_ENCLOSURE', '"'),
        'line_ending'            => env('FILE_EXPORT_CSV_LINE_ENDING', "\n"),
        'use_bom'                => (bool) env('FILE_EXPORT_CSV_USE_BOM', false),
        'include_separator_line' => (bool) env('FILE_EXPORT_CSV_SEPARATOR_LINE', false),
        'excel_compatibility'    => (bool) env('FILE_EXPORT_CSV_EXCEL_COMPAT', false),
        'output_encoding'        => env('FILE_EXPORT_CSV_OUTPUT_ENCODING', ''),
    ],

    'mail' => [
        'attach_threshold' => (int) env('FILE_EXPORT_MAIL_ATTACH_THRESHOLD', 10 * 1024 * 1024),
        'subject'          => env('FILE_EXPORT_MAIL_SUBJECT', 'Your export is ready'),
    ],

    'filename' => [
        'prefix'           => env('FILE_EXPORT_FILENAME_PREFIX', 'export'),
        'timestamp_format' => env('FILE_EXPORT_TIMESTAMP_FORMAT', 'Y-m-d_His'),
        'random_length'    => (int) env('FILE_EXPORT_RANDOM_LENGTH', 8),
    ],

    'properties' => [
        'creator' => env('FILE_EXPORT_CREATOR', ''),
        'company' => env('FILE_EXPORT_COMPANY', ''),
    ],

    'styling' => [
        'header_bold'          => true,
        'header_font_size'     => 12,
        'header_font_color'    => 'FFFFFF',
        'header_background'    => '4472C4',
        'wrap_text'            => true,
        'freeze_header'        => true,
        'auto_filter'          => true,
        'serial_number_header' => 'S.N.',
    ],
];
```

## Storage & format

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `disk` | `public` | `FILE_EXPORT_DISK` | Filesystem disk for stored exports. Must exist in `config/filesystems.php`. |
| `path` | `exports` | `FILE_EXPORT_PATH` | Directory (relative to the disk root) where files are written. |
| `expire_days` | `7` | `FILE_EXPORT_EXPIRE_DAYS` | Signed-URL lifetime in days for **cloud** disks (S3/GCS). Ignored for local disks. |
| `default_format` | `xlsx` | `FILE_EXPORT_FORMAT` | Format when none specified: `xlsx`, `csv`, `tsv`, `ods`, `html`, `pdf`. |

## Scale & memory

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `max_rows` | `1000000` | `FILE_EXPORT_MAX_ROWS` | Row guard per physical sheet/file for spreadsheet formats. `null` = unlimited. |
| `chunk_size` | `1000` | `FILE_EXPORT_CHUNK_SIZE` | Rows processed per chunk for query exports. Higher = faster, more memory. |
| `auto_split.enabled` | `true` | `FILE_EXPORT_AUTO_SPLIT` | Split oversized `xlsx`/`ods` query exports across multiple sheets. |
| `auto_split.rows_per_sheet` | `1000000` | `FILE_EXPORT_ROWS_PER_SHEET` | Rows per sheet before splitting (hard cap is 1,048,576). |
| `auto_split.disable_autosize` | `true` | `FILE_EXPORT_LARGE_DISABLE_AUTOSIZE` | Skip expensive auto-column-sizing on split/large sheets. |
| `auto_split.disable_styling_on_large_sheets` | `true` | `FILE_EXPORT_LARGE_DISABLE_STYLING` | Skip full-range wrap/auto-filter styling on split/large sheets. |

See [Large Datasets](/export/large-datasets) for the full story.

## Queue

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `queue.connection` | `null` | `FILE_EXPORT_QUEUE_CONNECTION` | Connection for queued exports. `null` = app default. |
| `queue.queue` | `null` | `FILE_EXPORT_QUEUE` | Queue name for queued exports. `null` = app default. |

Override per export with `->onConnection()` / `->onQueue()`.

## CSV / TSV

Ignored by non-delimited formats. TSV always forces a tab delimiter regardless of `csv.delimiter`.

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `csv.delimiter` | `,` | `FILE_EXPORT_CSV_DELIMITER` | Field delimiter. Use `;` for semicolon locales. |
| `csv.enclosure` | `"` | `FILE_EXPORT_CSV_ENCLOSURE` | Field enclosure; escaped by doubling. |
| `csv.line_ending` | `\n` | `FILE_EXPORT_CSV_LINE_ENDING` | Line-ending sequence. |
| `csv.use_bom` | `false` | `FILE_EXPORT_CSV_USE_BOM` | Prepend a UTF-8 BOM so Excel detects UTF-8. |
| `csv.include_separator_line` | `false` | `FILE_EXPORT_CSV_SEPARATOR_LINE` | Emit a leading `sep=<delim>` hint line. |
| `csv.excel_compatibility` | `false` | `FILE_EXPORT_CSV_EXCEL_COMPAT` | Reserved for Excel-compatibility mode. |
| `csv.output_encoding` | `''` | `FILE_EXPORT_CSV_OUTPUT_ENCODING` | Output encoding; empty leaves UTF-8 unconverted. |

## Email

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `mail.attach_threshold` | `10485760` (10 MB) | `FILE_EXPORT_MAIL_ATTACH_THRESHOLD` | Files ≤ this size are **attached**; larger files send a **download link**. |
| `mail.subject` | `Your export is ready` | `FILE_EXPORT_MAIL_SUBJECT` | Default subject for export-ready emails. |

## Filename

Auto-generated pattern: `{prefix}-{random}_{timestamp}.{ext}` → e.g. `export-a1b2c3d4_2024-01-15_143022.xlsx`.

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `filename.prefix` | `export` | `FILE_EXPORT_FILENAME_PREFIX` | Prefix for generated names. |
| `filename.timestamp_format` | `Y-m-d_His` | `FILE_EXPORT_TIMESTAMP_FORMAT` | PHP date format appended to names. |
| `filename.random_length` | `8` | `FILE_EXPORT_RANDOM_LENGTH` | Length of the random suffix. |

## Document properties

| Key | Default | Env | Description |
| --- | --- | --- | --- |
| `properties.creator` | `''` | `FILE_EXPORT_CREATOR` | Default "creator" metadata embedded in every file. |
| `properties.company` | `''` | `FILE_EXPORT_COMPANY` | Default "company" metadata. |

Override per export with `->withProperties([...])`.

## Styling

Colors use ARGB/RGB hex (a 6-digit RGB value is auto-prefixed with opaque `FF`). An empty string
disables a color. Override per export with `->withStyling(new StyleConfig(...))`.

| Key | Default | Description |
| --- | --- | --- |
| `styling.header_bold` | `true` | Header text bold. |
| `styling.header_font_size` | `12` | Header font size (points). |
| `styling.header_font_color` | `FFFFFF` | Header text color. |
| `styling.header_background` | `4472C4` | Header background fill; empty disables. |
| `styling.wrap_text` | `true` | Wrap cell text. |
| `styling.freeze_header` | `true` | Freeze the header row (pane at `A2`). |
| `styling.auto_filter` | `true` | Add filter dropdowns to the header row. |
| `styling.serial_number_header` | `S.N.` | Label for the `withSerialNumber()` column. |

::: tip Changing defaults for a whole request
Need new defaults for every export in a request (not per-export)? Rebind the `ExportConfig`
singleton in a service provider - it is the single source of truth all exporters resolve from.
:::

For the machine-readable list of every key and its `ExportConfig` property, see the
[Configuration Keys reference](/reference/config-reference).
