# email-typo

**Did you mean jane@gmail.com?** Catches mistyped email domains in signup and checkout forms before they turn
into lost customers and bounced mail.

```js
import suggest from "email-typo";

suggest("jane@gmial.com");     // "jane@gmail.com"
suggest("jane@hotmail.con");   // "jane@hotmail.com"
suggest("jane@gmail,com");     // "jane@gmail.com"
suggest("jane@company.com");   // null: looks right, leave it alone
```

- **Offline, no dependencies**, a few kilobytes. JavaScript (browser and Node 20+) and Python 3.9+.
- **Careful:** real providers that look like typos (`mail.com`, `gmx.de`, `me.com`, `ymail.com`, `hey.com` ...)
  are never "corrected", short domains get only one-letter fixes, and business domains are left alone.
- **Worldwide:** 67 popular providers (US, UK, Europe, Brazil, Turkey, Japan, India, Australia ...) plus common
  TLD slips (`.con`, `.cmo`, `.co`, `.nte`, `.com.t`, `.co.u`).
- Same data and rules in JavaScript and Python, checked by the same 42 test cases.

## JavaScript

```bash
npm install email-typo
```

```js
import suggest, { suggestDomain } from "email-typo";

const hint = suggest(form.email.value);
if (hint) showHint(`Did you mean ${hint}?`);

suggestDomain("hotmial.com");   // "hotmail.com"
```

In the browser without a build step:

```html
<script type="module">
  import suggest from "https://esm.sh/email-typo@1";
</script>
```

## Python

```bash
pip install email-typo
```

```python
from email_typo import suggest

suggest("jane@gmial.com")   # "jane@gmail.com"
```

Django form example:

```python
def clean_email(self):
    email = self.cleaned_data["email"]
    if (hint := suggest(email)) and not self.data.get("confirm_email"):
        raise forms.ValidationError(f"Did you mean {hint}?")
    return email
```

## Options

Add your own providers to suggest, or domains that must never be touched:

```js
suggest(email, { domains: ["mycompany-mail.com"], legit: ["gmai.com"] });
```

```python
suggest(email, domains=["mycompany-mail.com"], legit=["gmai.com"])
```

## Show it as a hint, not an error

A suggestion is a guess. Show it next to the field with a one-click fix and let the user keep what they typed.

## A typo is only one way an address goes wrong

This library catches typos of well-known providers, offline. Whether `jane@company.com` really exists, or is a
disposable inbox, needs a live check of the mail server: that's what [Mailvetted](https://mailvetted.com/?utm_source=github&utm_medium=email-typo)
does (100 free checks at signup, and an [API](https://mailvetted.com/docs/api?utm_source=github&utm_medium=email-typo)
with clients for [JavaScript](https://github.com/mailvetted/mailvetted-node), [Python](https://github.com/mailvetted/mailvetted-python),
[PHP](https://github.com/mailvetted/mailvetted-php) and [Go](https://github.com/mailvetted/mailvetted-go)).

## Contributing

Missing a provider from your country? Add it to `data/domains.json` (`targets` for suggestions, `legit` for real
domains that look like typos) with a test case in `data/cases.json`, then run `npm test` in `js/` and `pytest`
in `python/`; `scripts/sync.sh` copies the data into both packages.

## License

MIT
