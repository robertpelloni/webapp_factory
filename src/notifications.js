const logger = require('./logger');

/**
 * Formats a Discord webhook payload.
 */
function sanitizeDetailName(key) {
  const name = (typeof key === 'string' ? key : String(key)).trim().replace(/[\r\n]+/g, ' ').slice(0, 256);
  return name || 'detail';
}

function coerceDetailValue(value) {
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return (trimmed || '—').slice(0, 1024);
  }
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  if (typeof value === 'boolean') return String(value);
  if (value == null) return '—';
  const text = String(value).trim();
  return (text || '—').slice(0, 1024);
}

function formatDiscordPayload({ type = 'info', title, message, details }) {
  const color = type === 'error' ? 0xff0000 : type === 'warn' ? 0xffaa00 : 0x00ff00;
  const safeTitle = (typeof title === 'string' && title.trim()) ? title.trim() : 'Untitled Alert';
  const safeMessage = (typeof message === 'string' && message.trim()) ? message.trim() : 'No message provided';
  return {
    embeds: [
      {
        title: `[Factory ${(typeof type === 'string' ? type.toUpperCase() : 'INFO')}] ${safeTitle}`,
        description: safeMessage,
        color,
        fields: (details && typeof details === 'object' && !Array.isArray(details))
          ? Object.entries(details).map(([k, v]) => ({
              name: sanitizeDetailName(k),
              value: coerceDetailValue(v),
              inline: true
            }))
          : [],
        timestamp: new Date().toISOString()
      }
    ]
  };
}

/**
 * Formats a Slack webhook payload.
 */
function formatSlackPayload({ type = 'info', title, message, details }) {
  const emoji = type === 'error' ? ':rotating_light:' : type === 'warn' ? ':warning:' : ':white_check_mark:';
  const safeTitle = (typeof title === 'string' && title.trim()) ? title.trim() : 'Untitled Alert';
  const safeMessage = (typeof message === 'string' && message.trim()) ? message.trim() : 'No message provided';
  const text = `${emoji} *[Factory ${(typeof type === 'string' ? type.toUpperCase() : 'INFO')}] ${safeTitle}*\n${safeMessage}`;

  const blocks = [
    {
      type: 'section',
      text: { type: 'mrkdwn', text }
    }
  ];

  if (details && typeof details === 'object' && !Array.isArray(details) && Object.keys(details).length > 0) {
    const fields = Object.entries(details).map(([k, v]) => ({
      type: 'mrkdwn',
      text: `*${sanitizeDetailName(k)}:*\n${coerceDetailValue(v)}`
    }));
    blocks.push({
      type: 'section',
      fields
    });
  }

  return { text, blocks };
}

/**
 * Sends a webhook alert to Discord or Slack.
 */
async function sendWebhookAlert({ type = 'info', title, message, details = null, webhookUrl = process.env.FACTORY_WEBHOOK_URL }) {
  if (!webhookUrl) {
    const safeTitle = (typeof title === 'string' && title.trim()) ? title.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Alert';
    const safeMessage = (typeof message === 'string' && message.trim()) ? message.trim().replace(/[\r\n]+/g, ' ') : 'No message provided';
    logger.info(`[Notification Mock] Webhook alert suppressed (no FACTORY_WEBHOOK_URL configured): [${(typeof type === 'string' ? type.toUpperCase() : 'INFO')}] ${safeTitle} - ${safeMessage}`);
    return { success: true, method: 'mock', status: 'skipped' };
  }

  try {
    const isDiscord = webhookUrl.includes('discord.com');
    const payload = isDiscord
      ? formatDiscordPayload({ type, title, message, details })
      : formatSlackPayload({ type, title, message, details });

    logger.info(`[Notification] Dispatching ${isDiscord ? 'Discord' : 'Slack'} alert: ${(typeof title === 'string' && title.trim()) ? title.trim().replace(/[\r\n]+/g, ' ') : 'Untitled Alert'}`);

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      throw new Error(`Webhook responded with status ${res.status}`);
    }

    return { success: true, method: isDiscord ? 'discord' : 'slack', status: res.status };
  } catch (error) {
    logger.error(`[Notification] Failed to send webhook alert: ${error.message}`);
    return { success: false, error: error.message };
  }
}

module.exports = {
  formatDiscordPayload,
  formatSlackPayload,
  sendWebhookAlert
};
