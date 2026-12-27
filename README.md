# Company Research for Aides

[简体中文](README.zh-Hans.md)

## Overview

Check what a company reported to the US Securities and Exchange Commission. Start with the issuer and filings, then compare financial periods or trace an individual amount to EDGAR. This read-only component supports factual research. It cannot trade, inspect a portfolio or give personalized investment advice.

SEC queries require the workspace operator to configure an approved, monitored contact email on the host. Until then, filings and financial comparisons are unavailable.

## Features

- Find an issuer by name, ticker or Central Index Key (CIK). Verify similar names by ticker and CIK. The ticker directory excludes some filers. Enter a known CIK directly to check their filings.
- Filter 10-K, 10-Q, 8-K and 20-F forms and their amendments by inclusive filing dates or fiscal year. The fiscal-year filter includes only filings with the same accession and reporting date in an assets or net income fact. Leave FY blank to see filings without matching facts. Up to two additional SEC history files may be checked for older reports.
- Compare up to five annual periods in unscaled USD using the native table and chart. Select **Original filing** to check the first annual disclosure or **Latest comparable** to include later annual disclosures of the same concept, currency, start and end. Select a value to check its filing index. Save the comparison as UTF-8 CSV with permission. Each row carries its own period, tag and source details.
- Inspect individual disclosures by filing FY. Review different currencies, amendments and interim periods separately. The latest-filing widget shows one company's most recent supported form. English and Simplified Chinese are included.

## Getting started

1. Use a compatible host with the SEC service enabled. Ask the server operator to confirm SEC contact configuration. Add the component to the intended Area. Allow only the read operations you want.
2. In **Filings and financial facts**, search for a company. Verify its name, ticker and CIK. Enter the CIK under **Confirmed CIK** and choose **Show filings**. Dates use YYYY-MM-DD. Copy the next offset for another page, clearing it when changing filters.
3. Choose a measure, optional final fiscal year and disclosure basis. Click **Compare fiscal years**. A missing amount remains blank. Use **Inspect disclosures** for the original evidence. To add **Latest SEC filing**, separately bind its read operation to one CIK of 1–10 digits and open the widget from the dashboard.
4. In Chat, select the connector and **Check financial disclosures** with an approved local model. Confirm the intended company, coverage and currency before asking for a comparison.

In **Edit widgets**, preview **Latest SEC filing** in small, medium (default) or large. The example uses a fictional issuer and makes no SEC request. Only the live widget uses the issuer you selected for this Area.

## Examples

“Compare Apple’s five fiscal years ending in FY 2026, citing each filing.” Check AAPL and CIK 0000320193, then check the annual filings. Expect a year per fiscal period, including 53-week years. Compare 2023 with the [2023 annual report](https://www.sec.gov/Archives/edgar/data/320193/000032019323000106/aapl-20230930.htm). The financial statements display millions, while the component retains USD.

| Measure | US GAAP tag | Period |
| --- | --- | --- |
| Revenue | RevenueFromContractWithCustomerExcludingAssessedTax | Customer contracts excluding assessed tax, annual duration |
| Net income | NetIncomeLoss | Profit or loss over the year |
| R&D | ResearchAndDevelopmentExpense | Research and development expense over the year |
| Assets | Assets | Instant at fiscal year end |

The first three measures form the default comparison. Fiscal year is anchored to the original report's period and matching XBRL facts. A later filing FY can differ. A repeated amount is counted once. A changed amount deserves investigation and does not by itself establish a formal restatement. No currency conversion, inference from similar tags or addition of cumulative and quarterly facts occurs. Annual durations are 350–378 days. For unmatched concepts, foreign reporting standards, ambiguous filings or missing fiscal-year evidence, inspect the source manually.

## Requirements

Use Aides 0.8.6 or later with service v1, ecosystemServices v2 and widgetPresentation v1 on client and server. The [SEC public APIs](https://www.sec.gov/search-filings/edgar-application-programming-interfaces) require network access and no personal account, subscription, API key or OAuth callback. The operator must configure a real, approved and monitored contact email in the server environment variable AIDES_SEC_CONTACT. Restart the server and check a single public issuer. Never enter the email in this component or Chat.

The server sends the Aides/CompanyResearch user agent and contact. Requests across both SEC hosts share one lane with at least 500 ms between responses and new requests. Operators must coordinate all machines using the same identity to remain below the [SEC fair access ceiling](https://www.sec.gov/about/developer-resources) of ten requests per second total. SEC restrictions, connectivity and host permissions apply.

## Permissions

Aides downloads the public ticker list from www.sec.gov and filters searches locally. For filings and facts it sends the normalized CIK, approved path and selected concept to data.sec.gov. The host keeps only the public directory in memory for up to an hour. No raw filing text or private notes are needed. Each request requires Area permission. The widget reads on display using its selected issuer. No scheduled polling is included. Model use requires separate selection and approval. Cloud models, indexing, vector storage and automation are disabled. An export requires storage consent and a fresh review on the original device. Reopen the comparison if access expires.

For contactRequired ask the operator to set up the contact. For restricted or rateLimited, stop and wait for clearance. A refusal or server limit can require ten minutes or longer. For unavailable check the network. For invalid check CIK, dates and input. For tooLarge narrow the query or use the SEC website directly. The directory limit is 4 MiB and other pages are limited to 2 MiB each. Partial indicates more pages, gaps or limited history. Empty means no verified matches in this scope.

Disable the operations or remove the Area binding to stop access. Removing the widget prevents further widget requests. No provider credential or dataset needs migration. On upgrade failure retain the previous compatible installation and review grants before retrying. Removing the component leaves saved CSV files under your control.

## Development

Use Node.js 24.12 or later. Set AIDES_COMPONENT_CLI to the absolute path of cli/index.mts. CI currently uses the [pinned tools checkout](https://github.com/Aides-Project/components/tree/62a415fbe88026cf3556d43ffaf778fe7aac7020). For this development source, use the CLI and SDK from one integration checkout supporting the Aides 0.8.6 connectors directory and widgetPresentation v1. Check ecosystem support in an isolated integration checkout before deployment. Change workflow pins only after public review.

~~~sh
for step in inspect validate locales test
do
  node "$AIDES_COMPONENT_CLI" "$step" component || exit 1
done
node "$AIDES_COMPONENT_CLI" test component test/fixtures/contracts.json
node --test test/*.test.mjs
node "$AIDES_COMPONENT_CLI" publication check
node "$AIDES_COMPONENT_CLI" publication check --version 1.0.0
node "$AIDES_COMPONENT_CLI" package component dist
node "$AIDES_COMPONENT_CLI" verify dist/company-research-1.0.0.zip dist/company-research-1.0.0.zip.sha256
~~~

Run the companion EcoN17 tests in AidesServer. Verify both languages, offline and denied states, paging, duplicate accessions, revisions, malicious labels, chart gaps and CSV safety. Use the archive only in a disposable debug workspace until independent review and publication. Suggested GitHub About description is “Compare SEC EDGAR filings and financial facts on a host with an approved SEC contact.”

## Contributing

Follow the [contribution guide](CONTRIBUTING.md) and [development checklist](AGENTS.md). Include tests with synthetic service fixtures. Document changes in scope, concepts, data handling and permissions in the [changelog](CHANGELOG.md).

## License

[MIT](LICENSE). Keep the license notice with copies. Consult the [SEC access policy](https://www.sec.gov/search-filings/edgar-search-assistance/accessing-edgar-data) before reusing disclosures.
