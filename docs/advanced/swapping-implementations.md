# Swapping Implementations

The package is built on contracts and constructor injection (Dependency Inversion), so you can replace
any moving part by binding your own implementation in a service provider. Nothing is `new`ed
internally that can't be swapped.

## Filename strategy — `FilenameGenerator`

Control how stored filenames are built. The default is `TimestampedFilenameGenerator`
(`{prefix}-{random}_{timestamp}.{ext}`).

```php
namespace Anil\FileExport\Contracts;

interface FilenameGenerator
{
    public function generate(?string $customName, ExportFormat $format): string;
}
```

Bind your own — for example, hashed names:

```php
use Anil\FileExport\Contracts\FilenameGenerator;
use Anil\FileExport\Enums\ExportFormat;

class HashedFilenameGenerator implements FilenameGenerator
{
    public function generate(?string $customName, ExportFormat $format): string
    {
        $base = $customName ?? bin2hex(random_bytes(8));

        return hash('sha256', $base . microtime()) . '.' . $format->extension();
    }
}

// In a service provider:
$this->app->bind(FilenameGenerator::class, HashedFilenameGenerator::class);
```

## URL strategy — `UrlResolver`

Control how download URLs are resolved. The default is `TemporaryUrlResolver` (tries a signed
temporary URL, falls back to a public URL for local disks).

```php
namespace Anil\FileExport\Contracts;

interface UrlResolver
{
    public function resolve(string $disk, string $path, ?int $expiresInDays = null): string;
}
```

Bind your own — for example, a CloudFront domain:

```php
use Anil\FileExport\Contracts\UrlResolver;

class CloudfrontUrlResolver implements UrlResolver
{
    public function resolve(string $disk, string $path, ?int $expiresInDays = null): string
    {
        return 'https://cdn.acme.test/' . ltrim($path, '/');
    }
}

$this->app->bind(UrlResolver::class, CloudfrontUrlResolver::class);
```

## Rendering engine — `ExportEngine`

The entire rendering backend is behind one contract (default: `SpreadsheetEngine`). Swap it to render
with a different library, mock it in tests, or add instrumentation. See
[Custom Engine](/advanced/custom-engine).

```php
namespace Anil\FileExport\Engine\Contracts;

interface ExportEngine
{
    public function store(ExportDocument $document, string $disk, string $path, ExportFormat $format): bool;
    public function download(ExportDocument $document, string $filename, ExportFormat $format): BinaryFileResponse;
    public function raw(ExportDocument $document, ExportFormat $format): string;
}
```

## Config as the single source of truth

The `ExportConfig` DTO is registered as a **singleton** built from `config('file-export')`. Rebind or
extend it to change defaults for the whole application at runtime (e.g. per tenant):

```php
use Anil\FileExport\DataTransferObjects\ExportConfig;

$this->app->extend(ExportConfig::class, fn (ExportConfig $c) =>
    ExportConfig::fromArray([...config('file-export'), 'disk' => tenantDisk()])
);
```

## What the provider binds

For reference, `FileExportServiceProvider` registers:

| Contract | Default implementation |
| --- | --- |
| `Contracts\FilenameGenerator` | `Services\TimestampedFilenameGenerator` |
| `Contracts\UrlResolver` | `Services\TemporaryUrlResolver` |
| `Engine\Contracts\ExportEngine` | `Engine\SpreadsheetEngine` |
| `DataTransferObjects\ExportConfig` | singleton from config |

`FileExporter`, `FileImporter`, and `ExportCompletionHandler` are self-bound and fully injectable.
Override any binding in your own provider — yours wins.
