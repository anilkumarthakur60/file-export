# Columns & Sheet Options

Fine-tune the columns, rows, and metadata of a sheet. All of these chain onto any single-sheet
export (and are available per-sheet inside `addSheet()`).

```php
$exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])

    ->withSerialNumber()              // prepend a "S.N." column (label configurable)
    ->withLimit(5000)                 // export only the first N rows
    ->withChunkSize(5000)             // rows processed per chunk (query exports)
    ->filename('monthly-report')      // a timestamp is appended automatically
    ->disk('s3')                      // any filesystem disk

    ->withColumnFormats([             // PhpSpreadsheet number/date formats
        'A' => \PhpOffice\PhpSpreadsheet\Style\NumberFormat::FORMAT_DATE_DDMMYYYY,
        'B' => \PhpOffice\PhpSpreadsheet\Style\NumberFormat::FORMAT_NUMBER_COMMA_SEPARATED1,
    ])
    ->withColumnWidths([              // explicit widths (override auto-size)
        'A' => 15, 'B' => 25, 'C' => 50,
    ])
    ->withProperties([                // document metadata
        'title'       => 'Monthly Report',
        'creator'     => 'Admin System',
        'company'     => 'Acme Corp',
        'description' => 'Exported user data',
    ])
    ->store();
```

## Headers & mapping

- **`withHeaders(array $headers)`** — the first-row column labels.
- **`withMapping(Closure $callback)`** — maps each row to an array of cell values, one per header.

These two are required for every data-backed sheet (view sheets are exempt). Omitting them throws
`FileExportException::missingHeaders()` / `missingMapping()`.

## Serial-number column

`withSerialNumber()` prepends an auto-incrementing index column. The header label comes from
`styling.serial_number_header` (default `S.N.`), overridable via `StyleConfig`:

```php
->withSerialNumber()          // adds "S.N." as column A
->withSerialNumber(false)     // explicitly disable
```

Serial numbering **continues across sheets** when an export
[auto-splits](/export/large-datasets) — row 1,000,001 keeps counting on Sheet2.

## Limiting rows

`withLimit(?int $limit)` caps the total rows exported. Pass `null` to remove a previously set limit:

```php
->withLimit(1000)   // first 1,000 rows only
->withLimit(null)   // no limit
```

This is distinct from `maxRows()`, which is a safety guard that *throws* when exceeded — see
[Large Datasets](/export/large-datasets#row-guard-max-rows).

## Chunk size

`withChunkSize(int $size)` controls how many rows a query export pulls per database round-trip.
Higher values are faster but use more memory. Defaults to the `chunk_size` config value (1000):

```php
->withChunkSize(5000)
```

## Column formats

`withColumnFormats(array)` applies PhpSpreadsheet number/date format codes per column letter. Formats
apply to data rows (row 2 onward):

```php
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;

->withColumnFormats([
    'A' => NumberFormat::FORMAT_DATE_DDMMYYYY,          // 15/01/2024
    'B' => NumberFormat::FORMAT_NUMBER_COMMA_SEPARATED1, // 1,234.56
    'C' => NumberFormat::FORMAT_CURRENCY_USD_SIMPLE,     // $1,234.56
    'D' => '0.00%',                                      // custom format string
])
```

## Column widths

`withColumnWidths(array)` sets explicit widths per column letter. Explicit widths **override**
auto-sizing for those columns:

```php
->withColumnWidths(['A' => 15, 'B' => 25, 'C' => 50.5])
```

By default columns auto-size to their content (except on large/split sheets — see
[Large Datasets](/export/large-datasets)).

## Start cell

`startCell(string)` moves the top-left corner where data begins (default `A1`):

```php
->startCell('B2')   // leave column A and row 1 empty
```

## Document properties

`withProperties(array)` embeds metadata in the file. Recognized keys: `title`, `creator`, `company`,
`description`, `subject`, `keywords`, `category`, `manager`. Merges with the config defaults from
`properties.creator` / `properties.company`:

```php
->withProperties([
    'title'   => 'Q3 Report',
    'creator' => 'Reporting Service',
    'company' => 'Acme Corp',
])
```

## Strict null comparison

`strictNulls(bool $strict = true)` toggles strict null handling when writing cell values (matches
PhpSpreadsheet's `fromArray` strict-null behavior):

```php
->strictNulls()
```

## Custom value binder

`bindValuesUsing(IValueBinder $binder)` swaps PhpSpreadsheet's value-to-cell-type inference for your
own — for example to stop auto-converting strings that look like numbers:

```php
use PhpOffice\PhpSpreadsheet\Cell\StringValueBinder;

->bindValuesUsing(new StringValueBinder)
```

For styling (colors, fonts, borders) see [Styling](/export/styling); for charts and images see
[Charts & Images](/export/charts-and-images).
