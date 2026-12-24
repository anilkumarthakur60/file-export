# Data Transfer Objects

All DTOs live under `Anil\FileExport\DataTransferObjects` and are immutable (`readonly`).

## ExportConfig

The full package configuration as a typed, immutable DTO. Registered as a **singleton**, built from
`config('file-export')` via `ExportConfig::fromArray(array $values): self`. The single source of
truth every exporter resolves from.

| Property | Type | Default |
| --- | --- | --- |
| `disk` | `string` | `'public'` |
| `path` | `string` | `'exports'` |
| `expireDays` | `int` | `7` |
| `defaultFormat` | `ExportFormat` | `ExportFormat::XLSX` |
| `maxRows` | `int\|null` | `1000000` |
| `chunkSize` | `int` | `1000` |
| `filenamePrefix` | `string` | `'export'` |
| `timestampFormat` | `string` | `'Y-m-d_His'` |
| `randomSuffixLength` | `int` | `8` |
| `defaultCreator` | `string` | `''` |
| `defaultCompany` | `string` | `''` |
| `styling` | `StyleConfig` | `new StyleConfig` |
| `autoSplit` | `bool` | `true` |
| `rowsPerSheet` | `int` | `1000000` |
| `disableAutoSizeOnLargeSheets` | `bool` | `true` |
| `disableStylingOnLargeSheets` | `bool` | `true` |
| `mailAttachThreshold` | `int` | `10485760` |
| `mailSubject` | `string` | `'Your export is ready'` |
| `queueConnection` | `string\|null` | `null` |
| `queueName` | `string\|null` | `null` |
| `csv` | `CsvSettings` | `new CsvSettings` |

## StyleConfig

Styling configuration, passed to `withStyling()`. `StyleConfig::fromArray(array): self` also exists.

| Property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `headerBold` | `bool` | `true` | Header text bold. |
| `headerFontSize` | `int` | `12` | Header font size (points). |
| `headerFontColor` | `string` | `'FFFFFF'` | ARGB hex header text color. |
| `headerBackground` | `string` | `'4472C4'` | ARGB hex header background; empty disables. |
| `wrapText` | `bool` | `true` | Wrap cell text. |
| `freezeHeader` | `bool` | `true` | Freeze the header row. |
| `autoFilter` | `bool` | `true` | Header filter dropdowns. |
| `serialNumberHeader` | `string` | `'S.N.'` | Serial-number column label. |

```php
new StyleConfig(headerBackground: 'FF0000', autoFilter: false, serialNumberHeader: '#');
```

## CsvSettings

CSV/TSV writer settings, passed to `withCsvSettings()`. Methods: `fromArray(array): self`,
`toArray(): array` (snake_case keys).

| Property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `delimiter` | `string` | `','` | Field delimiter. |
| `enclosure` | `string` | `'"'` | Field enclosure. |
| `lineEnding` | `string` | `"\n"` | Line ending. |
| `useBom` | `bool` | `false` | Prepend a UTF-8 BOM. |
| `includeSeparatorLine` | `bool` | `false` | Emit a leading `sep=` line. |
| `excelCompatibility` | `bool` | `false` | Reserved for Excel-compat mode. |
| `outputEncoding` | `string` | `''` | Output encoding; empty = no conversion. |

## ExportResult

Returned by `store()` and `queue()`.

| Property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `filename` | `string` | required | Generated filename. |
| `url` | `string\|null` | `null` | Download URL. `null` for queued exports. |
| `path` | `string\|null` | `null` | Path relative to disk root. |
| `disk` | `string\|null` | `null` | Filesystem disk name. |
| `format` | `string\|null` | `null` | Format/extension. |
| `mimeType` | `string\|null` | `null` | MIME type. |

Methods:

| Method | Returns | Description |
| --- | --- | --- |
| `toResponse(int $statusCode = 200)` | `JsonResponse` | JSON API response. |
| `toArray()` | `array` | Keys: `success` (always `true`), `filename`, `url`, `path`, `disk`, `format`, `mime_type`. |

## CompletionConfig

"What to do when an export finishes." Assembled internally from the completion-hook methods and
consumed by `ExportCompletionHandler`.

| Property | Type | Default | Meaning |
| --- | --- | --- | --- |
| `fireEvent` | `bool` | `true` | Dispatch `ExportCompleted`. |
| `notifiable` | `object\|null` | `null` | Notifiable target. |
| `notification` | `Notification\|null` | `null` | Notification to send. |
| `callback` | `Closure\|null` | `null` | Callback invoked with the `ExportResult`. |
| `mailRecipients` | `string[]` | `[]` | Email recipients. |
| `mailSubject` | `string\|null` | `null` | Runtime subject override. |
| `mailAttachThreshold` | `int\|null` | `null` | Runtime attach-vs-link threshold. |

Method: `hasWork(): bool` - true if any completion action is configured.
