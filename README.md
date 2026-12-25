# Model Bill

**What will this AI feature cost each month, and which model is worth it?**

[Open the live page](https://rbbtz.github.io/model-bill/)

![A scatter of AI models by monthly cost and score, with a white line joining the best values](docs/screenshot.png)

## The problem

Prices for AI models come per million tokens, with separate rates for input, output and cached text. A product manager has requests a day and a budget. Turning one into the other takes a spreadsheet that is out of date by the next launch.

With prices from December 24, 2026, one ordinary job (10,000 requests a day, 1,000 words in, 200 words out) cost between $15 and $4,640 a month, depending on the model.

## Who it is for

**Primary user:** a product manager writing the budget line for an AI feature.

**Job to be done:** before I name a model in the plan, show me what each step up in quality costs.

## What it does

| Feature | Why it is there |
|---|---|
| Dials in words and requests | Nobody plans in tokens |
| Repeated text | Caching can change the bill more than the model does |
| The white line | Models that nothing beats on both price and score |
| Lowest score, images, open weights | The limits that end most debates |
| Copy as a table | Goes straight into the plan |

## How it works

The page reads [OpenRouter](https://openrouter.ai)'s public price list each time it opens and keeps a dated copy for when it cannot. Three words count as four tokens. Repeated text uses the cache price when a model has one. A month is 30.4 days. Only models with a published score are shown, 44 of 322 when I built it.

## Design

Cost runs along the bottom and score up the side, so better value is up and to the left. Cost uses a log scale because the models differ by hundreds of times.

The colors come from one set in _A Dictionary of Color Combinations_, which Sanzo Wada began in the 1930s. Every project of mine uses the same set. The typeface is Google Sans Flex, under the SIL Open Font License.

## What it cannot tell you

- How well a model does your job. The score averages many tests. Try two or three on your own work.
- Discounts, taxes, retries and failed calls.
- The exact bill. Models count tokens differently, and long thinking adds output.

## Run it

Plain JavaScript with nothing to install. Serve the folder and open it.

```
python3 -m http.server
npm test
node scripts/snapshot.mjs   # save today's prices
```

## Sources

Prices from OpenRouter. Scores from Artificial Analysis, as OpenRouter lists them.

MIT license. Data belongs to its publishers.
