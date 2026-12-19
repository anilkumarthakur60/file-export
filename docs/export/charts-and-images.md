# Charts & Images

XLSX workbooks can embed native charts and images. Both are passed as PhpSpreadsheet objects, giving
you the full expressiveness of that library while the package handles rendering and delivery.

::: warning
Charts and images apply to **XLSX** only. They are ignored by CSV, TSV, ODS, HTML, and PDF.
:::

## Charts

Build a `PhpOffice\PhpSpreadsheet\Chart\Chart` and attach it with `withCharts()`:

```php
use PhpOffice\PhpSpreadsheet\Chart\Chart;
use PhpOffice\PhpSpreadsheet\Chart\DataSeries;
use PhpOffice\PhpSpreadsheet\Chart\DataSeriesValues;
use PhpOffice\PhpSpreadsheet\Chart\PlotArea;
use PhpOffice\PhpSpreadsheet\Chart\Title;

$series = new DataSeries(
    DataSeries::TYPE_BARCHART,
    DataSeries::GROUPING_STANDARD,
    range(0, 0),
    [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, 'Worksheet!$A$1', null, 1)],
    [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_STRING, 'Worksheet!$A$2:$A$5', null, 4)],
    [new DataSeriesValues(DataSeriesValues::DATASERIES_TYPE_NUMBER, 'Worksheet!$B$2:$B$5', null, 4)],
);

$chart = new Chart(
    'sales',
    new Title('Sales by Month'),
    null,
    new PlotArea(null, [$series]),
);
$chart->setTopLeftPosition('D2');
$chart->setBottomRightPosition('K20');

$exporter->fromQuery(Sale::query())
    ->withHeaders(['Month', 'Total'])
    ->withMapping(fn ($s) => [$s->month, $s->total])
    ->withCharts([$chart])
    ->store();
```

`withCharts(array $charts)` accepts an array of `Chart` objects - attach as many as you need.

## Images & drawings

Embed logos, signatures, or any image with `withImages()`, passing
`PhpOffice\PhpSpreadsheet\Worksheet\Drawing` (or any `BaseDrawing`) objects:

```php
use PhpOffice\PhpSpreadsheet\Worksheet\Drawing;

$logo = new Drawing();
$logo->setName('Logo');
$logo->setDescription('Company logo');
$logo->setPath(public_path('images/logo.png'));
$logo->setCoordinates('A1');
$logo->setHeight(60);

$exporter->fromQuery(Invoice::query())
    ->withHeaders(['No.', 'Total'])
    ->withMapping(fn ($i) => [$i->number, $i->total])
    ->withImages([$logo])
    ->store();
```

`withImages(array $drawings)` accepts an array of drawing objects. The package sets each drawing's
worksheet for you.

::: tip Positioning
Place charts and drawings clear of your data range (e.g. start them a few columns to the right), or
leave room with [`startCell()`](/export/columns-and-sheets#start-cell) so they don't overlap the
table.
:::

## Serialization note

Charts and drawings are attached via the sheet's serialized state. For **queued** exports, keep image
paths absolute and available to the worker (a path under `public_path()` or a mounted volume), since
the worker re-renders the workbook in a separate process.
