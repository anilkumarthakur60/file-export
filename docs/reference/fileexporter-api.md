# FileExporter API

`Anil\FileExport\Services\FileExporter` - the main fluent export API. `final`, uses `Conditionable`
and `Macroable`. Available via dependency injection, the `FileExport` facade, or the `CanExport`
trait. Every configuration method returns `self` for chaining; the four output methods are terminal.

## Data sources

| Method | Description |
| --- | --- |
| `fromQuery(EloquentBuilder\|Relation\|Closure $builder): self` | Eloquent query, relation, or a factory closure (`fn () => User::query()`, required for `queue()`). |
| `fromCollection(Collection $collection): self` | In-memory collection. |
| `fromArray(array $rows): self` | Plain PHP array. |
| `fromIterator(Traversable $iterator): self` | Any `Traversable` (lazy, single pass, not queueable). |
| `fromGenerator(Closure $generator): self` | Generator factory `Closure(): iterable` (streamed, not queueable). |
| `fromView(View\|Closure $view): self` | Render a Blade view as the sheet. |
| `fromExportable(Exportable $exportable, EloquentBuilder\|Relation\|Collection $source): self` | Headers + mapping from a reusable `Exportable`, with a data source. |

## Columns & sheet

| Method | Description |
| --- | --- |
| `withHeaders(array $headers): self` | Column header labels. |
| `withMapping(Closure $callback): self` | Map each row to an array of cell values. |
| `withSerialNumber(bool $include = true): self` | Prepend a serial-number column. |
| `withLimit(?int $limit): self` | Cap total exported rows (`null` clears). |
| `withChunkSize(int $size): self` | Rows per chunk (query exports). |
| `withColumnFormats(array $formats): self` | Per-column number/date formats, keyed by column letter. |
| `withColumnWidths(array $widths): self` | Explicit column widths, keyed by column letter (override auto-size). |
| `startCell(string $coordinate): self` | Top-left cell where data begins (e.g. `"B2"`). |
| `strictNulls(bool $strict = true): self` | Strict null comparison when writing values. |
| `bindValuesUsing(IValueBinder $binder): self` | Custom PhpSpreadsheet value binder. |
| `withCharts(array $charts): self` | Attach charts (XLSX). |
| `withImages(array $drawings): self` | Attach images/drawings (XLSX). |

## Styling

| Method | Description |
| --- | --- |
| `withStyling(StyleConfig $styling): self` | Override default styling. |
| `styleUsing(Closure $callback): self` | Style the worksheet via `Closure(Worksheet): void`. |
| `defaultStyleUsing(Closure $callback): self` | Apply to the workbook default style via `Closure(Style): void`. |
| `background(string\|array $color): self` | Default cell background (RGB hex or style array). |
| `precalculateFormulas(bool $enabled = true): self` | Evaluate formulas before saving. |

## Multi-sheet

| Method | Description |
| --- | --- |
| `addSheet(string $title, Closure $configurator): self` | Add a sheet; `$configurator` is `Closure(SheetBuilder): void`. |

## File & format

| Method | Description |
| --- | --- |
| `format(ExportFormat $format): self` | Output format (XLSX, CSV, TSV, ODS, HTML, PDF). |
| `filename(string $filename): self` | Custom filename (timestamp appended). |
| `disk(string $disk): self` | Target filesystem disk. |
| `path(string $path): self` | Override storage directory. |
| `maxRows(?int $maxRows): self` | Override the row guard (`null` = unlimited). |
| `expireAfterDays(int $days): self` | Override the signed-URL lifetime (days). |
| `withProperties(array $properties): self` | Merge document metadata. |
| `autoSplit(?bool $enabled = true, ?int $rowsPerSheet = null): self` | Per-export auto-split control. |

## CSV

| Method | Description |
| --- | --- |
| `withCsvSettings(CsvSettings $settings): self` | Delimiter / enclosure / BOM for CSV & TSV. |

## Completion & queue

| Method | Description |
| --- | --- |
| `notifyMail(string\|array $recipients): self` | Email the export (attach or link). |
| `mailSubject(string $subject): self` | Override the email subject. |
| `mailAttachThreshold(int $bytes): self` | Override the attach-vs-link byte threshold. |
| `notify(object $notifiable, Notification $notification): self` | Send a Notification on completion. |
| `onCompletion(Closure $callback): self` | Run `Closure(ExportResult): void` on completion (serializable when queued). |
| `withCompletionEvent(bool $enabled = true): self` | Toggle the `ExportCompleted` event. |
| `onConnection(?string $connection): self` | Queue connection for `queue()`. |
| `onQueue(?string $queue): self` | Queue name for `queue()`. |

## Output (terminal)

| Method | Returns | Description |
| --- | --- | --- |
| `store()` | `ExportResult` | Write to disk + resolve URL. Throws on storage failure. |
| `download()` | `BinaryFileResponse` | Stream as a browser download. |
| `queue()` | `ExportResult` | Dispatch a `PerformExport` job (filename known immediately, no URL). |
| `raw()` | `string` | Raw file bytes, no disk. |

## Conditionals & macros (inherited traits)

| Method | Description |
| --- | --- |
| `when($value, $callback, $default = null)` | Run `$callback($this)` when `$value` is truthy (`Conditionable`). |
| `unless($value, $callback, $default = null)` | Inverse of `when()`. |
| `FileExporter::macro(string $name, callable $macro)` | Register a reusable method (`Macroable`). |

## `CanExport` trait helpers

`Anil\FileExport\Traits\CanExport` - for controllers. All `protected`.

| Method | Description |
| --- | --- |
| `export(EloquentBuilder\|Relation $builder, array $headers, Closure $mapping): ExportResult` | `fromQuery()->withHeaders()->withMapping()->store()`. |
| `exportCollection(Collection $collection, array $headers, Closure $mapping): ExportResult` | Same, from a collection. |
| `exportUsing(Exportable $exportable, EloquentBuilder\|Relation\|Collection $source): ExportResult` | `fromExportable()->store()`. |
| `fileExporter(): FileExporter` | Fresh exporter from the container for full access. |

## Closure signatures

| Method | Closure shape |
| --- | --- |
| `withMapping` | `fn (mixed $row): array` - cell values in header order. |
| `fromQuery` (closure) | `fn (): EloquentBuilder\|Relation` - factory for queued exports. |
| `fromGenerator` | `fn (): iterable` |
| `fromView` (closure) | `fn (): View` |
| `styleUsing` | `fn (Worksheet $sheet): void` |
| `defaultStyleUsing` | `fn (Style $style): void` |
| `addSheet` | `fn (SheetBuilder $sheet): void` |
| `onCompletion` | `fn (ExportResult $result): void` (serializable when queued) |
