# Import Contracts Reference

Every import contract, its method signature, and effect. All live under
`Anil\FileExport\Import\Contracts`. An importable implements any combination; the `SpreadsheetReader`
detects each via `instanceof`. For usage and combinations, see [Import Contracts](/import/contracts).

## Reading

| Contract | Method | Effect |
| --- | --- | --- |
| `UsesHeadingRow` | `headingRow(): int` | Row number of the heading row; keys data rows by slugged labels; shifts data start to `headingRow + 1`. |
| `StartsAtRow` | `startRow(): int` | First data row (1-based). Overrides `UsesHeadingRow`'s implicit start. |
| `LimitsRows` | `limit(): int` | Max data rows (end = `startRow + limit - 1`, capped at highest row). |
| `LimitsColumns` | `endColumn(): string` | Stop reading cells at this column letter. |
| `SkipsEmptyRows` | *(marker)* | Skip rows where every cell is `null`/`''`. |
| `MapsCells` | `cellMap(): array<string,string>` | Read specific coordinates (`['name' => 'B2']`) instead of iterating rows. |
| `EvaluatesFormulas` | *(marker)* | Read calculated formula results, not raw formula text. |
| `FormatsCellData` | *(marker)* | Read scalar cells formatted per their number format. |

## Consuming

| Contract | Method | Effect |
| --- | --- | --- |
| `HandlesEachRow` | `onRow(ImportRow $row): void` | Called once per row as it streams. |
| `ReceivesArray` | `array(array $rows): void` | Receive all rows at once as an array. |
| `ReceivesCollection` | `collection(Collection $rows): void` | Receive all rows at once as a Collection. |
| `ImportsMultipleSheets` | `sheets(): array<int\|string,object>` | Route each sheet (by index or name) to its own importable. |

## Validation

| Contract | Method | Effect |
| --- | --- | --- |
| `ValidatesRows` | `rules(): array<string,mixed>` | Validate each row; failing rows are skipped (or throw without `SkipsOnFailure`). |
| `PreparesForValidation` | `prepareForValidation(array $row, int $index): array` | Transform a row before validation/consumption. |
| `SkipsOnFailure` | `onFailure(array $failures): void` | Receive `Failure[]` instead of throwing on validation failure. |

## Persistence

| Contract | Method | Effect |
| --- | --- | --- |
| `MapsToModel` | `model(array $row): Model\|array\|null` | Map a row to a model, array of models, or `null` (skip). |
| `BatchesInserts` | `batchSize(): int` | Buffer and bulk-`insert` per `batchSize()`, grouped by model. |
| `Upserts` | `uniqueBy(): string\|array` | Insert-or-update keyed by the unique column(s). |
| `SpecifiesUpsertColumns` | `upsertColumns(): array` | Restrict which columns an upsert updates. |
| `SkipsDuplicates` | *(marker)* | Persist with `insertOrIgnore` (skip duplicate keys). |
| `SkipsOnError` | `onError(Throwable $e): void` | Continue past persistence exceptions. |

## Queued / chunked

| Contract | Method | Effect |
| --- | --- | --- |
| `ReadsChunked` | `chunkSize(): int` | Read in row windows, one queued `ReadImportChunk` job per window. Takes effect only via `queue()`. |

## Supporting types

### `ImportRow`
`Anil\FileExport\Import\ImportRow` - received in `onRow()`.

| Method | Returns | Description |
| --- | --- | --- |
| `toArray()` | `array<int\|string, mixed>` | Row as an array - heading-keyed when headings are present, else indexed. |
| `index()` | `int` | 1-based worksheet row number. |
| `isEmpty()` | `bool` | `true` if every cell is `null`/`''`. |

### `Failure`
`Anil\FileExport\Import\Failure` - received in `onFailure()`.

| Property | Type | Description |
| --- | --- | --- |
| `row` | `int` | 1-based worksheet row number. |
| `errors` | `array<int, string>` | Validation error messages. |
| `values` | `array<int\|string, mixed>` | The row values that failed. |

## Write-strategy resolution

| Contracts | Write |
| --- | --- |
| `MapsToModel` | per-row `save()` |
| `+ BatchesInserts` | bulk `insert()` |
| `+ Upserts` | `upsert()` (all columns) |
| `+ Upserts + SpecifiesUpsertColumns` | `upsert()` (named columns) |
| `+ SkipsDuplicates` | `insertOrIgnore()` |

`Upserts` takes precedence over `SkipsDuplicates`. `SkipsOnError` wraps any strategy so exceptions
call `onError()`.
