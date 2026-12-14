const {referer,channel} = require('./marketing-channels');
const {todayStart,sourceVisits} = require('./marketing-visits');
module.exports = async function report(db,orders,now=Date.now()) {
  const from=todayStart(now);
  const bySource={};
  function row(key) {
    if (!bySource[key]) bySource[key]={visits:0,paid:0};
    return bySource[key];
  }
  const [sources,leads]=await Promise.allSettled([
    sourceVisits(now),
    db.from('intake_leads').select('created_at',{count:'exact',head:true}).gte('created_at',from)
  ]);
  const analytics=sources.status==='fulfilled'?sources.value:null;
  const contacts=leads.status==='fulfilled' && !leads.value.error?leads.value.count:null;
  if (analytics) for(const item of analytics.refs) row(referer(item.dimensions.refererHost)).visits+=Number(item.sum.visits)||0;
  const dedup=new Set();
  for (const order of orders) {
    if (!order.stripe_session_id || dedup.has(order.stripe_session_id) ||
        !(Date.parse(order.recorded_at)>=Date.parse(from))) continue;
    dedup.add(order.stripe_session_id);
    row(channel(order.acquisition_source)).paid++;
  }
  return {from,contacts,bySource,available:!!analytics,starts:analytics?.starts??null,paid:dedup.size};
};
