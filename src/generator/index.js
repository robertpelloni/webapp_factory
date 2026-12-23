const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const logger = require('../logger');

async function callGemini(prompt) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] })
    });
    if (!response.ok) {
      logger.error(`[Gemini API] Unexpected status ${response.status}, falling back to mock.`);
      return null;
    }
    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (typeof text !== 'string' || !text.trim()) {
      logger.error('[Gemini API] Unexpected response shape (no candidates text), falling back to mock.');
      return null;
    }
    return text;
  } catch (error) {
    logger.error('[Gemini API] Error calling Gemini:', error);
    return null;
  }
}

async function generateSpec(appData) {
  const safeApp = appData || {};
  const safeName = (typeof safeApp.name === 'string' && safeApp.name.trim()) ? safeApp.name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled App';
  const safeDesc = (typeof safeApp.description === 'string' && safeApp.description.trim()) ? safeApp.description.trim().replace(/[\r\n]+/g, ' ') : 'No description provided';
  const prompt = `
    You are an expert software architect. Analyze the following trending application and create a highly rigid JSON specification for building a client-side single-file HTML embeddable widget.
    Target App: ${safeName} - ${safeDesc}
    Requirements:
    - Must be a client-side utility (no backend databases).
    - Use single-file "HTML/CSS/Vanilla JS" with scoped styles (no global body !important, no window.onload overrides).
    - Must render inside an isolated container for iframe embed compatibility.
    Output ONLY valid JSON.
    Format:
    {
      "app_name": "WebAlternativeName",
      "framework": "HTML/CSS/Vanilla JS (single-file)",
      "components": ["List", "Of", "Components"],
      "state_management": "Vanilla DOM",
      "libraries_allowed": []
    }
  `;

  const llmResponse = await callGemini(prompt);

  if (llmResponse) {
    try {
      const cleanJson = llmResponse.replace(/```json/g, '').replace(/```/g, '').trim();
      logger.info(`[Generator] Successfully generated spec via Gemini for ${safeName}`);
      return JSON.parse(cleanJson);
    } catch(e) {
        logger.error('[Generator] Failed to parse Gemini output, falling back to mock.');
    }
  }

  return {
    app_name: safeName,
    framework: "HTML/CSS/Vanilla JS (single-file)",
    components: ["Header", "MainTool", "Footer"],
    state_management: "Vanilla DOM",
    libraries_allowed: []
  };
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function generateCode(spec) {
  const safeSpec = spec || {};
  const safeCodeName = (typeof safeSpec.app_name === 'string' && safeSpec.app_name.trim()) ? safeSpec.app_name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Widget';
  const safeCodeHtml = escapeHtml(safeCodeName);
  const prompt = `
    Write a complete, single-file HTML embeddable widget for the following spec:
    ${JSON.stringify(safeSpec)}
    Requirements:
    - Return ONLY valid HTML, no markdown wrapping, no explanations.
    - Use scoped CSS inside <style> (no global body { ... !important } rules).
    - Use Vanilla JS with addEventListener (do not assign window.onload or document.body.onclick).
    - Render inside an isolated container div.
  `;

  const llmResponse = await callGemini(prompt);

  if (llmResponse) {
      logger.info(`[Generator] Successfully generated code via Gemini for ${safeCodeName}`);
      return llmResponse.replace(/```html/g, '').replace(/```/g, '').trim();
  }

  return `<div class="waf-widget" data-app="${safeCodeHtml}">
  <!-- tailwind utilities inlined below for offline single-file use (no CDN) -->
  <style>.waf-widget{font-family:system-ui,sans-serif;padding:16px;max-width:480px}.waf-widget h1{font-size:20px;margin:0 0 8px}.ad-banner{margin-top:12px;font-size:12px;color:#888;text-align:center}</style>
  <h1>${safeCodeHtml}</h1>
  <p>Tool content goes here. (Mocked)</p>
  <div class="ad-banner" data-ad-slot="widget-footer">Advertisement</div>
  <script>
  function renderLocal() {
    try {
      var el = document.getElementById('waf-result');
      if (!el) throw new Error('Widget result node missing');
      el.innerText = 'Ready - offline mock data rendered locally.';
    } catch (err) {
      var fallback = document.getElementById('waf-result');
      if (fallback) fallback.innerText = 'Data unavailable at this time. Please try again.';
      console.error('Widget Data Load Failure:', err);
    }
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderLocal);
  } else {
    renderLocal();
  }
  </script>
  <p id="waf-result" aria-live="polite"></p>
</div>
  `;
}

function copyDirSync(src, dest) {
    fs.mkdirSync(dest, { recursive: true });
    let entries = fs.readdirSync(src, { withFileTypes: true });

    for (let entry of entries) {
        let srcPath = path.join(src, entry.name);
        let destPath = path.join(dest, entry.name);

        if (entry.name === 'node_modules' || entry.name === '.next') continue;

        entry.isDirectory() ?
            copyDirSync(srcPath, destPath) :
            fs.copyFileSync(srcPath, destPath);
    }
}

async function runHealingLoop(code, maxAttempts = 3) {
  let attempt = 0;
  let currentCode = code;
  let lastError = null;
  let markerRepaired = false;

  const tempDir = path.resolve(__dirname, 'temp_build');

  if (!fs.existsSync(tempDir)) {
      logger.info('[Healing Loop] Creating HTML widget workspace...');
      fs.mkdirSync(tempDir, { recursive: true });
  }

  while (attempt < maxAttempts) {
    attempt++;
    const filePath = path.resolve(tempDir, 'widget.html');

    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    fs.writeFileSync(filePath, currentCode);

    try {
      if (currentCode.includes("SYNTAX_ERROR")) {
        throw new Error("Syntax error mock detected");
      }

      // Lightweight single-file HTML widget validation (no Next.js build).
      const hasMarkup = currentCode.includes('<') && currentCode.includes('>');
      const hasWidgetRoot = currentCode.includes('waf-widget') || currentCode.includes('<div') || currentCode.includes('<html');
      if (!hasMarkup || !hasWidgetRoot) {
        throw new Error("HTML validation failed: widget must contain markup inside an isolated container.");
      }
      logger.info(`[Healing Loop] Attempt ${attempt}: HTML validation passed.`);

      return { success: true, code: currentCode, attempts: attempt, tempDir, markerRepaired };
    } catch (error) {
      // Capture the stderr from the build command if it failed
      let errorMsg = error.message;
      if (error.stderr) {
         errorMsg = error.stderr.toString();
      }

      lastError = errorMsg;
      logger.error(`[Healing Loop] Attempt ${attempt} failed: \n${errorMsg.substring(0, 500)}...`);

      if (attempt < maxAttempts) {
        logger.info(`[Healing Loop] Requesting patch from LLM...`);

        const patchPrompt = `
          The following single-file HTML/Vanilla JS code failed validation with error:
          ${errorMsg}
          Fix the code and return the entire corrected HTML file. Return ONLY valid code.
          Code:
          ${currentCode}
        `;

        const llmPatch = await callGemini(patchPrompt);

        if (llmPatch && llmPatch.trim() !== '') {
             currentCode = llmPatch.replace(/```html/g, '').replace(/```/g, '').trim();
        } else {
             logger.warn(`[Healing Loop] Attempt ${attempt}: empty LLM patch, applying SYNTAX_ERROR fallback marker (mock-mode stand-in, not a real fix; reported via markerRepaired).`);
             if (currentCode.includes("SYNTAX_ERROR")) {
               currentCode = currentCode.replace("SYNTAX_ERROR", "/* fixed */");
               markerRepaired = true;
             }
        }
      }
    }
  }

  return { success: false, code: currentCode, attempts: attempt, tempDir, markerRepaired, error: lastError || 'Syntax validation failed' };
}

module.exports = {
  generateSpec,
  generateCode,
  runHealingLoop
};
