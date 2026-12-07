# Salesforce setup (about 15 minutes, no Apex)

## What gets created
| Item | Why it exists |
|---|---|
| Account.Customer_Code__c (Text 20, Unique, External ID) | The billing system's customer ID. API upserts use it, and uniqueness prevents duplicates. |
| Opportunity.Discount_Percent__c (Percent) | Gives the discount business rule something to test. |
| Validation rule Discount_Cap | Discount over 40% is blocked. |
| Validation rule Closed_Won_Needs_Amount | A won deal needs an Amount. |
| Validation rule Closed_Lost_Needs_Reason | A lost deal needs a reason (in Description). |
| Permission set SubscribeHub_QA | Field-level security so the API user can read and write the new fields. |

Everything else (Lead, Account, Contact, Opportunity, stages) is standard Sales Cloud.

## Steps
1. `sf org login web --alias dev` (already working for you)
2. Deploy: `npm run sf:deploy`
3. Assign access: `npm run sf:permset`
4. Check in the org: Setup, Object Manager, Opportunity, Validation Rules shows 3 rules.

## If the deploy fails
Send the full error. The usual causes are an API version mismatch (change `sourceApiVersion` in `sfdx-project.json`) or a typo in a path.

## Manual fallback (20 minutes)
Create the same 2 fields and 3 rules by hand in Object Manager, using the formulas:
- Discount_Cap: `Discount_Percent__c > 0.4`, message `Discount cannot exceed 40%.`, field Discount Percent
- Closed_Won_Needs_Amount: `AND(ISPICKVAL(StageName,"Closed Won"), OR(ISBLANK(Amount), Amount <= 0))`, message `Amount is required to close a deal as Won.`, field Amount
- Closed_Lost_Needs_Reason: `AND(ISPICKVAL(StageName,"Closed Lost"), ISBLANK(Description))`, message `Enter the loss reason in Description.`, field Description
Then give your user read and edit access to both new fields (Field-Level Security).

## QA environment
Create a second Developer Edition org, `sf org login web --alias qa`, then deploy the same metadata:
`sf project deploy start --source-dir force-app --target-org qa` and
`sf org assign permset --name SubscribeHub_QA --target-org qa`.
Run with `npm run test:qa`.

## Percent fields (a classic gotcha)
Over the API a Percent field is written as a whole number (45 means 45%), but formulas compare it as a fraction (0.4 means 40%).
