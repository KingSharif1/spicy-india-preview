# How to update the Spicy India preview

There are two files to edit. Each change is one line in one file.

| To change | Edit this file |
|---|---|
| A price | `data/menu.json` |
| A dish (name, description, add, or remove) | `data/menu.json` |
| Hours | `data/site.json` |
| Phone, address, or the Order Online link | `data/site.json` |

## Price
Open `data/menu.json`, find the dish, and change its `"price"` value. Keep the quotes and the `$`.
Example: `"price": "$4.99"` becomes `"price": "$5.49"`.

## Dish
- Rename: change the dish's `"name"`.
- Description: change its `"desc"`. Leave it as `""` for no description.
- Add: copy a whole dish block `{ "name": ..., "desc": ..., "price": ... }`, paste it in the right category, and fix the commas between blocks.
- Remove: delete that dish's block.
- Category: change its `"cat"`, or add a new category block with its own `"items"` list.

## Hours
Open `data/site.json` and change the time text in `"businessHours"` or `"carryoutHours"`.
To close a day, use `{ "days": "Tuesday", "closed": true }`.
`"closedNote"` and `"heroHours"` are the short lines on the home page; update them to match.

## After editing
Save the file. The pages read these two files in the browser, so the site updates without editing any HTML.
Use plain quotes `"` and keep the commas between items. If a file has a typo, the pages fall back to the menu and details that were built into the HTML.

The pages need JavaScript to show edits. Without JavaScript they still show the menu and details built into the HTML.

## Category photos on the menu
Each menu category heading can show a round photo, cropped from the restaurant's printed menu.
The photos are set in `assets/site.js`, in the list named `PHOTOS`. Each line pairs a category with a photo file in `assets/printed/`.
- Change a photo: put the new image in `assets/printed/` and change the file name on that category's line.
- Remove a photo: delete that category's line.
- A category with no line shows no photo.

To give one category a photo from `data/menu.json` instead, add `"image": "file-name.webp"` to that category, next to its `"cat"`.

The "Printed Menu" section at the bottom of the menu page shows the printed menu pages and a Download Menu link to the printed PDF.
