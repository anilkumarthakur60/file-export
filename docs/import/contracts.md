# Import Contracts

An importable is any plain object that implements one or more of these interfaces (all under
`Anil\FileExport\Import\Contracts`). The `SpreadsheetReader` detects each via `instanceof` and adapts
its behavior. They compose freely — mix and match to describe exactly what your import should do.

## Catalog

| Capability | Contract | Method(s) |
| --- | --- | --- |
| Receive all rows (array) | `ReceivesArray` | `array(array $rows)` |
| Receive all rows (collection) | `ReceivesCollection` | `collection(Collection $rows)` |
| Per-row handler | `HandlesEachRow` | `onRow(ImportRow $row)` |
| Map to model(s) | `MapsToModel` | `model(array $row)` |
| Heading row | `UsesHeadingRow` | `headingRow()` |
| Start at a row | `StartsAtRow` | `startRow()` |
| Limit rows | `LimitsRows` | `limit()` |
| Limit columns | `LimitsColumns` | `endColumn()` |
| Skip empty rows | `SkipsEmptyRows` | *(marker)* |
| Read specific cells | `MapsCells` | `cellMap()` |
| Validation rules | `ValidatesRows` | `rules()` |
| Transform before validation | `PreparesForValidation` | `prepareForValidation()` |
| Collect validation failures | `SkipsOnFailure` | `onFailure()` |
| Batch inserts | `BatchesInserts` | `batchSize()` |
| Upsert | `Upserts` | `uniqueBy()` |
| Limit upsert columns | `SpecifiesUpsertColumns` | `upsertColumns()` |
| Insert-or-ignore duplicates | `SkipsDuplicates` | *(marker)* |
| Continue past persistence errors | `SkipsOnError` | `onError()` |
| Multiple sheets | `ImportsMultipleSheets` | `sheets()` |
| Chunked (queued) reading | `ReadsChunked` | `chunkSize()` |
| Read calculated formula results | `EvaluatesFormulas` | *(marker)* |
| Read formatted cell values | `FormatsCellData` | *(marker)* |

## Reading the rows

### `UsesHeadingRow`

```php
public function headingRow(): int;   // 1-based row number of the headings
```

Treats that row as headings and keys every subsequent data row by its slugged labels. Also shifts the
default data start to `headingRow + 1`.

### `StartsAtRow`

```php
public function startRow(): int;   // 1-based first data row
```

Starts reading data at a specific row. **Takes precedence** over `UsesHeadingRow`'s implicit start.

### `LimitsRows`

```php
public function limit(): int;   // max number of data rows
```

End row = `startRow + limit - 1`, capped at the sheet's highest row.

### `LimitsColumns`

```php
public function endColumn(): string;   // e.g. "Z"
```

Stops reading cells at a given column letter. Otherwise reads to the sheet's highest column.

### `SkipsEmptyRows` *(marker — no methods)*

Skips any row where every cell is `null` or an empty string.

### `MapsCells`

```php
/** @return array<string, string> */
public function cellMap(): array;   // ['name' => 'B2', 'email' => 'B3']
```

Reads specific cell coordinates into a keyed array instead of iterating rows. When present, row
iteration and row-limit contracts are bypassed — the single mapped record still flows through
prepare/validation/model/receive steps (with row index `0`).

### `EvaluatesFormulas` / `FormatsCellData` *(markers — no methods)*

Orthogonal cell-read modifiers applied to any read mode:

- `EvaluatesFormulas` — read the **calculated result** of a formula cell rather than the raw formula.
- `FormatsCellData` — read scalar cells **formatted** per their number format (e.g. a date renders as
  the displayed string).

## Consuming the rows

Pick how you receive data — a streaming per-row callback, or the whole set at once.

### `HandlesEachRow`

```php
public function onRow(ImportRow $row): void;
```

Called once per row as it streams from the file. `ImportRow` exposes `toArray()`, `index()` (1-based
row number), and `isEmpty()`.

```php
use Anil\FileExport\Import\Contracts\HandlesEachRow;
use Anil\FileExport\Import\Contracts\UsesHeadingRow;
use Anil\FileExport\Import\ImportRow;

class LogImport implements HandlesEachRow, UsesHeadingRow
{
    public function headingRow(): int { return 1; }

    public function onRow(ImportRow $row): void
    {
        $data = $row->toArray();   // ['event' => ..., 'at' => ...]
        Log::info("Row {$row->index()}", $data);
    }
}
```

### `ReceivesArray` / `ReceivesCollection`

```php
public function array(array $rows): void;         // all rows at once, as an array
public function collection(Collection $rows): void; // all rows at once, as a Collection
```

Best for small-to-medium files you want in one batch.

### `ImportsMultipleSheets`

```php
/** @return array<int|string, object> */
public function sheets(): array;   // sheet index/name => its own importable
```

Routes each worksheet to a dedicated importable. Keys may be a zero-based sheet index or a sheet name;
each per-sheet importable independently implements whichever contracts it needs.

```php
class WorkbookImport implements ImportsMultipleSheets
{
    public function sheets(): array
    {
        return [
            'Users'  => new UserImport,     // by sheet name
            1        => new OrderImport,     // by zero-based index
        ];
    }
}
```

## Validation, models, persistence

These have their own pages:

- [Validation](/import/validation) — `ValidatesRows`, `PreparesForValidation`, `SkipsOnFailure`.
- [Models & Persistence](/import/models-and-persistence) — `MapsToModel`, `BatchesInserts`,
  `Upserts`, `SpecifiesUpsertColumns`, `SkipsDuplicates`, `SkipsOnError`.
- [Large & Queued Imports](/import/large-imports) — `ReadsChunked`.

## How contracts combine

- **`MapsToModel` + `BatchesInserts`** — models buffered and written in bulk `insert`s of
  `batchSize()`, grouped per model class, instead of per-row `save()`.
- **`MapsToModel` + `Upserts`** — bulk `upsert()` keyed by `uniqueBy()`; add `SpecifiesUpsertColumns`
  to limit updated columns, `BatchesInserts` to batch. `Upserts` wins over `SkipsDuplicates`.
- **`MapsToModel` + `SkipsDuplicates`** — uses `insertOrIgnore`.
- **`MapsToModel` + `SkipsOnError`** — persistence exceptions call `onError()` and are swallowed;
  otherwise they propagate.
- **`ValidatesRows` + `PreparesForValidation`** — the row is transformed first, then validated.
- **`ValidatesRows` + `SkipsOnFailure`** — failures are recorded and the row is skipped; without it, a
  failure throws `ValidationException`.
- **`UsesHeadingRow` vs `StartsAtRow`** — `StartsAtRow` wins for the data start; `UsesHeadingRow`
  still supplies heading keys and is honored by the chunk read filter.
- **`ReadsChunked`** matters only via `queue()`; combine with `UsesHeadingRow` so each chunk job still
  loads the heading row.
- **`MapsCells`** short-circuits row iteration entirely (row-window/skip-empty/`HandlesEachRow`/heading
  logic don't apply), but prepare/validation/model/receive still run on the single record.
- **`ImportsMultipleSheets`** — the top-level object only routes sheets; each per-sheet importable
  implements any of the above.
