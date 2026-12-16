# AI visibility tracking

## Purpose

Measure whether Velvet Salon and Spa is mentioned or cited in answers from web-enabled answer engines. The prompt CSV is a seed set of hypotheses, not observed customer demand or observed engine results.

## Prompt set

Use `docs/AI_VISIBILITY_PROMPTS.csv`. Keep prompt text and market conditions stable between measurement rounds. Note the test date, engine/product mode and location context.

## Evidence process

1. Open the named engine normally, using an authorized account/session if required.
2. Submit the exact prompt.
3. Save the response text or a screenshot and every source URL shown.
4. Record whether Velvet Salon and Spa is cited with a link, mentioned without a link, absent or misrepresented.
5. Record competitors only if they appear in the observed answer.
6. Record accuracy of name, address and service facts.
7. Distinguish local from generalized answers; results can vary by location, time and personalization.
8. Enter the observation in `docs/AI_VISIBILITY_TRACKER.csv`.

## Free measurement and API safety

Manual prompt tests and the evidence ledger do not require an API key.

The upstream `ai-visibility-tracking` skill includes `scripts/test_prompts.py`. That script can call model-provider APIs if provider keys are present, and those calls may incur charges. It is **not run automatically**, is excluded from GitHub Actions, and must not be run without explicit owner approval and clear cost approval. Never save provider keys in source files or reports.

Other upstream URL/crawler helpers are optional. Routine CI does not perform unrequested external crawling or probing.

## Status definitions

- Cited: brand linked as a source.
- Mentioned: brand named without a link.
- Absent: not present in the inspected response.
- Misrepresented: a material business fact is incorrect.
- Not run: no observation exists.

Do not fill rows with guessed or generated answers. No AI citations or recommendations are verified in this repository at this time.

## Cadence

A manual monthly baseline remains appropriate for actual AI answer/citation observations. The daily GitHub workflow now checks live crawler access, server-readable content, schema, citability and llms.txt through a deterministic GEO CLI; it does not ask ChatGPT, Gemini, Claude or Perplexity questions and does not measure whether those services cite the salon.

## Limits

- No engine recommendation is guaranteed by installing an Agent Skill.
- Do not automate private account interfaces, bypass access controls or scrape against platform rules.
- Do not confuse an AI answer with verified local business data.
- Record source URLs and dates for every conclusion.
