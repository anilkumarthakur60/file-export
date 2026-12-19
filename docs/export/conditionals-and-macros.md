# Conditionals & Macros

The exporter uses Laravel's `Conditionable` and `Macroable` traits, so you can branch the chain
without breaking it and add your own reusable shortcuts.

## Conditionals — `when()` / `unless()`

Apply configuration only when a condition holds, keeping the fluent chain intact:

```php
$exporter->fromQuery(User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])
    ->when($request->boolean('with_index'), fn ($e) => $e->withSerialNumber())
    ->when($request->filled('format'), fn ($e) => $e->format(ExportFormat::from($request->format)))
    ->store();
```

`when($value, $callback)` runs the callback only when `$value` is truthy; `unless()` is the inverse.
The callback receives the exporter and should return it (or a mutated version):

```php
->unless($user->isAdmin(), fn ($e) => $e->withLimit(100))   // non-admins get 100 rows max
```

Both accept an optional default callback that runs when the condition is false:

```php
->when(
    $format === 'pdf',
    fn ($e) => $e->format(ExportFormat::PDF),
    fn ($e) => $e->format(ExportFormat::XLSX),   // else branch
)
```

## Macros — reusable shortcuts

Register a macro (typically in a service provider's `boot()`) to package a common chain under one
name:

```php
use Anil\FileExport\Services\FileExporter;

FileExporter::macro('asReport', function (string $name) {
    /** @var FileExporter $this */
    return $this->filename($name)
        ->withSerialNumber()
        ->withCompletionEvent();
});
```

Then use it anywhere:

```php
$exporter->fromQuery(User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])
    ->asReport('q3')
    ->store();
```

Inside a macro, `$this` is the exporter instance — chain any of its methods and return `$this` to keep
the fluent contract.

::: tip
`FileImporter` is also `Conditionable` and `Macroable`, so the same `when()`/`unless()`/`macro()`
patterns apply to imports.
:::
