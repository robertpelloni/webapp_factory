const fs = require('fs');
const path = require('path');
const logger = require('../logger');
// We will utilize the same Gemini LLM to parse and extract the Markdown structure,
// keeping it modular and consistent with our widget generator.

async function generateWidgetDocs(spec, generatedCode, llmCaller) {
  logger.info(`[Docs] Generating documentation for ${((spec && typeof spec.app_name === 'string' && spec.app_name.trim()) ? spec.app_name.trim().replace(/[\r\n]+/g, ' ') : 'untitled')}...`);

  const prompt = `
    You are an expert technical writer. Based on the following application specification and generated Vanilla JS HTML code, generate a clean, professional Markdown documentation file.

    The documentation MUST include:
    1. A Title and Brief Description.
    2. Embedded Iframe snippet instructions (like: <iframe src="https://{slug}.utilityhub.com">).
    3. Extracted Props/Configuration (if any are configurable via URL params or postMessage).
    4. Internal Methods & Logic (briefly summarizing the core functions found in the <script> tags).
    5. Events (e.g., any EventListeners attached in the code).

    Specification:
    ${JSON.stringify(spec)}

    Generated Code:
    ${generatedCode}

    Return ONLY the Markdown content. Do not wrap in markdown code blocks.
  `;

  // Fallback structure if LLM fails or is in mock mode
  const safeSpec = spec || {};
  const fallbackName = (typeof safeSpec.app_name === 'string' && safeSpec.app_name.trim()) ? safeSpec.app_name.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Widget';
  const safeFramework = (typeof safeSpec.framework === 'string' && safeSpec.framework.trim()) ? safeSpec.framework.trim().replace(/[\r\n]+/g, ' ') : 'HTML/JS';
  const safeState = (typeof safeSpec.state_management === 'string' && safeSpec.state_management.trim()) ? safeSpec.state_management.trim().replace(/[\r\n]+/g, ' ') : 'Vanilla DOM';
  const safeComponentsList = Array.isArray(safeSpec.components)
    ? safeSpec.components.map((c) => (typeof c === 'string' ? c.trim().replace(/[\r\n]+/g, ' ') : (typeof c === 'number' && Number.isFinite(c) ? String(c) : (typeof c === 'symbol' ? String(c).replace(/[\r\n]+/g, ' ') : '')))).filter(Boolean)
    : [];
  let markdownContent = `# ${fallbackName}

## Overview
A lightweight, single-file client-side utility generated for the ${safeFramework} framework.

## Integration
Embed this widget using the following snippet:
\`\`\`html
<iframe src="https://example.utilityhub.com" width="100%" height="500px" style="border:none;"></iframe>
\`\`\`

## Technical Details
* **Components:** ${safeComponentsList.length ? safeComponentsList.join(', ') : 'None specified'}
* **State Management:** ${safeState}

## API & Events
*This section is auto-generated based on the internal logic of the widget.*
`;

  if (llmCaller) {
    try {
       const llmResponse = await llmCaller(prompt);
       if (llmResponse) {
           markdownContent = llmResponse.replace(/^```markdown/g, '').replace(/```$/g, '').trim();
       }
    } catch (e) {
       logger.warn(`[Docs] LLM generation failed, using fallback documentation for ${((spec && typeof spec.app_name === 'string' && spec.app_name.trim()) ? spec.app_name.trim().replace(/[\r\n]+/g, ' ') : 'untitled')}`);
    }
  }

  return markdownContent;
}

function saveDocs(appName, markdownContent) {
    const safeName = (typeof appName === 'string' && appName.trim()) ? appName.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Widget';
    const slug = safeName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') || 'untitled-widget';
    // Anchor to the repo-root docs/widgets regardless of cwd (scheduler runs from
    // root, but dashboard-spawned or test cwd's must not redirect this write).
    const docsDir = path.resolve(__dirname, '..', '..', 'docs', 'widgets');

    if (!fs.existsSync(docsDir)) {
        fs.mkdirSync(docsDir, { recursive: true });
    }

    const filePath = path.resolve(docsDir, `${slug}.md`);
    fs.writeFileSync(filePath, markdownContent);
    logger.info(`[Docs] Saved documentation to ${filePath}`);
    return filePath;
}

module.exports = {
  generateWidgetDocs,
  saveDocs
};
