import { papers } from "@/lib/bank/paper";
import { SUBJECTS } from "@/lib/subjects";

export const accountingPapers = papers(SUBJECTS.accounting, "ACC", {
  SS1: `
# Book-keeping and Accounting
01 s | Recording financial transactions day by day is | book-keeping | auditing | budgeting | costing | Accounting goes further, to classify, summarise and interpret.
02 a | Which user of accounts is most interested in whether a business can repay a loan? | The bank | The customers | The cleaners | The competitors' staff | Lenders look at liquidity and security.
03 a | An accountant who will not tell outsiders about a client's affairs is observing | confidentiality | consistency | prudence | materiality | Integrity, objectivity and competence are other principles of ethics.

# Double Entry
04 s | The rule of double entry is that every debit must have | a corresponding credit | a receipt | two credits | a signature | This keeps the accounting equation in balance.
05 a | Goods bought on credit from Bello are recorded as | debit purchases, credit Bello | debit Bello, credit purchases | debit cash, credit Bello | debit purchases, credit cash | The receiving account is debited, and the giver, Bello, is credited.
06 a | The owner takes ₦5,000 from the business for personal use. The entry is | debit drawings, credit cash | debit cash, credit drawings | debit capital, credit sales | debit expenses, credit capital | Drawings reduce the owner's capital.
07 a | A van is bought by cheque. The account to credit is | bank | motor van | purchases | cash sales | Motor van, a fixed asset, is debited.
08 c | Which transaction leaves total assets unchanged? | Buying equipment for cash | Borrowing from a bank | Paying a creditor | Buying stock on credit | One asset rises and another falls by the same amount.
09 c | A business has assets of ₦850,000 and capital of ₦600,000. Its liabilities are | ₦250,000 | ₦1,450,000 | ₦600,000 | ₦850,000 | Assets = capital + liabilities, so 850,000 − 600,000.

# Accounting Concepts
10 a | The concept that a business is separate from its owner is the | business entity concept | going concern concept | money measurement concept | realisation concept | That is why the owner's drawings are recorded.
11 a | Assuming that a business will continue for the foreseeable future is the | going concern concept | accruals concept | dual aspect concept | cost concept | Assets are therefore not valued at what they would fetch in a forced sale.
12 a | Providing for losses that may happen but not counting profit until it is made is | prudence | consistency | materiality | periodicity | A provision for doubtful debts is an example.
13 c | Rent for the year is ₦120,000 but only ₦100,000 has been paid. The profit and loss account shows ₦120,000 because of the | accruals concept | entity concept | cost concept | money measurement concept | Expenses are matched with the period to which they belong.
T02 a 10 | (a) What is an accounting concept? (2 marks)¶(b) Explain the going concern, accruals, consistency and prudence concepts. (8 marks) | (a) A basic rule or assumption that guides how accounts are prepared [2].¶(b) Going concern: the business is taken to continue for the foreseeable future. Accruals: income and expenses belong to the period in which they are earned or incurred. Consistency: the same method is used from year to year. Prudence: do not record profits before they are certain, but provide for likely losses. 2 marks each [8].

# Books of Original Entry
14 s | Credit sales are recorded in the | sales day book | purchases day book | cash book | petty cash book | Its total is posted to the credit of the sales account.
15 a | Goods sent back by a customer are recorded in the | returns inwards book | returns outwards book | sales day book | general journal | Returns outwards are goods sent back to suppliers.
16 a | The purchase of a machine on credit for use in the business is entered in the | general journal | purchases day book | sales day book | cash book | The purchases day book is only for goods meant for resale.
17 a | A discount given to encourage early payment is a | cash discount | trade discount | quantity rebate | contra entry | Trade discount is taken off the list price and is not entered in the ledger.
18 c | Goods with a list price of ₦50,000 are sold with a trade discount of 20% and a cash discount of 5% for prompt payment. A buyer who pays promptly pays | ₦38,000 | ₦40,000 | ₦37,500 | ₦47,500 | 50,000 − 20% = 40,000, and 40,000 − 5% = 38,000.

# Cash Book and Bank Reconciliation
19 a | A transfer of cash from the office to the bank is recorded in the cash book as a | contra entry | credit note | journal entry only | compensating error | It appears on both sides, marked “C”.
20 a | The debit side of a petty cash book records | money received from the main cashier | expenses paid | discount received | stamps bought | Payments are analysed on the credit side.
21 a | Cheques paid to suppliers but not yet presented at the bank are | unpresented cheques | uncredited lodgements | bank charges | standing orders | The bank statement balance is higher than the cash book until they are presented.
22 c | The cash book balance is ₦30,000. Bank charges of ₦500 are not in the cash book, and unpresented cheques are ₦4,000. The balance on the bank statement is | ₦33,500 | ₦25,500 | ₦34,500 | ₦29,500 | Adjusted cash book = 30,000 − 500 = 29,500, and 29,500 + 4,000 = ₦33,500.

# Trial Balance and Errors
23 s | Which of these has a credit balance? | Capital | Purchases | Rent paid | Motor van | Assets and expenses have debit balances. Capital, liabilities and income have credit balances.
24 a | An error in which a transaction is left out completely is an error of | omission | commission | principle | original entry | The trial balance will still agree.
25 a | Buying a typewriter for office use is debited to purchases. This is an error of | principle | commission | omission | reversal | An asset has been treated as an expense or goods for resale.
26 c | Which error would make the trial balance disagree? | A debit of ₦900 posted as ₦90 | A sale not recorded at all | A payment to J. Ade posted to K. Ade | A repair treated as an asset | Only one side is wrong, so the totals differ by ₦810.
T01 a 10 | (a) State four differences between a trial balance and a balance sheet.¶(b) Name and explain three errors that do not affect the agreement of a trial balance. | (a) Any four: a trial balance is a list, a balance sheet a statement; a trial balance tests arithmetic, a balance sheet shows financial position; a trial balance has all ledger balances, a balance sheet only assets, liabilities and capital; one is not part of final accounts and the other is; headings Dr and Cr against assets and liabilities [4].¶(b) Any three explained: omission, commission, principle, original entry, complete reversal, compensating errors [6].

# Final Accounts
27 a | Gross profit is found in the | trading account | profit and loss account | balance sheet | trial balance | Net profit is found in the profit and loss account.
28 a | Carriage inwards is added to | purchases | sales | closing stock | expenses in the profit and loss account | It is part of the cost of getting the goods. Carriage outwards is a selling expense.
29 a | A machine costing ₦200,000 is depreciated at 10% a year on the straight-line method. Its book value after 3 years is | ₦140,000 | ₦145,800 | ₦180,000 | ₦60,000 | Depreciation = ₦20,000 a year, so 200,000 − 60,000.
30 c | Opening stock is ₦20,000, purchases ₦85,000, returns outwards ₦5,000 and closing stock ₦30,000. The cost of goods sold is | ₦70,000 | ₦80,000 | ₦75,000 | ₦130,000 | 20,000 + 85,000 − 5,000 − 30,000 = ₦70,000.
T03 c 12 | From these balances at 31 December, prepare the trading and profit and loss account: Sales ₦500,000; Purchases ₦320,000; Opening inventory ₦40,000; Closing inventory ₦60,000; Rent ₦24,000; Salaries ₦66,000; Discount received ₦6,000. | Cost of sales = 40,000 + 320,000 − 60,000 = ₦300,000 [4].¶Gross profit = 500,000 − 300,000 = ₦200,000 [3].¶Add discount received: ₦206,000 [1].¶Less rent and salaries: 24,000 + 66,000 = ₦90,000 [2].¶Net profit = ₦116,000 [2].
`,
  SS2: `
# Partnership Accounts
01 s | Without an agreement, partners share profits | equally | according to capital | according to age | in the ratio 2:1 | This is what the Partnership Act provides.
02 a | Interest on partners' capital is | debited to the appropriation account and credited to the partners | credited to the appropriation account | added to sales | shown as a fixed asset | It rewards those who contributed more.
03 a | Interest on drawings is recorded in the appropriation account on the | credit side | debit side | side of assets | side of liabilities | It is income to the firm and a charge on the partner.
04 a | A payment by a new partner for a share of the reputation of the firm is for | goodwill | drawings | depreciation | dividend | Goodwill is an intangible asset.
05 c | Ali and Bisi share profits in the ratio 3:2. The net profit is ₦100,000, and Bisi receives a salary of ₦20,000. Ali's share of profit is | ₦48,000 | ₦60,000 | ₦40,000 | ₦32,000 | The sum to share is 100,000 − 20,000 = 80,000, and 3/5 of it is ₦48,000.
06 c | C joins A and B, who share profits equally, and is given one-fifth, while A and B keep their old ratio. A's new share is | 2/5 | 1/2 | 1/5 | 3/10 | The remaining 4/5 is shared equally, giving 2/5 each.
T01 c 15 | Bola and Chidi are partners who share profits and losses in the ratio 2:1. Capitals: Bola ₦300,000, Chidi ₦150,000. Interest on capital is 10% a year. Chidi has a salary of ₦40,000. Drawings: Bola ₦50,000, Chidi ₦30,000. Net profit for the year is ₦175,000.¶Prepare (a) the profit and loss appropriation account and (b) the partners' current accounts. | (a) Net profit 175,000; interest on capital: Bola 30,000, Chidi 15,000; salary: Chidi 40,000; balance 90,000 shared: Bola 60,000, Chidi 30,000 [8].¶(b) Bola: credits 30,000 + 60,000 = 90,000 less drawings 50,000, balance 40,000. Chidi: credits 15,000 + 40,000 + 30,000 = 85,000 less drawings 30,000, balance 55,000 [7].

# Not-for-profit Organisations
07 s | The account that shows the surplus or deficit of a club is the | income and expenditure account | receipts and payments account | trading account | manufacturing account | A surplus is an excess of income over expenditure.
08 a | A receipts and payments account is similar to a | cash book | balance sheet | journal | profit and loss account | It records cash received and paid only.
09 a | The capital of a club is called its | accumulated fund | share capital | goodwill | working capital | It grows with each surplus.
10 c | A club received subscriptions of ₦80,000. ₦5,000 is still owing for this year, and ₦8,000 was paid for next year. The subscription income for this year is | ₦77,000 | ₦80,000 | ₦93,000 | ₦83,000 | 80,000 + 5,000 − 8,000 = ₦77,000.
T02 a 10 | (a) State four differences between a receipts and payments account and an income and expenditure account. (8 marks)¶(b) What is the accumulated fund? (2 marks) | (a) Receipts and payments: a summary of the cash book; begins with a cash balance; includes capital and revenue items; includes amounts for any period. Income and expenditure: like a profit and loss account; begins with no balance; revenue items only; only amounts for the period, with accruals and depreciation. 2 marks for each matched pair [8].¶(b) The capital of a not-for-profit organisation: its assets less its liabilities [2].

# Incomplete Records
11 a | A system in which only some transactions are recorded in two accounts is | single entry | double entry | imprest | consignment | It is common among small traders.
12 a | A statement of assets and liabilities prepared to find capital is a | statement of affairs | trial balance | cash flow statement | bank statement | Capital is the difference between them.
13 c | Opening capital was ₦200,000 and closing capital is ₦260,000. Drawings were ₦30,000 and new capital of ₦20,000 was brought in. The profit is | ₦70,000 | ₦60,000 | ₦110,000 | ₦50,000 | 260,000 + 30,000 − 20,000 − 200,000 = ₦70,000.
14 c | Debtors were ₦40,000 at the start and ₦55,000 at the end. Cash received from debtors was ₦185,000. Credit sales were | ₦200,000 | ₦170,000 | ₦185,000 | ₦280,000 | 185,000 + 55,000 − 40,000 = ₦200,000.

# Companies and Shares
15 s | The profit that a company pays to its shareholders is | dividend | interest | commission | drawings | It is usually stated as a percentage of the nominal value.
16 a | The maximum amount of capital that a company is allowed to raise by shares is its | authorised capital | issued capital | paid-up capital | loan capital | The issued capital is the part offered to and taken up by shareholders.
17 a | A share of ₦1 is sold for ₦1.40. The extra 40 kobo is the | share premium | discount | call | dividend | It is put in the share premium account.
18 a | A long-term loan to a company on which fixed interest is paid is a | debenture | ordinary share | preference share | dividend | Debenture interest is paid even when there is no profit.
19 c | A company issues 50,000 shares of ₦1 at a premium of 20 kobo, all paid in full. The cash received is | ₦60,000 | ₦50,000 | ₦10,000 | ₦40,000 | 50,000 × ₦1.20.
T03 c 10 | A company offers 200,000 ordinary shares of ₦1 each at ₦1.50, payable in full on application. All the shares are applied for and issued.¶(a) How much cash is received? (3 marks)¶(b) How much goes to the share capital account and how much to the share premium account? (4 marks)¶(c) State three differences between shares and debentures. (3 marks) | (a) 200,000 × 1.50 = ₦300,000 [3].¶(b) Share capital ₦200,000 [2]; share premium ₦100,000 [2].¶(c) Shareholders are owners and debenture holders are creditors; shares earn dividends and debentures earn fixed interest; dividends depend on profit and interest must be paid; debentures are repaid first on winding up. Any three [3].

# Final Accounts and Ratios
20 a | The current ratio is | current assets : current liabilities | fixed assets : capital | sales : stock | gross profit : sales | A ratio of about 2:1 is often seen as healthy.
21 a | Stock is left out of which ratio because it is slow to turn into cash? | Acid test ratio | Current ratio | Stock turnover | Gross profit ratio | Quick assets are current assets less stock.
22 c | Current assets are ₦90,000, including stock of ₦30,000, and current liabilities are ₦40,000. The acid test ratio is | 1.5 : 1 | 2.25 : 1 | 3 : 1 | 0.75 : 1 | (90,000 − 30,000) ÷ 40,000 = 1.5.

# Hire Purchase
23 a | In hire purchase, ownership passes to the buyer | after the last instalment | on the first payment | when the goods are delivered | when interest is calculated | Until then the seller can take the goods back.
24 c | A fridge has a cash price of ₦150,000. On hire purchase a buyer pays a ₦30,000 deposit and 12 instalments of ₦12,000. The hire purchase interest is | ₦24,000 | ₦144,000 | ₦174,000 | ₦6,000 | 30,000 + 144,000 = 174,000, and 174,000 − 150,000 = ₦24,000.
`,
  SS3: `
# Consignment and Joint Venture
01 s | The person who sends goods to an agent to sell for him is the | consignor | consignee | creditor | carrier | The agent who receives them is the consignee.
02 a | Goods on consignment belong to the | consignor until they are sold | consignee on delivery | carrier | customer on order | The consignee is only an agent.
03 a | The document that a consignee sends to the consignor to show sales, expenses and commission is the | account sales | invoice | debit note | delivery note | A pro forma invoice goes with the goods from the consignor.
04 a | A temporary partnership of two or more persons for one business deal is a | joint venture | consignment | branch | holding company | It ends when the deal is completed.
05 c | A consignee sells goods for ₦400,000, pays expenses of ₦15,000 and is entitled to 5% commission. He remits | ₦365,000 | ₦380,000 | ₦385,000 | ₦400,000 | Commission = ₦20,000, so 400,000 − 15,000 − 20,000.
06 c | An extra commission given to a consignee who agrees to bear bad debts is | del credere commission | brokerage | discount | royalty | He guarantees that credit customers will pay.
T01 c 15 | (a) Explain five differences between a consignment and a sale.¶(b) State five sources of revenue of the federal government of Nigeria. | (a) Any five explained: ownership, relationship of principal and agent, risk, return of unsold goods, expenses, account sales against invoice, commission against profit [10].¶(b) Any five: petroleum profits tax and royalties, company income tax, VAT, customs and excise duties, fees and licences, rent on government property, dividends from investments, grants and loans [5].

# Departmental and Branch Accounts
07 a | Departmental accounts are prepared mainly to | show the profit or loss of each department | avoid paying tax | replace the balance sheet | record fixed assets | Managers can see which departments do well.
08 a | Rent is best shared among departments according to | floor space | sales | number of customers | purchases | Selling expenses are usually shared by sales.
09 c | Rent of ₦90,000 is shared by floor space. Department A has 200 m² and B has 100 m². Department A bears | ₦60,000 | ₦45,000 | ₦30,000 | ₦75,000 | 200/300 × 90,000.
10 a | Goods sent to a branch at cost plus 25% are invoiced at ₦50,000. Their cost is | ₦40,000 | ₦37,500 | ₦62,500 | ₦12,500 | 50,000 × 100/125 = ₦40,000.

# Manufacturing and Contract Accounts
11 s | Prime cost is made up of direct materials, direct labour and | direct expenses | factory rent | office salaries | depreciation of machinery | Factory overheads are added to get the cost of production.
12 a | Which of these is a factory overhead? | Foreman's salary | Raw materials | Wages of machine operators | Royalties paid per unit | It cannot be traced to one unit of the product.
13 a | Money that a customer holds back until a contract is completed well is the | retention money | deposit | progress payment | premium | It is released after the maintenance period.
14 c | Prime cost is ₦300,000, factory overheads are ₦80,000, opening work-in-progress is ₦20,000 and closing work-in-progress is ₦30,000. The cost of production is | ₦370,000 | ₦390,000 | ₦380,000 | ₦430,000 | 300,000 + 80,000 + 20,000 − 30,000.
T02 c 12 | From these figures prepare a manufacturing account: Opening raw materials ₦30,000; Purchases of raw materials ₦210,000; Closing raw materials ₦40,000; Direct wages ₦95,000; Direct expenses ₦5,000; Factory overheads ₦60,000; Opening work in progress ₦20,000; Closing work in progress ₦30,000. | Raw materials used = 30,000 + 210,000 − 40,000 = ₦200,000 [4].¶Prime cost = 200,000 + 95,000 + 5,000 = ₦300,000 [3].¶Add factory overheads: ₦360,000 [2].¶Add opening and less closing work in progress: 360,000 + 20,000 − 30,000 = ₦350,000, the production cost of goods completed [3].

# Public Sector Accounting
15 s | All revenue of the federal government, except where the law says otherwise, is paid into the | Consolidated Revenue Fund | Development Fund | Contingency Fund | Pension Fund | Section 80 of the Constitution requires it.
16 a | Which of these is recurrent expenditure of a government? | Salaries of teachers | Building a bridge | Buying land for a school | Constructing a dam | Recurrent spending is repeated yearly. The others are capital expenditure.
17 a | The officer who audits the accounts of the federal government is the | Auditor-General for the Federation | Accountant-General | Minister of Finance | Governor of the CBN | The Accountant-General is the head of the treasury and keeps the accounts.
18 a | A vote is a sum of money that | the legislature has approved for a certain purpose | a voter pays | a bank lends | is collected as tax | Spending is recorded in a vote book.
19 c | Government accounts are different from those of a business because they aim to | show accountability for public money rather than profit | find the owner's capital | calculate dividend | hide losses | Government exists to provide services.

# Interpretation and Control Accounts
20 a | A sales ledger control account is also called a | total debtors account | total creditors account | suspense account | cash account | It checks the total of the balances in the sales ledger.
21 a | Return on capital employed measures | profitability | liquidity | stock levels | the age of assets | Net profit ÷ capital employed × 100.
22 c | Opening debtors ₦60,000, credit sales ₦240,000, cash received ₦210,000, bad debts ₦4,000 and returns inwards ₦6,000. The closing debtors are | ₦80,000 | ₦90,000 | ₦100,000 | ₦70,000 | 60,000 + 240,000 − 210,000 − 4,000 − 6,000.
23 c | Net profit is ₦60,000 and capital employed is ₦400,000. Return on capital employed is | 15% | 6.7% | 24% | 40% | 60,000 ÷ 400,000 × 100.
T03 c 12 | A business has sales of ₦800,000, cost of sales of ₦600,000, average inventory of ₦100,000, net profit of ₦80,000, current assets of ₦300,000 and current liabilities of ₦150,000.¶(a) Calculate the gross profit percentage, the net profit percentage, the rate of inventory turnover and the current ratio. (8 marks)¶(b) What does each of the last two ratios tell the owner? (4 marks) | (a) Gross profit 200,000/800,000 = 25% [2]. Net profit 80,000/800,000 = 10% [2]. Turnover 600,000/100,000 = 6 times [2]. Current ratio 300,000 : 150,000 = 2 : 1 [2].¶(b) Turnover shows how quickly goods are sold and replaced [2]; the current ratio shows whether short-term debts can be paid from current assets [2].

# Computers in Accounting
24 a | One advantage of computerised accounting is | speed and accuracy | no need for electricity | no need for source documents | errors can never happen | Wrong input still gives wrong output.
25 a | Which of these is an accounting package? | Sage | Photoshop | Chrome | Scratch | QuickBooks and Peachtree are others.
`,
});
