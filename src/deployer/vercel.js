const fs = require('fs');
const path = require('path');
const logger = require('../logger');

async function createVercelProject(slug, token) {
  if (token === 'mock_token' || !token) {
    logger.info(`[Vercel Mock] Creating project for slug: ${slug}`);
    return { projectId: `prj_${Math.random().toString(36).substr(2, 9)}`, name: slug };
  }

  logger.info(`[Vercel API] Creating project for slug: ${slug}`);
  try {
    const response = await fetch('https://api.vercel.com/v9/projects', {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ name: slug, framework: "nextjs" })
    });

    if (!response.ok) {
       throw new Error(`Failed to create Vercel project: ${response.statusText}`);
    }

    const data = await response.json();
    return { projectId: data.id, name: data.name };
  } catch (err) {
      logger.warn(`[Vercel Fallback] Project creation for ${slug} failed (${err.message}); using fallback ID that is NOT live.`);
      return { projectId: `prj_fallback_${Math.random().toString(36).substr(2, 9)}`, name: slug, fallback: true };
  }
}

// Recursively reads a directory to build the file array Vercel expects.
// Bounded to avoid blowing memory on large workspaces: at most MAX_FILES
// files and MAX_BYTES total. Excess files are skipped with a warning so the
// deploy result stays honest about what was packaged.
const MAX_VERCEL_FILES = 200;
const MAX_VERCEL_BYTES = 5 * 1024 * 1024;
function getFilesForVercel(dir, baseDir = dir, budget = { files: 0, bytes: 0 }) {
  let results = [];
  const list = fs.readdirSync(dir);

  for (let file of list) {
    if (budget.files >= MAX_VERCEL_FILES || budget.bytes >= MAX_VERCEL_BYTES) {
      logger.warn(`[Vercel] File packager budget exhausted at ${budget.files} files / ${budget.bytes} bytes; skipping remainder under ${dir}.`);
      break;
    }
    file = path.resolve(dir, file);
    const stat = fs.statSync(file);

    if (stat && stat.isDirectory()) {
      // Skip heavy/ignored folders
      if (!file.includes('node_modules') && !file.includes('.next') && !file.includes('.git')) {
         results = results.concat(getFilesForVercel(file, baseDir, budget));
      }
    } else {
      if (budget.files >= MAX_VERCEL_FILES || budget.bytes + stat.size > MAX_VERCEL_BYTES) {
        logger.warn(`[Vercel] Skipping ${file} (packager budget: ${MAX_VERCEL_FILES} files / ${MAX_VERCEL_BYTES} bytes).`);
        continue;
      }
      const relativePath = path.relative(baseDir, file);
      // Read file as base64 string
      const data = fs.readFileSync(file, 'base64');
      budget.files += 1;
      budget.bytes += stat.size;
      results.push({ file: relativePath, data, encoding: 'base64' });
    }
  }
  return results;
}

async function deployToVercel(projectId, tempWorkspaceDir, token) {
  if (token === 'mock_token' || !token || !tempWorkspaceDir) {
     logger.info(`[Vercel Mock] Deploying code to project: ${projectId}`);
     return `${projectId}.vercel.app`;
  }

  logger.info(`[Vercel API] Packaging and deploying full workspace to: ${projectId}`);

  try {
    // We now package the ENTIRE generated template workspace, not just the single file
    const filesArray = getFilesForVercel(tempWorkspaceDir);

    const response = await fetch('https://api.vercel.com/v13/deployments', {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        name: projectId,
        files: filesArray,
        projectSettings: { framework: 'nextjs' }
      })
    });

    if (!response.ok) {
       throw new Error(`Failed to deploy to Vercel: ${response.statusText}`);
    }

    const data = await response.json();
    return data.url;
  } catch(err) {
      logger.warn(`[Vercel Fallback] Deploy to ${projectId} failed (${err.message}); returning fallback URL that is NOT live.`);
      return `${projectId}.vercel.app`;
  }
}

async function verifyProjectDomain(projectId, domain, token) {
  if (token === 'mock_token' || !token) {
    logger.info(`[Vercel Mock] Verified domain ${domain} for project ${projectId}`);
    return { verified: true, configuredBy: 'CNAME', apexName: 'utilityhub.com' };
  }

  logger.info(`[Vercel API] Verifying domain ${domain} for project ${projectId}`);
  try {
    const response = await fetch(`https://api.vercel.com/v9/projects/${projectId}/domains/${domain}/verify`, {
      method: 'POST',
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json"
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to verify domain: ${response.statusText}`);
    }

    const data = await response.json();
    return { verified: data.verified, configuredBy: data.configuredBy || 'CNAME' };
  } catch (err) {
    logger.error(err);
    return { verified: false, error: err.message };
  }
}

async function getDeploymentStatus(deploymentId, token) {
  if (token === 'mock_token' || !token) {
    logger.info(`[Vercel Mock] Queried deployment status for: ${deploymentId}`);
    return { status: 'READY', readyState: 'READY', url: `${deploymentId}.vercel.app` };
  }

  logger.info(`[Vercel API] Fetching deployment status for: ${deploymentId}`);
  try {
    const response = await fetch(`https://api.vercel.com/v13/deployments/${deploymentId}`, {
      method: 'GET',
      headers: {
        "Authorization": `Bearer ${token}`
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch deployment status: ${response.statusText}`);
    }

    const data = await response.json();
    return { status: data.status, readyState: data.readyState, url: data.url };
  } catch (err) {
    logger.error(err);
    return { status: 'ERROR', error: err.message };
  }
}

module.exports = {
  createVercelProject,
  deployToVercel,
  verifyProjectDomain,
  getDeploymentStatus
};
