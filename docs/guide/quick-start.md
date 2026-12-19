# Quick Start

Every example works through any of the three entry points — controller trait, facade, or dependency
injection. Pick whichever fits your code.

## 1. Controller trait

The fastest path. Add `CanExport` to a controller and call `export()`:

```php
use Anil\FileExport\Traits\CanExport;

class UserController extends Controller
{
    use CanExport;

    public function exportUsers()
    {
        return $this->export(
            builder: User::query(),
            headers: ['Name', 'Email', 'Created At'],
            mapping: fn (User $user) => [
                $user->name,
                $user->email,
                $user->created_at->format('Y-m-d'),
            ],
        )->toResponse();
    }
}
```

The trait also gives you `exportCollection()`, `exportUsing()`, and `fileExporter()` for full access.

## 2. Facade

```php
use Anil\FileExport\Facades\FileExport;

return FileExport::fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn (User $user) => [$user->name, $user->email])
    ->store()
    ->toResponse();
```

## 3. Dependency injection (recommended)

Best for testability — the exporter and its every dependency are container-resolved:

```php
use Anil\FileExport\Services\FileExporter;

class ReportController extends Controller
{
    public function __construct(
        private readonly FileExporter $exporter,
    ) {}

    public function generate()
    {
        return $this->exporter
            ->fromQuery(Report::query())
            ->withHeaders(['Title', 'Status'])
            ->withMapping(fn (Report $r) => [$r->title, $r->status])
            ->store()
            ->toResponse();
    }
}
```

## The three-step recipe

Nearly every export is the same three steps:

1. **Choose a source** — `fromQuery()`, `fromCollection()`, `fromArray()`, `fromIterator()`,
   `fromGenerator()`, `fromView()`, or `fromExportable()`.
2. **Describe the columns** — `withHeaders([...])` and `withMapping(fn ($row) => [...])`.
3. **Deliver it** — `store()`, `download()`, `queue()`, or `raw()`.

```php
$exporter
    ->fromQuery(User::query())                              // 1. source
    ->withHeaders(['Name', 'Email'])                        // 2. columns
    ->withMapping(fn (User $u) => [$u->name, $u->email])    //    "
    ->download();                                           // 3. deliver
```

## Import in 30 seconds

```php
use Anil\FileExport\Facades\FileImport;

// Just read the rows
$rows = FileImport::from('users.xlsx')->toArray();

// Or map to models with an importable class
FileImport::from('users.xlsx')->import(new UserImport);
```

See [Importing → Getting Started](/import/getting-started).

## Where to next?

- [Data Sources](/export/data-sources) — every way to feed an export.
- [Output Modes](/export/output-modes) — store, download, queue, raw.
- [Formats](/export/formats) — XLSX, CSV, TSV, ODS, HTML, PDF.
- [Large Datasets](/export/large-datasets) — millions of rows.
