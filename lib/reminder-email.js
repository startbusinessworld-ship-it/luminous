module.exports = function reminderEmail(checkout, url) {
  const subject = checkout ? 'Your Luminos checkout is ready to resume' : 'Ready to continue your Hong Kong company project?';
  const title = checkout ? 'Your checkout is still open.' : 'Let’s pick up where you left off.';
  const body = checkout
    ? 'Your plan is ready to review. Return to your secure checkout to check the details and complete your payment.'
    : 'You’ve already told us about your business. Continue your application to choose whether to set up or renew your Hong Kong company.';
  const button = checkout ? 'Return to my checkout' : 'Continue my application';
  const help = checkout ? 'Questions about your plan or what’s included?' : 'Have a question before you choose?';
  const html = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eff1f5;font-family:Arial,Helvetica,sans-serif"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#fff;border-top:6px solid #ac1535;border-radius:12px"><tr><td style="padding:28px;color:#15233b">
<p style="margin:0;font-size:25px;font-weight:bold">Luminos</p><p lang="zh" style="margin:0;font-size:12px;letter-spacing:5px">徕米诺</p>
<h1 style="margin:28px 0 14px;font-size:30px;line-height:36px;color:#15233b">${title}</h1>
<p style="font-size:16px;line-height:25px">${body}</p>
<a href="${url}" style="display:block;margin:24px 0;padding:17px 12px;background-color:#a51535;border:2px solid #89112c;border-radius:7px;color:#fff;font-weight:bold;font-size:18px;text-align:center;text-decoration:none">${button} &rarr;</a>
<p style="margin:0;color:#41516a;font-size:14px;line-height:21px">${help} Reply to this email and our team will help.</p>
<p style="margin:24px 0 0;color:#526175;font-size:12px">You asked for a one-time reminder from Luminos.</p></td></tr></table></td></tr></table>`;
  return {subject, html, text:`${title}\n\n${body}\n\n${button}: ${url}\n\n${help} Reply to this email and our team will help.\n\nYou asked for a one-time reminder from Luminos.`};
};
