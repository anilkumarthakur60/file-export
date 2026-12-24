# Installation

## Requirements

- PHP **8.2+**
- Laravel **11, 12, or 13**
- `phpoffice/phpspreadsheet` 1.30+ / 2.x / 3.x - pulled in automatically

## Install via Composer

```bash
composer require anil/file-export
```

The service provider `Anil\FileExport\Providers\FileExportServiceProvider` is **auto-discovered** -
no manual registration needed.

## Publish the configuration (optional)

```bash
php artisan vendor:publish --tag=file-export-config
```

This copies `config/file-export.php` into your app. See the
[Configuration guide](/guide/configuration) for every key.

## Publish the email template (optional)

Only needed if you want to customize the export-ready email body:

```bash
php artisan vendor:publish --tag=file-export-views
# edit resources/views/vendor/file-export/emails/export-ready.blade.php
```

## PDF support

PDF export is not enabled by default - it needs a rendering driver. Install **one** of:

```bash
composer require mpdf/mpdf        # preferred
# or
composer require dompdf/dompdf
# or
composer require tecnickcom/tcpdf
```

The package resolves the available driver automatically, preferring `mpdf`, then `dompdf`, then
`tcpdf`. Exporting to PDF without any driver throws a `FileExportException`.

::: tip
`mpdf/mpdf` is listed under `suggest` in `composer.json`, so Composer will remind you it's
available but never force it on CSV/XLSX-only projects.
:::

## Verify

```php
use Anil\FileExport\Facades\FileExport;

$binary = FileExport::fromArray([[1, 'Ada'], [2, 'Linus']])
    ->withHeaders(['ID', 'Name'])
    ->withMapping(fn (array $r) => $r)
    ->raw();

// $binary now holds a valid XLSX document
```

Next: the [Quick Start](/guide/quick-start).
