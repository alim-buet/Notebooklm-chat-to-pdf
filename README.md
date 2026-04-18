# NotebookLM to PDF Chrome Extension

This extension allows you to effortlessly export your NotebookLM conversations as beautiful, clean PDFs. You don't need to go back to NotebookLM website anymore just to revise your notes.

## What it does

- Injects a **Download PDF** floating button directly into the NotebookLM interface.
- Preserves Markdown formatting, including lists, bold, and italic text.
- Applies dark backgrounds to code blocks with proper formatting.
- Use proper formatting for math equations.
- Color codes the conversation bubbles:
  - **Light Blue**: AI/NotebookLM Responses
  - **Light Gray**: Your (User) Messages

## How to Install (For Chromium based browsers. did not test on Firefox.)

0. Download the repository and extract it to a folder.
1. Open config.js and replace the credentials with your own. Pretty basic stuff.
2. Open your browser and navigate to `chrome://extensions/`, `edge://extensions/`, `brave://extensions/` or `vivaldi://extensions/` (whichever browser you are using).
3. Turn on **Developer mode** in the top right corner.
4. Click the **Load unpacked** button in the top left.
5. Select the extracted folder.
6. The extension is now installed! You should see it in your Extensions list.

## How to Use

1. Go to [NotebookLM](https://notebooklm.google.com/) and open one of your notebooks.
2. Open the chat view (either standard chat or interacting with a source).
3. Look for the blue floating **Download PDF** button at the bottom right corner of your screen.
4. Simply click it, wait a few seconds.
5. A modal will appear asking you to choose a provider. Select the provider you want to use.
6. The PDF will begin downloading automatically.

## Options

1. PDFcrowd: This is the default provider. Free 100 credit for first month only 😔 (one time). After that you have to pay for it.
2. ApiTemplate: This is a free service, 50 credit per month.

## How to get API keys

1. PDFcrowd: https://pdfcrowd.com/pricing/
2. ApiTemplate: https://apitemplate.io/pricing/

## Notes

If you have read through this readme and genuinely think this might help at least a niche group of people, then help me launch this in the chrome web store. Me poor, me no have card 😔
