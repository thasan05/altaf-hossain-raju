# Admin panel

How the panel at `/admin` works, for whoever maintains the site.

## For the person editing

- Every part of the site has its own screen. Typing saves a private draft after a moment. **Publish** puts it on the site at once.
- On a wide screen the page is shown beside the form with your drafts in place, in computer or phone size.
- **Earlier versions**, below each form, brings an old version back as a draft. The first one listed is what was on the site before this panel.
- Untick **Show on the site** to hide one entry without deleting it. A section with nothing to show is left out of the page and the menu.
- **Ctrl K** (or Cmd K) opens search. It finds screens and single entries.
- **Messages** holds everything sent from the contact form.
- **Backup** downloads all text and settings as one file. Loading a file creates drafts only.
- **Who can sign in** adds and removes people. Removing someone, or changing a password, ends their other sessions at once.
- **Writing help** suggests a clearer, shorter or corrected version of a text. It is off until `ANTHROPIC_API_KEY` is set.

## Where things are

| Path | What it does |
|---|---|
| `src/content/schema.ts` | Every editable field and its limits. The forms and the save checks both come from it |
| `src/content/built-in.ts` | What the site shows without a database |
| `src/lib/cms/store.ts` | Drafts, publishing and earlier versions |
| `src/lib/legacy.ts` | Reads content saved with the earlier panel |
| `src/lib/site-data.ts` | Turns saved content into what the page components need, leaving hidden entries out |
| `src/app/admin`, `src/components/admin` | The panel |

## Data

New tables start with `cms_` and are created on first use: `cms_documents` (draft and published content), `cms_revisions`, `cms_media` (uploaded photos), `cms_messages` and `cms_message_limits`. `admin_users`, `activity_logs` and `login_attempts` are shared with the earlier panel, so existing accounts keep working.

The earlier content tables (`site_profile`, `career_roles`, `ventures` and so on) are read for any part that has not been published here yet. They are never changed.

## Adding a field

Add it to `types.ts` and `schema.ts`, give it a value in `convert.ts`, pass it on in `site-data.ts`, then use it in the component. `npm test` fails if the built-in content does not match.
