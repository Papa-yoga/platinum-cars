const { Low } = require('lowdb'); const { JSONFile } = require('lowdb/node'); const path = require('path'); const { nanoid } = require('nanoid');
const adapter = new JSONFile(path.join(__dirname,'../db/data.json')); const defaultData = { users:[], cars:[], offers:[], finance:[] }; const db = new Low(adapter, defaultData);
// Banks and finance companies (Oman) — sourced from Central Bank of Oman and major providers
const banks = [
  { id:'bank_muscat', name:'Bank Muscat', annualRate:6.0 },
  { id:'nbo', name:'National Bank of Oman (NBO)', annualRate:5.5 },
  { id:'bank_dhofar', name:'Bank Dhofar', annualRate:6.2 },
  { id:'sohar', name:'Sohar International', annualRate:5.9 },
  { id:'alizz', name:'Alizz Islamic Bank', annualRate:5.0 },
  { id:'ahli', name:'Ahli Bank', annualRate:6.5 },
  { id:'oman_arab', name:'Oman Arab Bank', annualRate:6.3 },
  { id:'hsbc', name:'HSBC Oman', annualRate:6.8 },
  { id:'qnb', name:'Qatar National Bank', annualRate:5.8 },
  { id:'fab', name:'First Abu Dhabi Bank Oman', annualRate:5.7 }
];
const financeCompanies = [
  { id:'muscat_finance', name:'Muscat Finance', annualRate:7.0 },
  { id:'al_omaniya', name:'Al Omaniya Financial Services', annualRate:8.0 },
  { id:'taageer', name:'Taageer Finance', annualRate:7.5 },
  { id:'national_finance', name:'National Finance', annualRate:8.2 },
  { id:'united_finance', name:'United Finance', annualRate:8.5 }
];
// calculation helper: amortized monthly payment
function calcMonthly(principal, annualRatePct, months){
  if(!months || months<=0) return null;
  const r = (annualRatePct/100)/12;
  if(r===0) return +(principal/months).toFixed(3);
  const payment = principal * r / (1 - Math.pow(1+r, -months));
  return +payment.toFixed(3);
}
async function listProviders(req,res){ res.json({ok:true, banks, financeCompanies}); }
async function calculate(req,res){ await db.read(); const { price, downPayment=0, tenureMonths=60, providerId } = req.body; const principal = (Number(price)||0) - (Number(downPayment)||0); if(principal<=0) return res.status(400).json({ok:false,error:'Invalid principal'}); // find provider rate
  let provider = banks.find(b=>b.id===providerId) || financeCompanies.find(f=>f.id===providerId);
  const rate = provider ? provider.annualRate : 8.0; const monthly = calcMonthly(principal, rate, Number(tenureMonths)); res.json({ok:true, principal, rate, monthly, tenureMonths}); }
module.exports = { listProviders, calculate };
