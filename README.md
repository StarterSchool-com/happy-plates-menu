# Happy Plates menu

The menu website for **Happy Plates**, a meal kit company. This repo is a practice repo for the Starter School **Pull Request Challenge**.

The live site is built from the **main** branch. So nobody edits main directly. Every change goes on its own branch, then through a pull request, where 3 automatic checks and a teammate look at it before it's merged.

## Add a dish

Using your own photo instead of one of the 10 below? Upload it right after step 1, before step 2 (see **Your own photo** below), so you don't lose edits in the editor.

1. Make a branch called `add-dish-` plus your first name, like `add-dish-aaron`.
2. Open `index.html` and click the pencil (Edit this file). Check that the branch button says your branch, not `main`.
3. Paste this block right above the line `<!-- END OF MAINS: add new mains above this line -->`:

```html
      <article class="dish">
        <img src="photos/PHOTO-FILE.jpg">
        <h3>DISH NAME</h3>
        <p class="desc">ONE SENTENCE ABOUT THE DISH.</p>
        <p class="price">$0.00</p>
      </article>

```

4. Replace the 3 parts in capitals: the photo file, the dish name and the sentence. Then replace `$0.00` with your price, from **$5.00 to $25.00**, written like `$12.50`. Leave one empty line under your block.
5. At the top of the file, change the **New this week** line to your dish's name, like `<p class="new">New this week: Crunchy Fish Tacos</p>`. Don't skip this step: Missions 5 and 6 need it.
6. Click **Commit changes...**, write a message that says what changed, keep **Commit directly to the add-dish-... branch**, and click **Commit changes**.
7. Before you move on, search the file for your dish's name (Control+F on Windows, Command+F on a Mac). It should show up at least twice: once in Mains and once in the **New this week** line.

### Photos you can use

Pick one of these 10 for your dish. Type the file name exactly, like `photos/fish-tacos.jpg`.

| File | What's in the photo |
|---|---|
| `fish-tacos.jpg` | three fish tacos with purple slaw and lime |
| `cheeseburger.jpg` | a cheeseburger with potato wedges |
| `garden-salad.jpg` | greens, tomatoes, cucumber, avocado and feta |
| `dumplings.jpg` | six pan-fried dumplings with soy sauce |
| `pancakes.jpg` | three pancakes with berries and syrup |
| `smoothie-bowl.jpg` | an acai bowl with banana, granola and berries |
| `veggie-curry.jpg` | vegetable coconut curry with rice |
| `margherita-pizza.jpg` | a small margherita pizza with basil |
| `sushi-rolls.jpg` | eight salmon and avocado rolls |
| `burrito-bowl.jpg` | rice, beans, chicken, salsa and guacamole |

### Your own photo

Your dish isn't in these photos? You can upload your own photo of the food instead. Do this before you open `index.html` in step 2.
- Use a photo you took yourself, of the food only. No people, and no faces. Your repo is public.
- Upload a **screenshot** of your photo, not the photo file itself. A photo from a phone can store the place where it was taken. A screenshot doesn't. Mac: press Command+Shift+4 and drag over the photo. Windows: press Windows key+Shift+S, drag over the photo, then save it from the Snipping Tool.
- Rename the screenshot in small letters with dashes, ending in `.png`, like `chicken-adobo.png`.
- On GitHub, click **Code**, check that the branch button says your `add-dish-` branch, open the `photos` folder, click **Add file**, then **Upload files**. Drop your screenshot in, keep **Commit directly to the add-dish-... branch**, and click **Commit changes**.
- In your dish block, replace the whole file name, `.jpg` included, like `photos/chicken-adobo.png`.

## The 3 automatic checks

GitHub runs these on every pull request (`.github/workflows/menu-checks.yml`). Each one shows a green check or a red X.

| Check | What it tests | Passes | Fails |
|---|---|---|---|
| Prices look like $12.50 | every price is a dollar sign, dollars, a dot and 2 cents digits, from $5.00 to $25.00 | `$12.50` | `12.50`, `$12.5`, `$0.00` |
| Every photo has alt text | every `<img>` has `alt="..."` with at least 3 words | `alt="Three fish tacos with lime"` | no alt, `alt="photo"` |
| Every photo file exists | every photo is a real JPG or PNG picture in the `photos` folder | `photos/fish-tacos.jpg` | `photos/fish-taco.jpg`, `photos/Fish-Tacos.jpg` |

When a check fails, click **Details** to see the line number and how to fix it.

## When two people change the same line

That's a merge conflict. Git won't guess which version is right, so GitHub shows both versions between marker lines:

```
<<<<<<< your-branch
(your version of the line)
=======
(the version on main)
>>>>>>> main
```

**Our rule: don't throw away a teammate's change.** Write one line that keeps both changes, then delete the 3 marker lines and the old versions. When you're done, the file has exactly one **New this week** line. Then click **Mark as resolved** and **Commit merge**.

If GitHub shows a second conflict inside the list of dishes, keep both dishes. Each dish needs its own complete block, from `<article class="dish">` to `</article>`.

## Team

- **Maya** (operations) writes `MENU-NOTES.md`: the prices and the rules.
- **Leo** makes menu changes on his own branch. To bring in his branch, go to **Actions**, click **Bring in Leo's branch**, then **Run workflow**.
- **You** add a dish and review Leo's pull request.

