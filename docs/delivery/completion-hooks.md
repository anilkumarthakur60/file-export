# Completion Hooks

React to a finished export - on **both** the synchronous `store()` path and after a queued export's
job completes. Four mechanisms, mix and match freely.

```php
use Anil\FileExport\DataTransferObjects\ExportResult;

$exporter->fromQuery(fn () => User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])

    // 1. Email the file (attach if small, link if large)
    ->notifyMail('boss@example.com')                // or ['a@x.com', 'b@x.com']

    // 2. Send a Laravel Notification to a notifiable
    ->notify($user, new ExportReadyNotification)

    // 3. Run a callback with the ExportResult
    ->onCompletion(fn (ExportResult $result) => Log::info($result->url))

    // 4. The ExportCompleted event fires by default (disable with ->withCompletionEvent(false))
    ->queue();
```

All four run through a single `ExportCompletionHandler`, so behavior is identical whether the export
ran synchronously or on the queue.

## 1. Email - `notifyMail()`

Email the finished file to one or more recipients:

```php
->notifyMail('boss@example.com')
->notifyMail(['ops@acme.test', 'lead@acme.test'])
->mailSubject('Your monthly report')       // override the subject
->mailAttachThreshold(5_000_000)           // attach if ≤ 5 MB, else link
```

The file is attached when at or below the threshold (10 MB by default), otherwise a download link is
sent. See [Email Delivery](/delivery/email).

## 2. Notification - `notify()`

Send any Laravel `Notification` to a notifiable when the export finishes:

```php
use Illuminate\Notifications\Notification;

->notify($user, new ExportReadyNotification($someContext))
```

`$notifiable` is typically an Eloquent model using the `Notifiable` trait. Build your notification's
channels/content as usual; pass the `ExportResult` in via its constructor if you need the URL.

## 3. Callback - `onCompletion()`

Run an arbitrary callback receiving the `ExportResult`:

```php
->onCompletion(function (ExportResult $result) {
    Cache::put("export:{$result->filename}", $result->url, now()->addDay());
})
```

::: warning Serializable when queued
For queued exports the callback (and everything it captures) must be serializable. A closure that
captures a PDO connection, an open file handle, or a request object cannot be queued. Capture plain
scalars/IDs and re-resolve services inside the callback.
:::

## 4. Event - `ExportCompleted`

The `ExportCompleted` event fires on every export by default. Listen for it anywhere - the most
decoupled option:

```php
use Anil\FileExport\Events\ExportCompleted;
use Illuminate\Support\Facades\Event;

Event::listen(ExportCompleted::class, function (ExportCompleted $e) {
    // $e->result->filename, ->url, ->path, ->disk, ->format, ->mimeType
});
```

Disable it per export when you don't want it:

```php
->withCompletionEvent(false)
```

## The `ExportResult` payload

Every hook receives (or can access) an `ExportResult`:

| Property | Type | Notes |
| --- | --- | --- |
| `filename` | `string` | Generated filename. |
| `url` | `?string` | Download URL (signed for cloud disks). |
| `path` | `?string` | Path relative to the disk root. |
| `disk` | `?string` | Filesystem disk name. |
| `format` | `?string` | Format/extension. |
| `mimeType` | `?string` | MIME type. |

Methods: `toResponse(int $status = 200): JsonResponse` and `toArray(): array`.

## When do hooks run?

- **`store()`** - synchronously, right after the file is written, if there is completion "work" to do.
- **`queue()`** - inside the `PerformExport` job, after the worker writes the file. There is no
  separate follow-up job; completion runs inline in the same job.
