# Medicine cards in Hindi

A simple phone page for elderly, Hindi-speaking parents. Upload a photo of a prescription and see one big card per medicine, saying in plain Hindi what it is for and how the doctor wrote to take it.

- One button and very large text.
- Cards are numbered in the same order as the slip, so an unclear one can be asked about by number.
- The medicine name stays in English, so it matches the strip at home.
- The doctor's own marking, such as 1-0-1 or BD, is shown above the Hindi so the two can be compared. The app never fills in a usual dose. A missing or unclear part says to ask the doctor or chemist.
- If the medicine itself is unclear, the card says "दवाई वाले से पूछें" (ask the pharmacist).

## This is not medical advice

The cards are made by an AI (Claude) and **can be wrong**. The app does not diagnose. It only copies the dose it reads on the slip, and it can misread it. Always follow your doctor's prescription, check the cards with a doctor or pharmacist, and never start, stop or change a medicine because of a card.

## Privacy

- Photos go through Vercel to Anthropic's Claude API to be read. This app does not save them, but Anthropic may keep them for a limited time.
- The page works only with a family code, which is the part of the link after `#`.
- Never add a real prescription, card, key or family code to this repository. The picture in `sample/` is made up.

## Run your own copy

You need a [Claude API key](https://platform.claude.com) (paid per photo) and a [Vercel](https://vercel.com) account.

1. Import this repository into Vercel.
2. Add these as secret environment variables in Vercel:
   - `ANTHROPIC_API_KEY`: your Claude API key
   - `FAMILY_CODE`: a long random code that you make up
   - `FAMILY_NOTES` (optional): names you have confirmed, or exact words to use for a medicine
3. Deploy, then open `https://<your-app>.vercel.app/#<your family code>`.

If you change the code, first run `git config core.hooksPath .githooks`. It checks each commit for private details.
