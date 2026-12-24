# FileImporter API

`Anil\FileExport\Services\FileImporter` - the fluent import API. `final`, uses `Conditionable` and
`Macroable`. Available via dependency injection, the `FileImport` facade, or the `CanImport` trait.

## Methods

| Method | Returns | Description |
| --- | --- | --- |
| `from(string $file, ?string $disk = null): self` | `self` | Set the source file. Absolute local path with no disk, or a path relative to the given/default disk. |
| `toArray(): array` | `array<int, array<int, array<int\|string, mixed>>>` | Read every sheet into a nested array (sheets → rows → cells). No heading mapping. |
| `toCollection(): Collection` | `Collection<int, Collection<int, array>>` | Read every sheet into a Collection of row Collections. |
| `import(object $importable): void` | `void` | Drive an importable synchronously over the file. |
| `queue(object $importable): void` | `void` | Queue the import. One `ImportFile` job, or one `ReadImportChunk` per window when the importable implements `ReadsChunked`. Throws `FileImportException::missingFile()` if no file set. |

Inherited traits add `when()`, `unless()`, and `FileImporter::macro()`.

## `FileImport` facade

`Anil\FileExport\Facades\FileImport` - `@mixin FileImporter`. All `FileImporter` methods are callable
statically:

```php
FileImport::from('users.xlsx')->toArray();
FileImport::from('users.xlsx', 's3')->import(new UserImport);
FileImport::from('big.xlsx')->queue(new UserImport);
```

## `CanImport` trait helpers

`Anil\FileExport\Traits\CanImport` - for controllers. All `protected`.

| Method | Returns | Description |
| --- | --- | --- |
| `importArray(string $file, ?string $disk = null): array` | nested array | `from()->toArray()`. |
| `importCollection(string $file, ?string $disk = null): Collection` | collection | `from()->toCollection()`. |
| `importUsing(object $importable, string $file, ?string $disk = null): void` | `void` | `from()->import()`. |
| `fileImporter(): FileImporter` | `FileImporter` | Fresh importer from the container. |

## Read-result shapes

**`toArray()`** - one entry per sheet, each a list of rows, each row a list (or heading-keyed map) of
cells:

```php
[
    // Sheet 1
    [
        ['Ada', 'ada@x.com'],
        ['Linus', 'linus@x.com'],
    ],
    // Sheet 2
    [ /* ... */ ],
]
```

**`toCollection()`** - the same, as nested `Illuminate\Support\Collection` instances.

## Remote files

`from()` accepts a disk. Files on non-local disks (S3, GCS) are streamed to a temporary local file for
reading and cleaned up afterward - transparently.

## Related

- [Import Contracts](/reference/import-contracts) - the full interface catalog.
- [Getting Started](/import/getting-started) - usage walkthrough.
- [Jobs](/reference/jobs) - `ImportFile`, `ReadImportChunk`.
