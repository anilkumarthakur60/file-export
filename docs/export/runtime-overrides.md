# Runtime Overrides

Everything in `config/file-export.php` is a **default**. Every value can be overridden from code, per
export, without touching the config file. This is the idiomatic way to vary behavior at runtime — per
user, per request, per tenant, per report type.

```php
use Anil\FileExport\DataTransferObjects\StyleConfig;
use Anil\FileExport\DataTransferObjects\CsvSettings;

$exporter->fromQuery(User::query())
    ->withHeaders(['Name'])
    ->withMapping(fn ($u) => [$u->name])

    ->disk('s3')                                 // config: disk
    ->path("reports/{$tenant->id}")              // config: path
    ->format(ExportFormat::CSV)                  // config: default_format
    ->withChunkSize(2000)                        // config: chunk_size
    ->maxRows(null)                              // config: max_rows (null = unlimited here)
    ->autoSplit(true, 500_000)                   // config: auto_split.*
    ->expireAfterDays(30)                        // config: expire_days (signed-URL lifetime)
    ->withStyling($style)                        // config: styling.*
    ->withCsvSettings($csv)                      // config: csv.*
    ->withProperties([...])                      // config: properties.*
    ->onConnection('redis')->onQueue('exports')  // config: queue.*
    ->notifyMail('ops@acme.test')
    ->mailSubject('Tenant export')               // config: mail.subject
    ->mailAttachThreshold(5_000_000)             // config: mail.attach_threshold
    ->store();
```

## Override → config key map

| Override | Replaces config key |
| --- | --- |
| `disk(string)` | `disk` |
| `path(string)` | `path` |
| `format(ExportFormat)` | `default_format` |
| `withChunkSize(int)` | `chunk_size` |
| `maxRows(?int)` | `max_rows` |
| `autoSplit(?bool, ?int)` | `auto_split.enabled`, `auto_split.rows_per_sheet` |
| `expireAfterDays(int)` | `expire_days` |
| `withStyling(StyleConfig)` | `styling.*` |
| `withCsvSettings(CsvSettings)` | `csv.*` |
| `withProperties(array)` | `properties.*` |
| `onConnection(?string)` / `onQueue(?string)` | `queue.connection` / `queue.queue` |
| `mailSubject(string)` | `mail.subject` |
| `mailAttachThreshold(int)` | `mail.attach_threshold` |

## `null` really means "unlimited"

`maxRows(null)` explicitly clears the row guard for that export — the exporter tracks that the value
was deliberately overridden, so a `null` is honored rather than falling back to the config default.

## Changing defaults for a whole request

Overrides are per-export. If you need new **defaults** for every export in a request (not per-export),
rebind the `ExportConfig` singleton in a service provider — it is the single source of truth all
exporters resolve from:

```php
use Anil\FileExport\DataTransferObjects\ExportConfig;

$this->app->extend(ExportConfig::class, function (ExportConfig $config) {
    return ExportConfig::fromArray([
        ...config('file-export'),
        'disk' => 'tenant-' . tenant()->id,
    ]);
});
```

See the [Configuration Keys reference](/reference/config-reference) for the full key ↔ property table.
