# vs. Laravel Excel

Laravel Excel and Laravel File Export both use `phpoffice/phpspreadsheet`, but expose different APIs.

```
Laravel Excel:   Your code → Laravel-Excel wrapper → PhpSpreadsheet → file
This package:    Your code → FileExport engine     → PhpSpreadsheet → file
```

Laravel Excel provides its own abstraction around PhpSpreadsheet. Laravel File Export has a separate
export engine and a writer for CSV and TSV.

## API style

The main difference is how you configure an export. Laravel Excel uses export classes and marker
interfaces. Laravel File Export uses a chainable builder:

::: code-group

```php [This package]
return FileExport::fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn (User $u) => [$u->name, $u->email])
    ->withStyling($style)
    ->download();
```

```php [Laravel Excel]
class UsersExport implements FromQuery, WithHeadings, WithMapping, WithStyles
{
    public function query() { return User::query(); }
    public function headings(): array { return ['Name', 'Email']; }
    public function map($u): array { return [$u->name, $u->email]; }
    public function styles(Worksheet $sheet) { /* ... */ }
}

return Excel::download(new UsersExport, 'users.xlsx');
```

:::

## Concept mapping (export)

| Laravel Excel | This package |
| --- | --- |
| `FromCollection` | `->fromCollection()` |
| `FromQuery` | `->fromQuery()` |
| `FromArray` | `->fromArray()` |
| `FromIterator` / `FromGenerator` | `->fromIterator()` / `->fromGenerator()` |
| `FromView` | `->fromView()` |
| `WithHeadings` | `->withHeaders()` |
| `WithMapping` | `->withMapping()` |
| `WithColumnFormatting` | `->withColumnFormats()` |
| `WithColumnWidths` | `->withColumnWidths()` |
| `WithCustomValueBinder` | `->bindValuesUsing()` |
| `WithCharts` / `WithDrawings` | `->withCharts()` / `->withImages()` |
| `WithMultipleSheets` | `->addSheet()` |
| `WithChunkReading` | `->withChunkSize()` |
| `WithProperties` | `->withProperties()` |
| `WithStyles` | `->styleUsing()` |
| `WithDefaultStyles` | `->defaultStyleUsing()` |
| `WithStrictNullComparison` | `->strictNulls()` |
| `WithPreCalculateFormulas` | `->precalculateFormulas()` |
| `ShouldQueue` | `->queue()` (+ `->onConnection()` / `->onQueue()`) |
| `Excel::download()` / `store()` / `raw()` | `->download()` / `->store()` / `->raw()` |
| Export class | `Exportable` contract + `->fromExportable()` |

## Concept mapping (import)

The import side keeps the interface style where it fits best:

| Laravel Excel | This package |
| --- | --- |
| `ToModel` | `MapsToModel` |
| `ToArray` | `ReceivesArray` |
| `ToCollection` | `ReceivesCollection` |
| `OnEachRow` | `HandlesEachRow` |
| `WithHeadingRow` | `UsesHeadingRow` |
| `WithStartRow` | `StartsAtRow` |
| `WithChunkReading` | `ReadsChunked` |
| `WithBatchInserts` | `BatchesInserts` |
| `WithValidation` | `ValidatesRows` |
| `WithUpserts` / `WithUpsertColumns` | `Upserts` / `SpecifiesUpsertColumns` |
| `SkipsEmptyRows` | `SkipsEmptyRows` |
| `SkipsOnError` / `SkipsOnFailure` | `SkipsOnError` / `SkipsOnFailure` |
| `WithColumnLimit` | `LimitsColumns` |
| `WithLimit` | `LimitsRows` |
| `WithMultipleSheets` | `ImportsMultipleSheets` |
| `WithFormatData` | `FormatsCellData` |
| `WithCalculatedFormulas` | `EvaluatesFormulas` |
| `WithMapping` | `MapsCells` |
| `PreparesForValidation` | `PreparesForValidation` |
| - | `SkipsDuplicates` (extra) |

## Features in Laravel File Export

- CSV and TSV output use the package's row-by-row writer.
- Large XLSX and ODS query exports can be split across sheets, with serial numbers continuing across sheets.
- Export completion can trigger an event, notification, callback, or email for both synchronous and queued exports.
- Email delivery attaches smaller files and sends a download link for larger ones.

## Feature advantages, side by side

| Dimension | This package | Laravel Excel |
| --- | --- | --- |
| API style | Fluent builder | Marker interfaces |
| IDE support | Builder methods are available to autocomplete | Implement interfaces on an export class |
| Simple export | Can be configured inline | Uses an export class |
| CSV and TSV writing | Package writer streams rows | Uses PhpSpreadsheet |
| Multi-sheet splitting | Available for large query exports | Configure it in your export |
| Email delivery | Included | Usually handled by the application |
| Completion hooks | Event, notification, callback, or email | Events via `WithEvents` |
| Documentation and community | Newer package | Larger, longer-running ecosystem |

## Choosing between them

Laravel File Export may fit if you want to configure exports inline, stream CSV or TSV, split large
query exports across sheets, or use its built-in email and completion hooks. Laravel Excel has a
larger community and more existing documentation, and may be the easier choice if your application
already uses it or depends on its ecosystem.
