# Data Sources

An export starts by choosing where its rows come from. Each source method clears any previously set
source, so call exactly one per sheet.

| Method | Source | Memory profile | Queue-safe? |
| --- | --- | --- | --- |
| `fromQuery()` | Eloquent query / relation / factory closure | Streamed via DB cursor | ✅ (pass a closure) |
| `fromCollection()` | `Illuminate\Support\Collection` | Fully in memory | ✅ |
| `fromArray()` | Plain PHP array | Fully in memory | ✅ |
| `fromIterator()` | `Traversable` | Lazy, single pass | ❌ (live iterator) |
| `fromGenerator()` | Generator factory closure | Lazy, streamed | ❌ (generators can't serialize) |
| `fromView()` | Blade view / factory closure | HTML built in memory | ✅ (with view closure) |
| `fromExportable()` | Reusable `Exportable` + a query/collection | Depends on source | ✅ |

## From a query (chunked, memory-efficient)

The preferred source for database data. Rows stream from an unbuffered cursor, so memory stays
bounded regardless of table size.

```php
$exporter->fromQuery(User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn (User $u) => [$u->name, $u->email]);
```

::: warning Queueing a query export?
A live Eloquent builder holds a database connection that **cannot** be serialized onto a queue. Pass
a *factory closure* instead - it is rebuilt fresh inside the job:

```php
$exporter->fromQuery(fn () => User::query())   // for ->queue()
```

`queue()` throws `FileExportException::queueRequiresSerializableQuery()` if you hand it a live builder.
:::

## From a relation

Relations work exactly like queries:

```php
$exporter->fromQuery($team->members())
    ->withHeaders(['Name'])
    ->withMapping(fn ($m) => [$m->name]);
```

## From a collection (in-memory)

For data already loaded in memory:

```php
$exporter->fromCollection(collect($data))
    ->withHeaders(['Key', 'Value'])
    ->withMapping(fn (array $item) => [$item['key'], $item['value']]);
```

## From an array

```php
$exporter->fromArray([[1, 'Ada'], [2, 'Linus']])
    ->withHeaders(['ID', 'Name'])
    ->withMapping(fn (array $r) => $r);
```

## From a generator (streamed)

Great for generating rows on the fly without holding them all in memory:

```php
$exporter->fromGenerator(function () {
        foreach (range(1, 1_000_000) as $i) {
            yield ['row' => $i];
        }
    })
    ->withHeaders(['Row'])
    ->withMapping(fn (array $r) => [$r['row']]);
```

::: tip
Generators and live iterators are consumed **once** and are **not** queue-serializable. Use them for
synchronous exports; for queued exports prefer `fromQuery()` with a closure or `fromArray()`.
:::

## From an iterator

Any `Traversable` - a cursor, a lazy collection, a custom `Iterator`:

```php
$exporter->fromIterator($someIterator)
    ->withHeaders(['A', 'B'])
    ->withMapping(fn ($row) => [$row->a, $row->b]);
```

## From a Blade view

Render a Blade template whose own table markup defines the sheet layout. Best for small-to-medium,
richly formatted documents (invoices, statements):

```php
$exporter->fromView(fn () => view('reports.invoice', ['order' => $order]));
```

View sheets skip `withHeaders()`/`withMapping()` - the view supplies the content. See
[Formats → HTML](/export/formats#html) for how the HTML is loaded into the worksheet.

## From a reusable Exportable class

Encapsulate headers + mapping in a class you can reuse across the app:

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

$exporter->fromExportable(new UserExport, User::with('role')->query())->store();
```

The `$source` may be a query/relation (streamed) or a collection (in memory). See
[Reusable Exportables](/export/exportable-classes) for more.

## Mapping rows

`withMapping()` receives one row at a time - a model, an array, or whatever your source yields - and
must return an array of cell values, one per header, in order:

```php
->withMapping(fn (User $u) => [
    $u->name,                       // → column A
    $u->email,                      // → column B
    $u->created_at->toDateString(), // → column C
])
```

Return values are written as-is; dates, numbers, booleans, and `Stringable`/`__toString` objects are
all handled by the engine. See [Styling → Column formats](/export/columns-and-sheets#column-formats)
to control how numbers and dates render.
