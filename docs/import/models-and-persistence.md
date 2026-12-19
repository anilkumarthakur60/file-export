# Models & Persistence

Map rows to Eloquent models and control how they are written - one by one, in batches, upserted, or
insert-or-ignored. All of this is driven by contracts on your importable; the internal `ModelImporter`
resolves the right write strategy.

## Map rows to models - `MapsToModel`

```php
public function model(array $row): Model|array|null;
```

Return a single model, an **array of models**, or `null` to skip the row:

```php
use Anil\FileExport\Import\Contracts\MapsToModel;
use Anil\FileExport\Import\Contracts\UsesHeadingRow;
use Illuminate\Database\Eloquent\Model;

class UserImport implements MapsToModel, UsesHeadingRow
{
    public function headingRow(): int { return 1; }

    public function model(array $row): Model|array|null
    {
        if (empty($row['email'])) {
            return null;   // skip
        }

        return new User([
            'name'  => $row['name'],
            'email' => $row['email'],
        ]);
    }
}
```

By default (no other persistence contract), each mapped model is saved individually with
`Model::save()`.

## Batch inserts - `BatchesInserts`

```php
public function batchSize(): int;
```

Buffers mapped models and writes them in bulk `insert`s of `batchSize()`, grouped per model class.
This turns thousands of per-row `save()` calls into a handful of bulk inserts - the single biggest
speedup for large imports:

```php
class UserImport implements MapsToModel, UsesHeadingRow, BatchesInserts
{
    public function headingRow(): int { return 1; }
    public function batchSize(): int { return 1000; }

    public function model(array $row): Model|array|null
    {
        return new User(['name' => $row['name'], 'email' => $row['email']]);
    }
}
```

::: warning
Bulk `insert` bypasses Eloquent events and `created_at`/`updated_at` timestamps. Include timestamps in
the mapped attributes if you need them, or use per-row saves (omit `BatchesInserts`) when you rely on
model events.
:::

## Upserts - `Upserts` (+ `SpecifiesUpsertColumns`)

```php
public function uniqueBy(): string|array;         // Upserts
public function upsertColumns(): array;           // SpecifiesUpsertColumns (optional)
```

Insert new rows and update existing ones, keyed by the unique column(s). By default every column is
updated; add `SpecifiesUpsertColumns` to restrict which columns change on update:

```php
class UserImport implements MapsToModel, UsesHeadingRow, Upserts, SpecifiesUpsertColumns
{
    public function headingRow(): int { return 1; }
    public function uniqueBy(): string|array { return 'email'; }
    public function upsertColumns(): array { return ['name']; }   // only update name

    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email'], 'name' => $row['name']]);
    }
}
```

Combine with `BatchesInserts` to upsert in batches.

## Insert-or-ignore duplicates - `SkipsDuplicates` *(marker)*

Persist with "insert or ignore" so rows with duplicate keys are silently skipped rather than raising a
unique-constraint error:

```php
class UserImport implements MapsToModel, UsesHeadingRow, SkipsDuplicates
{
    public function headingRow(): int { return 1; }
    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email'], 'name' => $row['name']]);
    }
}
```

If both `Upserts` and `SkipsDuplicates` are present, **`Upserts` takes precedence**.

## Continue past errors - `SkipsOnError`

```php
public function onError(\Throwable $e): void;
```

When a row (or batch) throws during persistence, `onError()` is called and the import continues
instead of aborting. Without this contract, the exception propagates:

```php
class UserImport implements MapsToModel, UsesHeadingRow, SkipsOnError
{
    public function headingRow(): int { return 1; }

    public function onError(\Throwable $e): void
    {
        report($e);   // log and keep going
    }

    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email']]);
    }
}
```

## Write-strategy summary

| Contracts present | How rows are written |
| --- | --- |
| `MapsToModel` only | Per-row `Model::save()` |
| `+ BatchesInserts` | Bulk `insert()` per `batchSize()`, grouped by model |
| `+ Upserts` | `upsert($rows, uniqueBy(), $columns)` |
| `+ Upserts + SpecifiesUpsertColumns` | `upsert()` updating only `upsertColumns()` |
| `+ SkipsDuplicates` | `insertOrIgnore()` |
| `+ SkipsOnError` | Any of the above, wrapped so exceptions call `onError()` |

## Putting it together

A common production importable:

```php
class UserImport implements
    MapsToModel,
    UsesHeadingRow,
    BatchesInserts,
    Upserts,
    SkipsOnError
{
    public function headingRow(): int { return 1; }
    public function batchSize(): int { return 2000; }
    public function uniqueBy(): string|array { return 'email'; }
    public function onError(\Throwable $e): void { report($e); }

    public function model(array $row): Model|array|null
    {
        return new User([
            'email' => $row['email'],
            'name'  => $row['name'],
        ]);
    }
}
```

For validation before persistence, see [Validation](/import/validation).
