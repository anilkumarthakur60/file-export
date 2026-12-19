# Configuration Keys

Every key in `config/file-export.php`, its default, env variable, and the `ExportConfig` property it
hydrates into. See the [Configuration guide](/guide/configuration) for prose descriptions.

## Key → env → default

| Config key | Env var | Default |
| --- | --- | --- |
| `disk` | `FILE_EXPORT_DISK` | `public` |
| `path` | `FILE_EXPORT_PATH` | `exports` |
| `expire_days` | `FILE_EXPORT_EXPIRE_DAYS` | `7` |
| `default_format` | `FILE_EXPORT_FORMAT` | `xlsx` |
| `max_rows` | `FILE_EXPORT_MAX_ROWS` | `1000000` |
| `chunk_size` | `FILE_EXPORT_CHUNK_SIZE` | `1000` |
| `auto_split.enabled` | `FILE_EXPORT_AUTO_SPLIT` | `true` |
| `auto_split.rows_per_sheet` | `FILE_EXPORT_ROWS_PER_SHEET` | `1000000` |
| `auto_split.disable_autosize` | `FILE_EXPORT_LARGE_DISABLE_AUTOSIZE` | `true` |
| `auto_split.disable_styling_on_large_sheets` | `FILE_EXPORT_LARGE_DISABLE_STYLING` | `true` |
| `queue.connection` | `FILE_EXPORT_QUEUE_CONNECTION` | `null` |
| `queue.queue` | `FILE_EXPORT_QUEUE` | `null` |
| `csv.delimiter` | `FILE_EXPORT_CSV_DELIMITER` | `,` |
| `csv.enclosure` | `FILE_EXPORT_CSV_ENCLOSURE` | `"` |
| `csv.line_ending` | `FILE_EXPORT_CSV_LINE_ENDING` | `\n` |
| `csv.use_bom` | `FILE_EXPORT_CSV_USE_BOM` | `false` |
| `csv.include_separator_line` | `FILE_EXPORT_CSV_SEPARATOR_LINE` | `false` |
| `csv.excel_compatibility` | `FILE_EXPORT_CSV_EXCEL_COMPAT` | `false` |
| `csv.output_encoding` | `FILE_EXPORT_CSV_OUTPUT_ENCODING` | `''` |
| `mail.attach_threshold` | `FILE_EXPORT_MAIL_ATTACH_THRESHOLD` | `10485760` (10 MB) |
| `mail.subject` | `FILE_EXPORT_MAIL_SUBJECT` | `Your export is ready` |
| `filename.prefix` | `FILE_EXPORT_FILENAME_PREFIX` | `export` |
| `filename.timestamp_format` | `FILE_EXPORT_TIMESTAMP_FORMAT` | `Y-m-d_His` |
| `filename.random_length` | `FILE_EXPORT_RANDOM_LENGTH` | `8` |
| `properties.creator` | `FILE_EXPORT_CREATOR` | `''` |
| `properties.company` | `FILE_EXPORT_COMPANY` | `''` |
| `styling.header_bold` | — | `true` |
| `styling.header_font_size` | — | `12` |
| `styling.header_font_color` | — | `FFFFFF` |
| `styling.header_background` | — | `4472C4` |
| `styling.wrap_text` | — | `true` |
| `styling.freeze_header` | — | `true` |
| `styling.auto_filter` | — | `true` |
| `styling.serial_number_header` | — | `S.N.` |

## Config key → `ExportConfig` property

The array is hydrated into the immutable `ExportConfig` singleton via `ExportConfig::fromArray()`.

| Config key | `ExportConfig` property | Type |
| --- | --- | --- |
| `disk` | `disk` | `string` |
| `path` | `path` | `string` |
| `expire_days` | `expireDays` | `int` |
| `default_format` | `defaultFormat` | `ExportFormat` |
| `max_rows` | `maxRows` | `int\|null` |
| `chunk_size` | `chunkSize` | `int` |
| `filename.prefix` | `filenamePrefix` | `string` |
| `filename.timestamp_format` | `timestampFormat` | `string` |
| `filename.random_length` | `randomSuffixLength` | `int` |
| `properties.creator` | `defaultCreator` | `string` |
| `properties.company` | `defaultCompany` | `string` |
| `styling` | `styling` | `StyleConfig` |
| `auto_split.enabled` | `autoSplit` | `bool` |
| `auto_split.rows_per_sheet` | `rowsPerSheet` | `int` |
| `auto_split.disable_autosize` | `disableAutoSizeOnLargeSheets` | `bool` |
| `auto_split.disable_styling_on_large_sheets` | `disableStylingOnLargeSheets` | `bool` |
| `mail.attach_threshold` | `mailAttachThreshold` | `int` |
| `mail.subject` | `mailSubject` | `string` |
| `queue.connection` | `queueConnection` | `string\|null` |
| `queue.queue` | `queueName` | `string\|null` |
| `csv` | `csv` | `CsvSettings` |

## Notes

- **`max_rows` null.** An explicit `null` means unlimited; the default is `1000000`.
- **`default_format`.** Parsed via `ExportFormat::tryFrom()`, falling back to `XLSX` on an invalid
  value.
- **Colors.** ARGB/RGB hex; 6-digit values are auto-prefixed with opaque `FF`. Empty string disables.
- **Runtime overrides.** Every value can be overridden per export — see
  [Runtime Overrides](/export/runtime-overrides).
