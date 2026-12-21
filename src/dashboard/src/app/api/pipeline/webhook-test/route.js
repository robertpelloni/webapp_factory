import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST() {
  try {
    const webhookUrl = process.env.FACTORY_WEBHOOK_URL;
    if (!webhookUrl) {
      return NextResponse.json({
        success: true,
        result: { method: 'mock', status: 'skipped' },
      });
    }

    const isDiscord = webhookUrl.includes('discord.com');
    const payload = isDiscord
      ? {
          embeds: [
            {
              title: '[Factory INFO] Manual Webhook Test Triggered',
              description:
                'Dashboard user triggered a manual webhook connectivity check.',
              color: 0x00ff00,
              timestamp: new Date().toISOString(),
            },
          ],
        }
      : {
          text: '[Factory INFO] Manual Webhook Test Triggered\nDashboard user triggered a manual webhook connectivity check.',
        };

    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      throw new Error(`Webhook responded with status ${res.status}`);
    }

    return NextResponse.json({
      success: true,
      result: { method: isDiscord ? 'discord' : 'slack', status: res.status },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}
