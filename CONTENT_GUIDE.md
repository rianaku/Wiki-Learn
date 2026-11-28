# Content guide

How to write for Wiki-Learn. It applies to people and to language models.

## Goal
Give the reader the least text that still lets them explain how something works and why. Do not aim for the fewest words. Keep any step or link the reader needs.

There is no proven "minimum dose" of text. The structure below is our working method, based on the research at the end. It has not been tested on this site's readers.

## The reader
- Has ADHD or limited attention for reading.
- May know nothing about the subject.
- Reads literally.
- May jump straight to one section.

## Article order
1. **Intro:** the main idea and its main cause, in one to three sentences.
2. **Key terms and parts:** only those needed to follow the explanation.
3. **How:** the steps, in the order they happen.
4. **Why:** the cause behind any step that is not obvious.
5. **Limits:** exceptions, uncertainty and common mix-ups that change the meaning.

These are jobs, not fixed headings. Give sections names that fit the subject.

## Sections
- One idea per sub-section.
- Name it so the reader knows what it answers. "Why blue scatters more" is better than "Details".
- Aim for two to four sentences. Split an idea rather than squeezing it. Go longer if cutting would remove a needed link.
- Make it understandable on its own. Name the subject instead of opening with "it", "they" or "this".

## Sentences
- **Show the link.** Use "because", "so", "which means", "but" and "if" when they state a real relationship.
- Keep sentences short, ideally under 20 words, with one main point. A cause and its effect can share a sentence.
- Use common, literal words and active voice.
- Define a new term where it first appears. Then use that same term every time.
- Replace vague words such as "affects" or "interacts with". Say what changes, if the source says.
- Give a number only when it helps. Include its unit and what it is compared with.

| Avoid | Use |
|---|---|
| Blue light has a higher frequency. It scatters more. | Blue light scatters more because it has a higher frequency. |
| Diet can affect the microbiome. | A change in food can change which microbes grow. |

## Cut
- Interesting facts that do not help explain the subject.
- Opinions, hype, jokes and figures of speech.
- Repetition, apart from the intro's main idea.
- Remarks about the article itself, such as "This article is mostly about bacteria", unless needed to prevent a wrong reading.

## Keep
- Every step in a cause-and-effect chain.
- Conditions such as "in adults" or "in a short study".
- The difference between a link and a cause.

## Examples
Use a concrete, literal example when an idea is abstract. Say which part of the idea it shows. Do not use metaphors.

## Sources
- Open and read a source before citing it. A search result snippet is not enough.
- Prefer original studies, systematic reviews and official bodies.
- Add a reference number only if that source supports the text. One list applies to the whole block, so split blocks with unrelated claims.
- Leave `refs` empty if no source has been checked. The site then shows "citation needed". Aim to resolve it before publishing.
- Do not invent facts, numbers, links or causes.
- Write in your own words.
- For health subjects, explain the evidence. Do not give personal medical advice.

## File format
Add `topics/<id>.json`:

```json
{
  "title": "Subject name",
  "lead": { "text": "Main idea and main cause.", "refs": [1] },
  "facts": [{ "label": "Main cause", "value": "Short value" }],
  "sections": [
    {
      "heading": "How it works",
      "subsections": [{ "heading": "First step", "text": "What happens, because of what.", "refs": [1] }]
    }
  ],
  "seeAlso": [],
  "references": [{ "name": "Publisher: page title", "url": "https://example.org/page" }]
}
```

Add the article to `topics/index.json`:

```json
{ "id": "subject-name", "title": "Subject name", "subject": "Group name", "summary": "One sentence." }
```

- `id` is the file name without `.json`. Do not use `all`, `random`, `search` or `subject`.
- Title the article with the subject's name.
- Section headings must be unique, and so must sub-section headings.
- `refs` count from 1, in the order of `references`.
- Fact box values have no reference numbers, so they must repeat facts cited in the article.
- Link articles with `[[article-id]]` or `[[article-id|label]]` in body text and fact values. Link a term the first time it matters.
- If you rename an article, add its old id to `oldIds` in `index.json`.

## Instructions for language models
1. Research before writing. Do not rely on memory for facts.
2. Check each claim against the source you cite.
3. If you cannot open a source, say so and do not treat the claim as checked.
4. Change only what was requested.
5. Report weak evidence and unchecked claims to the person you are working for.
6. Do not publish unless they ask.

## Before publishing
- [ ] The intro gives the main idea.
- [ ] Terms are defined before or where they are first used.
- [ ] No cause-and-effect step is missing.
- [ ] Each sub-section makes sense on its own.
- [ ] Nothing can be cut without losing understanding.
- [ ] A new reader could answer "how?" and "why?" in their own words.
- [ ] Claims match their sources, with limits kept.
- [ ] The page loads, and its contents, links and references work.

## Research basis
- **Cut extras, mark what matters, use segments and introduce key parts first.** Mayer's [summary of multimedia learning experiments](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-research-based-principles-for-designing-multimedia-instruction-mayer.pdf) reports benefits. These lessons combined media, so the results may differ for text alone.
- **Connect ideas.** A [study of science texts](https://www.sciencedirect.com/science/article/abs/pii/S0959475208000534) reports that more connected text improved comprehension of what the text said. A [study of young readers](https://files.eric.ed.gov/fulltext/EJ1070456.pdf) found no reliable benefit for science texts. Treat this rule as promising, not settled.
- **Use clear language.** [W3C cognitive accessibility guidance](https://www.w3.org/WAI/WCAG2/supplemental/objectives/o3-clear-content) advises common words, short sentences and short blocks. It is design guidance. The 20-word target is our choice.
- **Recall and explain.** A [major review of study methods](https://www.whz.de/fileadmin/lehre/hochschuldidaktik/docs/dunloskiimprovingstudentlearning.pdf) rated practice testing as high value and asking learners to explain "why" as moderate value, with weaker evidence for comprehension and for beginners. The site has no self-test feature yet.
- **ADHD.** Studies of recall practice in college students are [mixed](https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1186566/pdf). They do not establish one best writing style for ADHD.
