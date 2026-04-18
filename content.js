function injectDownloadButton() {
  // Wait to ensure NotebookLM is fully loaded.
  const checkInterval = setInterval(() => {
    // We check if we already injected the button
    if (document.getElementById("nlmpdf-download-btn")) {
      return;
    }

    const body = document.querySelector("body");
    if (body) {
      clearInterval(checkInterval);

      const btn = document.createElement("button");
      btn.id = "nlmpdf-download-btn";
      btn.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#ffffff"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
        Download PDF
      `;

      btn.addEventListener("click", handleDownloadPDF);

      document.body.appendChild(btn);
    }
  }, 1000);
}

async function handleDownloadPDF() {
  const provider = await showProviderModal();
  if (!provider) return;

  const downloadBtn = document.getElementById("nlmpdf-download-btn");
  downloadBtn.innerHTML = "Generating...";
  downloadBtn.disabled = true;

  try {
    await generatePDF(provider);
  } catch (err) {
    console.error("PDF Generation error:", err);
    alert("Failed to generate PDF. Check console for details.");
  }

  downloadBtn.innerHTML = `
    <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 0 24 24" width="24px" fill="#ffffff"><path d="M0 0h24v24H0V0z" fill="none"/><path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/></svg>
    Download PDF
  `;
  downloadBtn.disabled = false;
}

function showProviderModal() {
  return new Promise((resolve) => {

    // Ripple effect for buttons
    function attachRipple(btn, color = "rgba(60,64,67,0.12)") {
      btn.style.position = "relative";
      btn.style.overflow = "hidden";

      btn.addEventListener("pointerdown", (e) => {
        const rect = btn.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height) * 2;
        const x = e.clientX - rect.left - size / 2;
        const y = e.clientY - rect.top - size / 2;

        const ripple = document.createElement("span");
        ripple.style.cssText = `
          position: absolute;
          width: ${size}px; height: ${size}px;
          top: ${y}px; left: ${x}px;
          border-radius: 50%;
          background: ${color};
          pointer-events: none;
          transform: scale(0);
          animation: nlm-ripple 500ms cubic-bezier(0.4, 0, 0.2, 1) forwards;
        `;
        btn.appendChild(ripple);
        ripple.addEventListener("animationend", () => ripple.remove());
      });
    }

    // Styles for modal
    if (!document.getElementById("nlm-ripple-style")) {
      const style = document.createElement("style");
      style.id = "nlm-ripple-style";
      style.textContent = `
        @keyframes nlm-ripple {
          to { transform: scale(1); opacity: 0; }
        }
        .nlm-option-btn {
          display: flex; align-items: center; gap: 16px; width: 100%;
          border: 1px solid transparent; border-radius: 16px; padding: 12px 16px;
          background: transparent; cursor: pointer; text-align: left;
          transition: background 150ms ease;
          font-family: 'Roboto', 'Google Sans', Arial, sans-serif;
        }
        .nlm-option-btn:hover { background: rgba(60,64,67,0.08); }
        .nlm-option-btn:focus-visible {
          outline: 2px solid #0b57d0; outline-offset: 2px;
        }
        .nlm-cancel-btn {
          border: none; background: transparent; cursor: pointer;
          color: #0b57d0; font-size: 14px; font-weight: 500;
          padding: 10px 24px; border-radius: 100px;
          transition: background 150ms ease;
          font-family: 'Roboto', 'Google Sans', Arial, sans-serif;
        }
        .nlm-cancel-btn:hover { background: rgba(11,87,208,0.08); }
        .nlm-cancel-btn:focus-visible {
          outline: 2px solid #0b57d0; outline-offset: 2px;
        }
      `;
      document.head.appendChild(style);
    }

    // Modal backdrop
    const overlay = document.createElement("div");
    overlay.id = "nlmpdf-modal-overlay";
    overlay.style.cssText = `
      position: fixed; inset: 0; background: rgba(0,0,0,0.32);
      z-index: 999999; display: flex; align-items: center; justify-content: center;
    `;

    overlay.innerHTML = `
      <div style="
        background: #ffffff; border-radius: 28px; padding: 24px;
        max-width: 340px; width: 90%;
        box-shadow: 0 1px 3px 0 rgba(60,64,67,0.30), 0 4px 8px 3px rgba(60,64,67,0.15);
        font-family: 'Roboto', 'Google Sans', Arial, sans-serif;
      ">
        <h2 style="margin: 0 0 8px 0; color: #1f1f1f; font-size: 22px; font-weight: 400; letter-spacing: -0.1px;">
          Choose Provider
        </h2>
        <p style="margin: 0 0 24px 0; color: #444746; font-size: 14px; line-height: 20px;">
          Select a service for your export.
        </p>

        <div style="display: flex; flex-direction: column; gap: 4px;">

          <button id="nlmpdf-choose-pdfcrowd" class="nlm-option-btn">
            <div style="display:flex; align-items:center; justify-content:center; color:#1a73e8; flex-shrink:0;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.35 10.04C18.67 6.59 15.64 4 12 4 9.11 4 6.6 5.64 5.35 8.04
                         2.34 8.36 0 10.91 0 14c0 3.31 2.69 6 6 6h13c2.76 0 5-2.24
                         5-5 0-2.64-2.05-4.78-4.65-4.96z"/>
              </svg>
            </div>
            <div style="flex:1;">
              <div style="font-weight:500; color:#1f1f1f; font-size:15px;">PDFcrowd</div>
              <div style="color:#444746; font-size:12px;">Standard • Auto-fallback</div>
            </div>
          </button>

          <button id="nlmpdf-choose-apitemplate" class="nlm-option-btn">
            <div style="display:flex; align-items:center; justify-content:center; color:#188038; flex-shrink:0;">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M7 2v11h3v9l7-12h-4l4-8z"/>
              </svg>
            </div>
            <div style="flex:1;">
              <div style="font-weight:500; color:#1f1f1f; font-size:15px;">APITemplate.io</div>
              <div style="color:#444746; font-size:12px;">Fast • Custom styles</div>
            </div>
          </button>

        </div>

        <!-- Cancel centered -->
        <div style="margin-top: 24px; display: flex; justify-content: center;">
          <button id="nlmpdf-modal-cancel" class="nlm-cancel-btn">Cancel</button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    // Interaction setup
    attachRipple(document.getElementById("nlmpdf-choose-pdfcrowd"));
    attachRipple(document.getElementById("nlmpdf-choose-apitemplate"));
    attachRipple(document.getElementById("nlmpdf-modal-cancel"), "rgba(11,87,208,0.12)");


    const cleanup = (result) => {
      document.body.removeChild(overlay);
      resolve(result);
    };

    document.getElementById("nlmpdf-choose-pdfcrowd").onclick = () => setTimeout(() => cleanup("pdfcrowd"), 220);
    document.getElementById("nlmpdf-choose-apitemplate").onclick = () => setTimeout(() => cleanup("apitemplate"), 220);
    document.getElementById("nlmpdf-modal-cancel").onclick = () => setTimeout(() => cleanup(null), 150);
  });
}

async function generatePDF(provider = "pdfcrowd") {
  const chatBubbles = Array.from(document.querySelectorAll('chat-message'));

  if (!chatBubbles || chatBubbles.length === 0) {
    alert("Could not identify chat messages. Please ensure you are inside a chat view.");
    return;
  }

  let articlesHtml = "";

  chatBubbles.forEach((bubble) => {
    const clone = bubble.cloneNode(true);
    const textContent = clone.textContent.trim();
    if (!textContent) return;


    Array.from(
      clone.querySelectorAll('button, svg, [role="button"], img[alt="Avatar"]')
    ).forEach((el) => el.remove());


    const isUser = clone.querySelector(".from-user-container") !== null;


    const images = clone.querySelectorAll("img");
    for (let img of images) {
      if (img.src && !img.src.startsWith("data:")) {
        try {
          const canvas = document.createElement("canvas");
          canvas.width = img.width || img.naturalWidth || 800;
          canvas.height = img.height || img.naturalHeight || 600;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          img.src = canvas.toDataURL("image/jpeg", 0.9);
        } catch (e) {
          console.warn("Could not copy image to canvas", e);
        }
      }
    }


    Array.from(clone.querySelectorAll("pre code")).forEach(block => {
      if (typeof hljs !== 'undefined') {
        hljs.highlightElement(block);
      }
    });


    Array.from(clone.querySelectorAll("pre")).forEach(pre => {
      pre.style.cssText = "background-color: #0d1117; color: #c9d1d9; padding: 12px 16px; border-radius: 8px; overflow-x: auto; font-family: 'Consolas', 'Monaco', 'Courier New', monospace; font-size: 13.5px; margin: 10px 0; white-space: pre-wrap; page-break-inside: avoid; border: 1px solid #30363d;";
    });
    Array.from(clone.querySelectorAll("code")).forEach(code => {
      if (code.parentElement.tagName !== 'PRE') {
        code.style.cssText = "background-color: rgba(0,0,0,0.05); padding: 2px 4px; border-radius: 4px; font-family: 'Consolas', 'Monaco', 'Courier New', monospace; font-size: 13.5px;";
      } else {

        code.style.cssText = "background-color: transparent; padding: 0; color: inherit;";
      }
    });

    const role = isUser ? "user" : "assistant";
    const bgColor = isUser ? "#e8f5e9" : "#e8f0fe";
    const icon = isUser ? "👤" : "🤖";
    const label = isUser ? "Hooman" : "NotebookLM";
    const headerHtml = `<div style="font-weight: bold; margin-bottom: 10px; font-size: 13px; color: #5f6368; display: block;">${icon} ${label}</div>`;

    if (provider === "apitemplate") {
      // APITemplate path: simple block articles (no flex/clear)
      const style = `background-color: ${bgColor}; padding: 16px 20px; border-radius: 12px; margin-bottom: 16px; word-wrap: break-word;`;
      articlesHtml += `<article data-message-author-role="${role}" style="${style}">${headerHtml}${clone.innerHTML}</article>`;
    } else {
      // PDFcrowd path: preserved structure
      if (isUser) {
        const style = "background-color: #e8f5e9; padding: 16px 20px; border-radius: 12px; margin-bottom: 20px; clear: both; word-wrap: break-word; display: flex; align-items: flex-start; gap: 12px;";
        articlesHtml += `<article data-message-author-role="user" style="${style}"><div style="flex-grow: 1; text-align: left;">${headerHtml}${clone.innerHTML}</div></article>`;
      } else {
        const style = "background-color: #e8f0fe; padding: 16px 20px; border-radius: 12px; margin-bottom: 20px; clear: both; word-wrap: break-word;";
        articlesHtml += `<article data-message-author-role="assistant" style="${style}">${headerHtml}${clone.innerHTML}</article>`;
      }
    }
  });

  const filename = "NotebookLM_Chat.pdf";

  // PDFcrowd payload
  const githubDarkCss = `.hljs{color:#c9d1d9;background:#0d1117}.hljs-doctag,.hljs-keyword,.hljs-meta .hljs-keyword,.hljs-template-tag,.hljs-template-variable,.hljs-type,.hljs-variable.language_{color:#ff7b72}.hljs-title,.hljs-title.class_,.hljs-title.class_.inherited__,.hljs-title.function_{color:#d2a8ff}.hljs-attr,.hljs-attribute,.hljs-literal,.hljs-meta,.hljs-number,.hljs-operator,.hljs-selector-attr,.hljs-selector-class,.hljs-selector-id,.hljs-variable{color:#79c0ff}.hljs-meta .hljs-string,.hljs-regexp,.hljs-string{color:#a5d6ff}.hljs-built_in,.hljs-symbol{color:#ffa657}.hljs-code,.hljs-comment,.hljs-formula{color:#8b949e}.hljs-name,.hljs-quote,.hljs-selector-pseudo,.hljs-selector-tag{color:#7ee787}.hljs-subst{color:#c9d1d9}.hljs-section{color:#1f6feb;font-weight:700}.hljs-bullet{color:#f2cc60}.hljs-emphasis{color:#c9d1d9;font-style:italic}.hljs-strong{color:#c9d1d9;font-weight:700}.hljs-addition{color:#aff5b4;background-color:#033a16}.hljs-deletion{color:#ffdcd7;background-color:#67060c}`;
  const htmlPayload = `<!DOCTYPE html><html><head><meta charSet="utf-8"/><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"/><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"/><link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/mathjax@3/es5/output/chtml/fonts/woff-v2/mathjax.css"/><style>${githubDarkCss} body { font-family: 'Inter', sans-serif !important; }</style></head><body class="" dir="ltr"><div style="font-family: 'Inter', sans-serif; color: #202124; line-height: 1.6; max-width: 800px; margin: 0 auto;"><h1 class="main-title" style="text-align:center; color:#1a73e8; border-bottom: 2px solid #e8eaed; padding-bottom: 10px; margin-bottom: 30px; font-weight: 700;">${filename.replace('.pdf', '')}</h1><main class="h-full w-full chat-gpt-custom">${articlesHtml}</main></div></body></html>`;

  return new Promise((resolve, reject) => {
    chrome.runtime.sendMessage({
      action: "generatePDF",
      html: htmlPayload,
      filename: filename,
      provider: provider
    }, (response) => {
      if (chrome.runtime.lastError) {
        return reject(chrome.runtime.lastError);
      }
      if (response && response.success) {
        const a = document.createElement("a");
        a.href = "data:application/pdf;base64," + response.base64;
        a.download = filename;
        a.click();
        resolve();
      } else {
        reject(new Error(response?.error || "Unknown error generating PDF"));
      }
    });
  });
}

injectDownloadButton();

const observer = new MutationObserver(() => {
  injectDownloadButton();
});
observer.observe(document.body, { childList: true, subtree: true });
