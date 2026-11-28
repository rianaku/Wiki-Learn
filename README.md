# Wiki-Learn

An encyclopedia for ADHD super learners: short sections, plain words and sources.

## Writing rules
- Title an article with the name of the subject, such as "Gut microbiome".
- Start with a short intro that gives the main idea.
- One idea per sub-section, in three short sentences or fewer.
- Explain how and why. No opinions, filler or figures of speech.
- Explain a new term when you first use it.
- Give each block the numbers of the references that support it. A block without one shows "citation needed".
- Say when evidence is limited.

## Add an article
1. Add `topics/<id>.json`, using an existing article as the pattern.
2. Add it to `topics/index.json` with `id`, `title`, `subject` and `summary`.

- Link to another article with `[[article-id]]` or `[[article-id|label]]`.
- `seeAlso` is a list of article ids.
- `refs` count from 1, in the order of `references`.
- Section headings must be unique, and so must sub-section headings.

## Preview locally
Run `python3 -m http.server`, then open http://localhost:8000.

## Publishing
GitHub Pages publishes the `main` branch.
