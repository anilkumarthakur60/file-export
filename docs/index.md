---
layout: home

hero:
  name: Laravel File Export
  text: Fluent exports & imports that scale
  tagline: XLSX, CSV, TSV, ODS, HTML & PDF — from a 10-row collection to a 10M+ row table. Built directly on PhpSpreadsheet with its own in-house engine, no third-party Laravel-Excel wrapper.
  actions:
    - theme: brand
      text: Get Started
      link: /guide/introduction
    - theme: alt
      text: Quick Start
      link: /guide/quick-start
    - theme: alt
      text: View on GitHub
      link: https://github.com/anilkumarthakur60/file-export

features:
  - icon: ⚡
    title: Fluent, discoverable API
    details: Chain methods on a single builder — every option surfaces via IDE autocomplete. No marker interfaces to memorize, no boilerplate export class for the common case.
  - icon: 📦
    title: Six formats, one API
    details: XLSX, CSV, TSV, ODS, HTML and PDF. Delimited-text streams with no row limit; the rest render through PhpSpreadsheet writers.
  - icon: 🚀
    title: Built to scale
    details: Chunked query reads, automatic multi-sheet splitting past the 1,048,576-row limit, and O(1)-memory CSV streaming for unbounded exports.
  - icon: 🧵
    title: Queue-native
    details: Dispatch any export or import to the queue with one method. Mapping closures are serialized automatically; get notified on completion.
  - icon: 📧
    title: Email & completion hooks
    details: Email the finished file (attach if small, link if large), send a Notification, run a callback, or listen for the ExportCompleted event.
  - icon: 🧩
    title: SOLID & swappable
    details: Every dependency is constructor-injected behind a contract. Swap the filename strategy, URL resolver, or the entire rendering engine. PHPStan level max, fully tested with Pest.
---

## At a glance

```php
use Anil\FileExport\Facades\FileExport;
use Anil\FileExport\Enums\ExportFormat;

return FileExport::fromQuery(User::query())
    ->withHeaders(['Name', 'Email', 'Joined'])
    ->withMapping(fn (User $u) => [$u->name, $u->email, $u->created_at->toDateString()])
    ->format(ExportFormat::XLSX)
    ->download();
```

That is a styled, frozen-header, auto-filtered spreadsheet streamed straight to the browser —
chunked from the database so it never loads every row into memory.

## Why this package?

- **No wrapper tax.** It talks to [PhpSpreadsheet](https://phpspreadsheet.readthedocs.io/) directly
  instead of layering on `maatwebsite/excel`, so the dependency tree is leaner *and* the feature
  set is larger. See the full [comparison](/comparison).
- **Scales in both directions.** Tiny collections and 10M+ row tables use the same fluent API — the
  engine picks streaming, chunking, or auto-splitting for you.
- **Everything is a runtime override.** `config/file-export.php` supplies defaults; every one of them
  can be changed per-export, per-request, per-tenant, without touching the config file.

<div class="tip custom-block" style="padding-top: 8px">

New here? Start with the [Introduction](/guide/introduction), then the
[Quick Start](/guide/quick-start).

</div>
