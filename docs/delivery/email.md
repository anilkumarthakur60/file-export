# Email Delivery

Email a finished export with one method. The package decides intelligently whether to **attach** the
file or send a **download link**, and ships a polished, responsive email template you can customize.

## Send it

```php
$exporter->fromQuery(fn () => User::query())
    ->withHeaders(['Name', 'Email'])
    ->withMapping(fn ($u) => [$u->name, $u->email])
    ->notifyMail('boss@example.com')     // or ['a@x.com', 'b@x.com']
    ->queue();
```

`notifyMail(string|array $recipients)` registers the recipients. The email is sent through the same
[completion handler](/delivery/completion-hooks) that powers all post-export actions, so it works for
both `store()` and `queue()`.

## Attach vs. link

The file is **attached** when its size is at or below the threshold, otherwise a **download link** is
emailed instead (signed for cloud disks):

```php
->mailAttachThreshold(5_000_000)   // attach if ≤ 5 MB (default 10 MB)
```

| Condition | Delivery |
| --- | --- |
| File size ≤ `attach_threshold` | Attached directly |
| File size > `attach_threshold` | Download link |
| File missing at send time | Download link |

Defaults come from the `mail` config section (`attach_threshold` = 10 MB).

## Subject

```php
->mailSubject('Your monthly report')
```

Defaults to `mail.subject` (`"Your export is ready"`).

## The email template

The body is a responsive, dark-mode-aware HTML template with a bulletproof (MSO/VML) download button.
It uses your app name (`config('app.name')`) for branding and an accent color matching the default
header (`#4472C4`). When the file is attached, the body says so; when a link is used, it renders the
download button.

Customize it by publishing the view:

```bash
php artisan vendor:publish --tag=file-export-views
# edit resources/views/vendor/file-export/emails/export-ready.blade.php
```

The view receives:

| Variable | Description |
| --- | --- |
| `$filename` | The export's filename. |
| `$url` | The download URL, or `null` when the file is attached. |
| `$subject` | The resolved subject line. |

## Under the hood

`notifyMail()` results in an `ExportReadyMail` mailable being sent to each recipient. It:

- renders `file-export::emails.export-ready`,
- attaches the file from its storage disk via `Attachment::fromStorageDisk()` when under the
  threshold, and
- otherwise passes the signed/public URL to the template.

Because it uses Laravel's `Mail` facade, `Mail::fake()` works in tests:

```php
use Anil\FileExport\Mail\ExportReadyMail;
use Illuminate\Support\Facades\Mail;

Mail::fake();
// ... ->notifyMail('boss@example.com')->store();
Mail::assertSent(ExportReadyMail::class);
```

::: tip Cloud disks
For S3/GCS the download link is a **signed temporary URL**, valid for `expire_days` (default 7).
Override per export with `->expireAfterDays(30)`.
:::
