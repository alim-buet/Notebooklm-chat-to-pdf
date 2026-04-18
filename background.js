import { PRIMARY_CREDENTIALS, FALLBACK_CREDENTIALS, APITEMPLATE_API_KEY } from './config.js';

async function compressGzip(string) {
  const stream = new Blob([string]).stream().pipeThrough(new CompressionStream("gzip"));
  return new Response(stream).arrayBuffer();
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "generatePDF") {
    const provider = request.provider || "pdfcrowd";

    const task = provider === "apitemplate"
      ? handleAPITemplate(request.html, request.filename)
      : handlePDFcrowd(request.html, request.filename);

    task
      .then(base64 => sendResponse({ success: true, base64 }))
      .catch(err => {
        console.error("PDF generation failed", err);
        sendResponse({ success: false, error: err.toString() });
      });

    return true; // Keep message channel open for async response
  }
});

// PDFcrowd
async function handlePDFcrowd(htmlContent, filename) {
  const gzippedBuffer = await compressGzip(htmlContent);

  const makeRequest = async (credentials) => {
    const formData = new FormData();
    formData.append("file", new Blob([gzippedBuffer], { type: "application/gzip" }), "index.html.gz");
    formData.append("page_size", "a4");
    formData.append("viewport_width", "800");
    formData.append("jpeg_quality", "70");
    formData.append("image_dpi", "150");
    formData.append("convert_images_to_jpeg", "all");
    formData.append("title", filename.replace(".pdf", ""));
    formData.append("rendering_mode", "viewport");
    formData.append("smart_scaling_mode", "viewport-fit");
    formData.append("page_background_color", "ffffff");

    // Inject custom watermark for non-fallback keys only
    if (credentials.username !== "chat-gpt") {
      const customWatermark = `
        <div style="text-align: center; font-family: sans-serif; padding-bottom: 15px;">
          <span style="font-size: 12px; color: #666;">Made by </span>
          <a href="https://alimuddin.vercel.app/" style="text-decoration: none;">
            <span style="color: red; font-weight: 800; font-size: 16px;">Alim</span> 
            <span style="color: green; font-weight: 800; font-size: 16px;">Uddin</span>
          </a>
          <span style="font-size: 12px; color: #666;"> with ❤️</span>
        </div>
      `;
      formData.append("footer_html", customWatermark);
    }

    const response = await fetch("https://api.pdfcrowd.com/convert/24.04/", {
      method: "POST",
      body: formData,
      headers: {
        "Authorization": "Basic " + btoa(credentials.username + ":" + credentials.apiKey)
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API Error ${response.status}: ${errorText}`);
    }

    return arrayBufferToBase64(await response.arrayBuffer());
  };

  try {
    return await makeRequest(PRIMARY_CREDENTIALS);
  } catch (err) {
    console.warn("Primary PDFcrowd key failed. Falling back to backup key...", err);
    return await makeRequest(FALLBACK_CREDENTIALS);
  }
}

// APITemplate.io
async function handleAPITemplate(htmlContent, filename) {
  if (!APITEMPLATE_API_KEY || APITEMPLATE_API_KEY === "YOUR_APITEMPLATE_API_KEY_HERE") {
    throw new Error("APITemplate.io API key is not set. Please add it to config.js.");
  }

  // Extract body content for APITemplate
  const bodyMatch = htmlContent.match(/<body[^>]*>([\s\S]*)<\/body>/i);
  const bodyContent = bodyMatch ? bodyMatch[1] : htmlContent;

  const customFooter = `
    <div style="text-align: center; font-family: sans-serif; font-size: 9px; width: 100%; padding-bottom: 4px;">
      <span style="color: #888;">Made by </span>
      <a href="https://alimuddin.vercel.app/" style="text-decoration: none;">
        <span style="color: red; font-weight: 800; font-size: 11px;">Alim</span>
        <span style="color: green; font-weight: 800; font-size: 11px;">Uddin</span>
      </a>
      <span style="color: #888;"> with ❤️</span>
    </div>
  `;

  // All styling goes in the separate css field (must include <style> tags)
  const cssContent = `
    <style>
      /* Import Inter (Professional modern sans-serif) */
      @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

      /* Math support */
      @import url('https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css');
      @import url('https://cdn.jsdelivr.net/npm/mathjax@3/es5/output/chtml/fonts/woff-v2/mathjax.css');

      /* Syntax highlighting */
      .hljs{color:#c9d1d9;background:#0d1117}.hljs-doctag,.hljs-keyword,.hljs-meta .hljs-keyword,.hljs-template-tag,.hljs-template-variable,.hljs-type,.hljs-variable.language_{color:#ff7b72}.hljs-title,.hljs-title.class_,.hljs-title.class_.inherited__,.hljs-title.function_{color:#d2a8ff}.hljs-attr,.hljs-attribute,.hljs-literal,.hljs-meta,.hljs-number,.hljs-operator,.hljs-selector-attr,.hljs-selector-class,.hljs-selector-id,.hljs-variable{color:#79c0ff}.hljs-meta .hljs-string,.hljs-regexp,.hljs-string{color:#a5d6ff}.hljs-built_in,.hljs-symbol{color:#ffa657}.hljs-code,.hljs-comment,.hljs-formula{color:#8b949e}.hljs-name,.hljs-quote,.hljs-selector-pseudo,.hljs-selector-tag{color:#7ee787}.hljs-subst{color:#c9d1d9}.hljs-section{color:#1f6feb;font-weight:700}.hljs-bullet{color:#f2cc60}.hljs-emphasis{color:#c9d1d9;font-style:italic}.hljs-strong{color:#c9d1d9;font-weight:700}.hljs-addition{color:#aff5b4;background-color:#033a16}.hljs-deletion{color:#ffdcd7;background-color:#67060c}

      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; box-sizing: border-box; }
      body { 
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; 
        color: #202124; 
        line-height: 1.6; 
        margin: 0; 
        padding: 0; 
        font-size: 14px;
      }
      article { margin-bottom: 20px; padding: 16px 20px; border-radius: 12px; word-wrap: break-word; page-break-inside: auto; page-break-after: auto; }
      article[data-message-author-role="user"] { background-color: #e8f5e9 !important; }
      article[data-message-author-role="assistant"] { background-color: #e8f0fe !important; }
      article p { margin-top: 0; margin-bottom: 1em; }
      article p:last-child { margin-bottom: 0; }
      article pre { background-color: #0d1117 !important; color: #c9d1d9; padding: 12px 16px; border-radius: 8px; font-family: 'Consolas', 'Monaco', 'Courier New', monospace; font-size: 13.5px; margin: 10px 0; white-space: pre-wrap; page-break-inside: avoid; border: 1px solid #30363d; }
      article code { font-family: 'Consolas', 'Monaco', 'Courier New', monospace; background-color: rgba(0,0,0,0.05); padding: 2px 4px; border-radius: 4px; font-size: 13.5px; }
      article pre code { background-color: transparent; padding: 0; color: inherit; }
      article ul, article ol { margin-top: 0.5em; padding-left: 24px; }
      article a { color: #1a73e8; }
      div[style*="max-width"] { max-width: 100% !important; }
      h1.main-title { 
        text-align: center; 
        color: #1a73e8; 
        border-bottom: 2px solid #e8eaed; 
        padding-bottom: 10px; 
        margin-bottom: 30px; 
        font-family: 'Inter', sans-serif;
        font-weight: 700;
      }
    </style>
  `;

  // Generate PDF via APITemplate
  const response = await fetch("https://rest.apitemplate.io/v2/create-pdf-from-html", {
    method: "POST",
    headers: {
      "X-API-KEY": APITEMPLATE_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      body: bodyContent,
      css: cssContent,
      settings: {
        paper_size: "A4",
        orientation: "1",        // "1" = portrait
        margin_top: "40",
        margin_right: "15",
        margin_bottom: "40",
        margin_left: "15",
        print_background: "1",   // "1" = include background colors
        displayHeaderFooter: true,
        custom_footer: customFooter,
        header_font_size: "9px"
      }
    })
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`APITemplate Error ${response.status}: ${errorText}`);
  }

  const result = await response.json();

  if (result.status !== "success" || !result.download_url) {
    throw new Error("APITemplate did not return a success response: " + JSON.stringify(result));
  }

  // Download binary from temporary URL
  const pdfResponse = await fetch(result.download_url);
  if (!pdfResponse.ok) {
    throw new Error("Failed to download generated PDF from APITemplate.");
  }

  return arrayBufferToBase64(await pdfResponse.arrayBuffer());
}

// Utilities
function arrayBufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  const CHUNK_SIZE = 0x8000;
  const chunks = [];
  for (let i = 0; i < bytes.length; i += CHUNK_SIZE) {
    chunks.push(String.fromCharCode.apply(null, bytes.subarray(i, i + CHUNK_SIZE)));
  }
  return btoa(chunks.join(''));
}
