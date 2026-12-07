// Unique, recognisable test data. The QA_AUTO prefix lets `npm run clean:data` remove leftovers safely.
const uniqueName = (prefix = 'QA_AUTO') => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

// Max 20 chars (Customer_Code__c length)
const uniqueCode = () => `CUST-${Date.now().toString().slice(-8)}${Math.floor(Math.random() * 100)}`;

function futureDate(days = 30) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD, what the API expects
}

module.exports = { uniqueName, uniqueCode, futureDate };
