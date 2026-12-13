const tls = require('tls');

function buildAdminOtpHtml({ otp, expiryMinutes, recipientName }) {
  const safeName = recipientName || 'Administrator DesaKita';
  return `
<!DOCTYPE html>
<html lang="id">
<head><meta charset="UTF-8" /></head>
<body style="margin:0;padding:0;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:#0F172A;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:12px;overflow:hidden;">
          <tr>
            <td style="background:#00245D;padding:20px 28px;color:#FFFFFF;">
              <p style="margin:0;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;opacity:0.8;">Portal Administrator</p>
              <h1 style="margin:4px 0 0;font-size:20px;font-weight:700;">DesaKita Admin</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 12px;font-size:14px;color:#334155;">Halo <strong>${safeName}</strong>,</p>
              <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
                Gunakan kode verifikasi 6 digit berikut untuk menyelesaikan proses masuk ke Sistem Informasi Eksekutif DesaKita:
              </p>
              <div style="background:#EFF6FF;border:1px solid #BFDBFE;border-radius:10px;padding:18px;text-align:center;margin:0 0 20px;">
                <span style="font-family:monospace;font-size:32px;font-weight:800;letter-spacing:10px;color:#00245D;">${otp}</span>
              </div>
              <p style="margin:0 0 8px;font-size:12.5px;color:#64748B;">
                Kode ini berlaku selama <strong>${expiryMinutes} menit</strong> dan hanya dapat digunakan satu kali.
              </p>
              <p style="margin:0;font-size:12.5px;color:#94A3B8;">
                Jika Anda tidak merasa mencoba masuk ke Portal Admin DesaKita, abaikan email ini dan segera periksa keamanan akun Anda.
              </p>
            </td>
          </tr>
          <tr>
            <td style="border-top:1px solid #F1F5F9;padding:16px 28px;background:#F8FAFC;font-size:11.5px;color:#94A3B8;text-align:center;">
              &copy; ${new Date().getFullYear()} DesaKita &bull; Sistem Informasi Eksekutif UMKM Desa
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}

/**
 * Send email via Resend REST API (zero dependencies).
 */
async function sendViaResend({ to, subject, html, text }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.MAIL_FROM || 'DesaKita Admin <onboarding@resend.dev>';

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html, text }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || `Resend API error (${res.status})`);
  }
  return { provider: 'resend', id: data.id || null };
}

/**
 * Send email via SMTP over TLS (port 465, e.g. smtp.gmail.com with App Password).
 * Zero external dependencies.
 */
function sendViaSmtpTls({ to, subject, html, text }) {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.SMTP_USER || '').trim();
  const pass = (process.env.SMTP_PASS || '').replace(/\s+/g, '');
  const fromEmail = (process.env.MAIL_FROM || user).trim();
  const fromHeader = fromEmail.includes('<') ? fromEmail : `DesaKita Admin <${fromEmail}>`;

  return new Promise((resolve, reject) => {
    const socket = tls.connect({ host, port, servername: host, rejectUnauthorized: true });
    socket.setTimeout(15000);

    let buffer = '';
    let settled = false;
    let resolveLine = null;

    const fail = (err) => {
      if (settled) return;
      settled = true;
      try {
        socket.destroy();
      } catch {
        // ignore
      }
      reject(err);
    };

    socket.on('timeout', () => fail(new Error('Koneksi SMTP timeout.')));
    socket.on('error', (err) => fail(err));

    socket.on('data', (chunk) => {
      buffer += chunk.toString('utf8');
      const lines = buffer.split('\r\n');
      buffer = lines.pop() || '';

      for (const line of lines) {
        if (!line) continue;
        // Final line of a multi-line SMTP response has space after 3-digit code (e.g. "250 OK")
        if (/^\d{3} /.test(line) && resolveLine) {
          const cb = resolveLine;
          resolveLine = null;
          cb(line);
        }
      }
    });

    const readResponse = () =>
      new Promise((res, rej) => {
        if (settled) return rej(new Error('SMTP socket closed'));
        resolveLine = res;
      });

    const sendCommand = async (cmd, expectedPrefix) => {
      if (cmd !== null) {
        socket.write(`${cmd}\r\n`);
      }
      const resp = await readResponse();
      if (expectedPrefix && !resp.startsWith(expectedPrefix)) {
        throw new Error(`SMTP error (${cmd ? cmd.split(' ')[0] : 'GREETING'}): ${resp}`);
      }
      return resp;
    };

    const boundary = `----DesaKitaBoundary${Date.now()}`;
    const messageBody = [
      `From: ${fromHeader}`,
      `To: ${to}`,
      `Subject: =?UTF-8?B?${Buffer.from(subject, 'utf8').toString('base64')}?=`,
      'MIME-Version: 1.0',
      `Content-Type: multipart/alternative; boundary="${boundary}"`,
      '',
      `--${boundary}`,
      'Content-Type: text/plain; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(text, 'utf8').toString('base64'),
      '',
      `--${boundary}`,
      'Content-Type: text/html; charset=UTF-8',
      'Content-Transfer-Encoding: base64',
      '',
      Buffer.from(html, 'utf8').toString('base64'),
      '',
      `--${boundary}--`,
      '.',
    ].join('\r\n');

    (async () => {
      try {
        await sendCommand(null, '220');
        await sendCommand('EHLO desakita.local', '250');
        await sendCommand('AUTH LOGIN', '334');
        await sendCommand(Buffer.from(user, 'utf8').toString('base64'), '334');
        await sendCommand(Buffer.from(pass, 'utf8').toString('base64'), '235');
        await sendCommand(`MAIL FROM:<${user}>`, '250');
        await sendCommand(`RCPT TO:<${to}>`, '250');
        await sendCommand('DATA', '354');
        await sendCommand(messageBody, '250');
        try {
          await sendCommand('QUIT', '221');
        } catch {
          // ignore quit errors
        }
        if (!settled) {
          settled = true;
          socket.end();
          resolve({ provider: 'smtp', host });
        }
      } catch (err) {
        fail(err);
      }
    })();
  });
}

async function sendAdminOtpEmail({ to, otp, expiryMinutes = 5, recipientName }) {
  const subject = `[DesaKita Admin] Kode Verifikasi Login: ${otp}`;
  const text = `Halo ${recipientName || 'Administrator DesaKita'},\n\nKode verifikasi 6 digit Anda adalah: ${otp}\nBerlaku selama ${expiryMinutes} menit.\n\nJika Anda tidak merasa mencoba masuk, abaikan email ini.`;
  const html = buildAdminOtpHtml({ otp, expiryMinutes, recipientName });

  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    return sendViaSmtpTls({ to, subject, html, text });
  }

  if (process.env.RESEND_API_KEY) {
    return sendViaResend({ to, subject, html, text });
  }

  return { provider: 'console_only', skipped: true };
}

module.exports = {
  sendAdminOtpEmail,
};
