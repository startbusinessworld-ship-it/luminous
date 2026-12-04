const site = 'https://www.luminoscorp.com';
const plans = {
  'formation-1': 'Company formation · 1 year',
  'formation-2': 'Company formation · 2 years',
  renewal: 'Company renewal'
};

module.exports = function paymentEmail({plan, amount, url, code, preview = false}) {
  const service = plans[plan] || 'Company services';
  const next = plan === 'renewal'
    ? 'Open your dashboard to continue your renewal.'
    : 'Open your dashboard to submit your company name choices and upload your documents.';
  const subject = 'Payment received — continue your Luminos application';
  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Payment received</title></head>
<body style="margin:0;background:#eff1f5;color:#142036;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Your payment is confirmed. Continue your application in your Luminos dashboard.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eff1f5"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background:white;border:1px solid #dce1e8;border-radius:16px;overflow:hidden">
<tr><td bgcolor="#101c30" style="padding:27px 28px 31px;color:#fff;border-radius:15px 15px 0 0">
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td style="padding-right:10px"><img src="${site}/favicon-96.png" width="44" height="44" alt="" style="display:block;border-radius:10px"></td><td style="color:#fff;font-size:23px;line-height:26px">Luminos<br><span lang="zh" style="font-size:11px;line-height:15px;letter-spacing:5px">徕米诺</span></td></tr></table>
<h1 style="margin:30px 0 0;font-size:34px;line-height:39px;letter-spacing:-1px;color:white">Payment received.</h1></td></tr>
<tr><td style="padding:26px 28px 32px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-bottom:1px solid #dde2e9"><tr><td style="padding-bottom:20px;color:#48566a;font-size:14px;line-height:21px">${service}</td><td align="right" style="padding:0 0 20px 10px;white-space:nowrap;font-size:19px;font-weight:bold;color:#101c30">${amount} <span style="font-size:11px;color:#5b6575">USD</span></td></tr></table>
<p style="margin:23px 0 18px;font-size:16px;line-height:25px">${next}</p>
<table role="presentation" cellspacing="0" cellpadding="0"><tr><td bgcolor="#be1639" style="border-radius:7px"><a href="${url}" style="display:inline-block;padding:15px 23px;color:#fff;font-size:15px;font-weight:bold;text-decoration:none">Open my dashboard &rarr;</a></td></tr></table>
<div style="margin-top:28px;padding:17px 20px;background:#f1f4f8;border-radius:8px">
<p style="margin:0 0 8px;color:#41516a;font-size:14px;line-height:21px">Already on the Luminos website? Enter your sign-in code.</p>
<p style="margin:0;font:bold 24px/30px Consolas,monospace;letter-spacing:4px;color:#15223a">${code}</p></div>
<p style="margin:22px 0 0;font-size:13px;line-height:20px;color:#576579">Need help? Reply to this email.</p></td></tr></table>
${preview ? '<p style="font-size:12px;color:#536174">WinChine preview · Sample amount and code. No payment was made.</p>' : ''}
</td></tr></table></body></html>`;
  return {subject, html, text:`Payment received.\n${service}: ${amount} USD\n\n${next}\n${url}\n\nYour sign-in code: ${code}\n\nNeed help? Reply to this email.\nLuminos`};
};
