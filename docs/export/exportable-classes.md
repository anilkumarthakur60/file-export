# Reusable Exportables

When the same export definition is used in multiple places, extract it into a class implementing the
`Exportable` contract. It bundles the headers and the row mapping into one reusable, testable unit.

## The contract

```php
namespace Anil\FileExport\Contracts;

use Anil\FileExport\Enums\ExportFormat;

interface Exportable
{
    /** @return array<int, string> */
    public function headers(): array;

    /** @return array<int, mixed> */
    public function map(mixed $row): array;
}
```

Two methods:

- **`headers()`** — the column labels.
- **`map(mixed $row)`** — maps one row (model or array) to cell values, in header order.

## Define one

```php
use Anil\FileExport\Contracts\Exportable;

class UserExport implements Exportable
{
    public function headers(): array
    {
        return ['Name', 'Email', 'Role'];
    }

    public function map(mixed $row): array
    {
        return [$row->name, $row->email, $row->role->name];
    }
}
```

## Use it

Pass the exportable plus a data source (query, relation, or collection) to `fromExportable()`:

```php
$exporter->fromExportable(new UserExport, User::with('role')->query())->store();
```

Or via the `CanExport` trait helper:

```php
$this->exportUsing(new UserExport, User::with('role')->query());
```

The source may be:

- an Eloquent **query** or **relation** → streamed (memory-efficient), and
- a **collection** → held in memory.

## Combine with runtime options

`fromExportable()` sets only headers and mapping — everything else still chains as usual:

```php
$exporter->fromExportable(new UserExport, User::query())
    ->withSerialNumber()
    ->format(ExportFormat::CSV)
    ->disk('s3')
    ->queue();
```

## When to use this vs. inline mapping

- **Inline `withMapping()`** — one-off exports; least ceremony.
- **`Exportable` class** — the definition is reused, needs its own tests, or is complex enough to
  warrant a name. This is the closest analog to a Laravel-Excel "export class", but scoped to just
  headers + mapping.

::: tip
Keep `Exportable` classes free of side effects — they should be pure transformations of a row. Put
data-fetching in the query you pass as the source, not in `map()`.
:::
