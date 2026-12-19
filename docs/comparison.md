# vs. Laravel Excel

This package is a full replacement for `maatwebsite/excel` (Laravel Excel). Both sit on top of
`phpoffice/phpspreadsheet` — the difference is what sits between your code and that engine.

```
Laravel Excel:   Your code → Laravel-Excel wrapper → PhpSpreadsheet → file
This package:    Your code → FileExport engine     → PhpSpreadsheet → file
```

Laravel Excel adds a wrapper layer; this package talks to PhpSpreadsheet directly, so the dependency
tree is leaner *and* it ships features the wrapper doesn't.

## API style

The biggest difference is ergonomics. Laravel Excel is **interface-driven** — you create an export
class and declare capabilities by implementing marker interfaces. This package is a **fluent
builder** — you chain methods on one object, and your IDE autocompletes every option.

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
| — | `SkipsDuplicates` (extra) |

## What this package adds

- **Unbounded CSV streaming** via its own O(1)-memory writer.
- **Automatic multi-sheet splitting** past the 1,048,576-row limit, with continuous serial numbers.
- **Built-in email delivery** — attach-or-link, with a publishable responsive template.
- **First-class completion hooks** — event, notification, callback, email — identical on sync and
  queued paths.
- **Leaner dependency tree** — one fewer third-party wrapper.

## Feature advantages, side by side

| Dimension | This package | Laravel Excel |
| --- | --- | --- |
| API style | Fluent builder | Marker interfaces |
| IDE discoverability | Full autocomplete | Know the interface names |
| Boilerplate (simple export) | One-liner, no class | Dedicated export class |
| Unbounded CSV streaming | ✅ own writer | Heavier, PhpSpreadsheet-bound |
| Auto-split past 1M rows | ✅ built in | Manual |
| Built-in email delivery | ✅ | Roll your own |
| Completion hooks | ✅ event/notify/callback/email | Events via `WithEvents` |
| Dependency weight | Thin engine | Wrapper layer |
| Documentation & community | Growing | Extensive, mature |
| Ecosystem / longevity | Newer | Battle-tested |

## Honest take

- **API design & authoring ergonomics** favor this package — a fluent builder with autocomplete and
  no boilerplate for the common case, plus scale features (streaming, auto-split, email) built in.
- **Ecosystem, documentation, and longevity** favor Laravel Excel today — a decade of community
  answers and corporate maintenance.

For your own projects and anything you'll maintain, the fluent API's daily comfort and the extra
scale features make this package the better tool. Laravel Excel remains the safer pick when you need
the widest community support behind you.
