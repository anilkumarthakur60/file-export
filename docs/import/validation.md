# Validation

Validate each row against Laravel validation rules before it is consumed or persisted. Optionally
transform rows first, and collect failures instead of throwing.

## Rules - `ValidatesRows`

```php
/** @return array<string, mixed> */
public function rules(): array;
```

Each row is validated before consumption. A row that fails is **skipped** from further processing:

```php
use Anil\FileExport\Import\Contracts\MapsToModel;
use Anil\FileExport\Import\Contracts\UsesHeadingRow;
use Anil\FileExport\Import\Contracts\ValidatesRows;
use Illuminate\Database\Eloquent\Model;

class UserImport implements MapsToModel, UsesHeadingRow, ValidatesRows
{
    public function headingRow(): int { return 1; }

    public function rules(): array
    {
        return [
            'email' => 'required|email',
            'name'  => 'required|string|max:255',
        ];
    }

    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email'], 'name' => $row['name']]);
    }
}
```

The rule keys match the row's array keys - the slugged heading labels when `UsesHeadingRow` is used,
or numeric indexes otherwise.

::: warning Default behavior throws
Without `SkipsOnFailure`, the first failing row throws
`Illuminate\Validation\ValidationException` and aborts the import. Add `SkipsOnFailure` (below) to
collect failures and continue.
:::

## Transform before validating - `PreparesForValidation`

```php
public function prepareForValidation(array $row, int $index): array;
```

Mutate a row before it is validated and consumed - trim whitespace, normalize casing, coerce types,
supply defaults:

```php
class UserImport implements MapsToModel, UsesHeadingRow, ValidatesRows, PreparesForValidation
{
    public function headingRow(): int { return 1; }

    public function prepareForValidation(array $row, int $index): array
    {
        $row['email'] = strtolower(trim($row['email'] ?? ''));

        return $row;
    }

    public function rules(): array
    {
        return ['email' => 'required|email'];
    }

    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email']]);
    }
}
```

`$index` is the row index (`0` for `MapsCells`). The transformed row is what gets validated,
persisted, and delivered.

## Collect failures - `SkipsOnFailure`

```php
public function onFailure(array $failures): void;   // Failure[]
```

Instead of throwing, failing rows are recorded and skipped; `onFailure()` receives an array of
`Failure` objects:

```php
use Anil\FileExport\Import\Contracts\SkipsOnFailure;
use Anil\FileExport\Import\Failure;

class UserImport implements MapsToModel, UsesHeadingRow, ValidatesRows, SkipsOnFailure
{
    public array $failures = [];

    public function headingRow(): int { return 1; }
    public function rules(): array { return ['email' => 'required|email']; }

    /** @param Failure[] $failures */
    public function onFailure(array $failures): void
    {
        foreach ($failures as $failure) {
            $this->failures[] = [
                'row'    => $failure->row,      // 1-based worksheet row number
                'errors' => $failure->errors,   // array<int, string> messages
                'values' => $failure->values,   // the offending row values
            ];
        }
    }

    public function model(array $row): Model|array|null
    {
        return new User(['email' => $row['email']]);
    }
}
```

### The `Failure` object

`Anil\FileExport\Import\Failure` carries three read-only properties:

| Property | Type | Description |
| --- | --- | --- |
| `row` | `int` | 1-based worksheet row number. |
| `errors` | `array<int, string>` | Validation error messages. |
| `values` | `array<int\|string, mixed>` | The row values that failed. |

## Order of operations

For each row the reader runs, in order:

1. Build the row (with heading keys if `UsesHeadingRow`).
2. Skip if empty (when `SkipsEmptyRows`).
3. `prepareForValidation()` (when `PreparesForValidation`).
4. Validate against `rules()` (when `ValidatesRows`) - on failure, record via `onFailure()` and skip,
   or throw.
5. `onRow()` (when `HandlesEachRow`).
6. Map to model and buffer/persist (when `MapsToModel`).
7. Collect for `array()` / `collection()` (when `ReceivesArray` / `ReceivesCollection`).
