# JMeter (optional, 15 minutes)

1. Install Java, then download Apache JMeter and run `jmeter.bat` (Windows) / `jmeter` (Mac/Linux).
2. Add a Thread Group: 10 users, ramp-up 10 s, loop 5.
3. Add an HTTP Header Manager: `Authorization: Bearer <token>` and `Content-Type: application/json`.
4. Add an HTTP Request: server = your `*.my.salesforce.com` host, HTTPS, GET `/services/data/v62.0/query?q=SELECT+Id+FROM+Account+LIMIT+1`.
5. Add Listeners: View Results Tree (while building) and Summary Report.
6. Run and read average response time, throughput and error %.

Keep the load tiny. Developer orgs have API request limits, so do not run big tests. Say that in the interview.
