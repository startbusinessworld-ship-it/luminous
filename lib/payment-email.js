const site = 'https://www.luminoscorp.com';
const plans = {
  'formation-1': 'Company formation · 1 year',
  'formation-complete': 'Company formation, accounting, audit and tax · 1 year',
  'formation-growth': 'Company formation, accounting, audit and tax (Growth) · 1 year',
  'formation-2': 'Company formation · 2 years',
  renewal: 'Company renewal'
};

module.exports = function paymentEmail({plan, amount, url, invoiceUrl, code, preview = false}) {
  const service = plans[plan] || 'Company services';
  const next = plan === 'renewal'
    ? 'Your renewal payment is confirmed. Open your account to continue with your company file.'
    : 'Thank you for choosing Luminos to set up your Hong Kong company. Your payment is confirmed.';
  const subject = 'Payment received — continue your Luminos application';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payment received</title></head>
<body style="margin:0;background:#eff1f5;color:#142036;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Your payment is confirmed. Continue your application in your Luminos dashboard.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eff1f5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:white;border:1px solid #dce1e8;border-radius:16px;overflow:hidden">
<tr><td bgcolor="#ffffff" style="background-color:#ffffff;border-top:6px solid #ac1535;padding:27px 28px 6px;color:#15233b;border-radius:15px 15px 0 0">
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td style="padding-right:10px"><img src="${site}/favicon-96.png" width="44" height="44" alt="" style="display:block;border-radius:10px"></td><td style="color:#15233b;font-weight:bold;font-size:23px;line-height:26px">Luminos<br><span lang="zh" style="font-size:11px;line-height:15px;letter-spacing:5px">徕米诺</span></td></tr></table>
<h1 style="margin:30px 0 0;font-size:34px;line-height:39px;letter-spacing:-1px;color:#15233b">Welcome to Luminos.</h1></td></tr>
<tr><td style="padding:26px 28px 32px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid #dde2e9"><tr><td style="padding-bottom:20px;color:#08623c;font-size:14px;line-height:21px"><strong style="color:#08623c;background-color:#e5f5ed;padding:3px 8px;border-radius:4px;display:inline-block">✓ Payment received</strong><br><strong>${service}</strong></td><td align="right" style="padding:0 0 20px 10px;white-space:nowrap;font-size:19px;font-weight:bold;color:#101c30">${amount} <span style="font-size:11px;color:#5b6575">USD</span></td></tr></table>
<p style="margin:23px 0 18px;font-size:16px;line-height:25px">${next}</p>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" bgcolor="#a51535" style="background-color:#a51535;border:2px solid #89112c;border-radius:7px"><a href="${url}" style="display:block;text-align:center;background-color:#a51535;border-radius:5px;padding:18px 12px;color:#ffffff;font-size:19px;line-height:24px;font-weight:bold;text-decoration:none">Access my account &rarr;</a></td></tr></table>
<p style="margin:14px 0 0;color:#33445a;font-size:14px;line-height:21px">${plan === 'renewal' ? 'First time here? Create your password to open your dashboard.' : 'Create your password, then enter your company name choices and upload your documents. Already have an account? Sign in with your usual password.'}</p>
${invoiceUrl ? '<p><a style="color:#15233b" href="'+invoiceUrl+'">Download my invoice (PDF)</a></p>' : ''}
<div style="margin-top:28px;padding:17px 20px;background:#f1f4f8;border-radius:8px">
<p style="margin:0 0 8px;color:#41516a;font-size:14px;line-height:21px">Already on the Luminos website? Enter your sign-in code.</p>
<p style="margin:0;font:bold 24px/30px Consolas,monospace;letter-spacing:4px;color:#15223a">${code}</p></div>
<p style="margin:22px 0 0;font-size:13px;line-height:20px;color:#576579">Need help? Reply to this email.</p></td></tr></table>
${preview ? '<p style="font-size:12px;color:#536174">WinChine preview · Sample amount and code. No payment was made.</p>' : ''}
</td></tr></table></body></html>`;
  return {subject, html, text:`Payment received.\n${service}: ${amount} USD\n\n${next}\n${url}${invoiceUrl ? "\nDownload my invoice (PDF): "+invoiceUrl : ""}\n\nYour sign-in code: ${code}\n\nNeed help? Reply to this email.\nLuminos`};
};
