# Styles

`main.scss` imports these in order:

| File | What it holds |
| --- | --- |
| `_tokens.scss` | Colors, radii, the font, and the `display` mixin for headings |
| `_base.scss` | Elements: headings, links, inputs, page width |
| `_components.scss` | Pieces used on many pages: buttons, photos, ingredient chips, recipe cards, header, footer |
| `_pages.scss` | Home, results, recipe, log in, profile, recipe form |
| `_admin.scss` | Admin pages |
| `_print.scss` | Printed recipes |

Change a color in `_tokens.scss` and it changes everywhere. The palette is lemon
and navy, taken from the logo; sky blue is for panels, leaf green only for "you
have this", and red only for deleting.
