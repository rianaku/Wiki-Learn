# Wiki-Learn

A handbook that explains how and why things work, one idea at a time.

## Writing rules
- Give the answer first, in one sentence.
- One idea per page, in three short sentences or fewer.
- Be literal. No opinions, filler or figures of speech.
- Explain a new term when you first use it.
- Every topic needs sources.

## Add a topic
1. Copy a file in `topics/` and name it like `how-magnets-work.json`.
2. Add it to `topics/index.json`. The `id` is the file name without `.json`.

## Preview locally
Run `python3 -m http.server`, then open http://localhost:8000.

## Publish
In the GitHub repo: Settings > Pages > Deploy from a branch > `main`, `/ (root)`.
