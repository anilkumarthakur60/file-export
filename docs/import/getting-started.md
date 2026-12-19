# Importing - Getting Started

Read spreadsheets with the `FileImporter`. Like the exporter, it has three entry points - inject the
service, use the `FileImport` facade, or the `CanImport` controller trait - plus a rich,
interface-driven layer for mapping rows to models, validating, batching, and upserting.

## Entry points

```php
// 1. Facade
use Anil\FileExport\Facades\FileImport;

// 2. Dependency injection
use Anil\FileExport\Services\FileImporter;

// 3. Controller trait
use Anil\FileExport\Traits\CanImport;
```

## Quick reads

For a one-off read with no mapping, `toArray()` and `toCollection()` return every sheet's rows:

```php
$sheets = FileImport::from('users.xlsx')->toArray();
// [ [ [ 'A1val', 'B1val' ], [ 'A2val', 'B2val' ] ], ...one array per sheet ]

$rows = FileImport::from('users.xlsx', 's3')->toCollection();
// Collection of row Collections
```

- `from(string $file, ?string $disk = null)` - set the source. Pass an absolute local path with no
  disk, or a path relative to the given (or default) disk. Remote-disk files (S3, etc.) are copied to
  a temp file automatically and cleaned up afterward.
- `toArray()` → `array<int, array<int, array<int|string, mixed>>>` (sheets → rows → cells).
- `toCollection()` → `Collection<int, Collection<int, array>>`.

### Via the trait

```php
class ImportController extends Controller
{
    use CanImport;

    public function preview(Request $request)
    {
        $rows = $this->importArray($request->file('sheet')->getRealPath());

        return view('import.preview', ['rows' => $rows]);
    }
}
```

Trait helpers: `importArray()`, `importCollection()`, `importUsing()`, and `fileImporter()` for full
access.

## Driving an importable

For anything beyond a raw read - mapping to models, validating, batching - define an **importable**:
a plain class implementing one or more [import contracts](/import/contracts). The reader inspects
which contracts the class implements and behaves accordingly.

```php
use Anil\FileExport\Import\Contracts\MapsToModel;
use Anil\FileExport\Import\Contracts\UsesHeadingRow;
use Illuminate\Database\Eloquent\Model;

class UserImport implements MapsToModel, UsesHeadingRow
{
    public function headingRow(): int
    {
        return 1;
    }

    public function model(array $row): Model|array|null
    {
        return new User([
            'name'  => $row['name'],
            'email' => $row['email'],
        ]);
    }
}

FileImport::from('users.xlsx')->import(new UserImport);
```

With `UsesHeadingRow`, each row arrives as an associative array keyed by the **slugged** heading
labels - `"First Name"` becomes `first_name`.

## Reading headings

`UsesHeadingRow` turns row arrays into associative arrays. The heading formatter slugs each label
with underscores:

| Heading in file | Array key |
| --- | --- |
| `Name` | `name` |
| `Email Address` | `email_address` |
| `Created At` | `created_at` |

Without `UsesHeadingRow`, rows are plain zero-indexed arrays (`$row[0]`, `$row[1]`, …).

## Sync vs. queued

```php
FileImport::from('users.xlsx')->import(new UserImport);   // synchronous
FileImport::from('users.xlsx')->queue(new UserImport);    // background job(s)
```

Queued imports dispatch an `ImportFile` job - or, if the importable implements `ReadsChunked`, one
`ReadImportChunk` job per row window. See [Large & Queued Imports](/import/large-imports).

## Next

- [Import Contracts](/import/contracts) - the full catalog of capabilities.
- [Models & Persistence](/import/models-and-persistence) - insert, batch, upsert, dedupe.
- [Validation](/import/validation) - rules, preparation, failure handling.
