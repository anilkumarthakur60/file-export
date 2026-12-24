---
layout: home

hero:
  name: Laravel File Export
  text: Export and import files with Laravel
  tagline: Write XLSX, CSV, TSV, ODS, HTML, and PDF files, or read spreadsheet data back into your app.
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
    title: Chainable API
    details: Configure an export by chaining methods on the exporter. Use an exportable class when you want to reuse or organize the setup.
  - icon: 📦
    title: Six formats, one API
    details: XLSX, CSV, TSV, ODS, HTML and PDF. Delimited-text streams with no row limit; the rest render through PhpSpreadsheet writers.
  - icon: 🚀
    title: Large exports
    details: Query exports are read in chunks. Large XLSX and ODS exports can be split across sheets, while CSV and TSV are written row by row.
  - icon: 🧵
    title: Queue-native
    details: Queue exports and imports with one method. Mapping closures are serialized for queued jobs, and completion events are available.
  - icon: 📧
    title: Email & completion hooks
    details: Email the finished file, send a notification, run a callback, or listen for the ExportCompleted event.
  - icon: 🧩
    title: Replaceable components
    details: The filename strategy, URL resolver, and export engine are bound to contracts and can be replaced.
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

This returns an XLSX download with a styled header and an auto-filter. Query results are read in
chunks rather than loaded into memory all at once.

## What it does

- It uses PhpSpreadsheet for spreadsheet, HTML, and PDF output. CSV and TSV use a separate writer. See the [comparison](/comparison) with `maatwebsite/excel`.
- The same API accepts in-memory data and database queries. Query exports use chunking, and some formats can be split across sheets.
- Values in `config/file-export.php` are defaults. You can override supported options on an individual export.

<div class="tip custom-block" style="padding-top: 8px">

New here? Start with the [Introduction](/guide/introduction), then the
[Quick Start](/guide/quick-start).

</div>
