import { all, allNaira, calculations, naira, num, sum } from "@/lib/bank/worked/tools";
import { SUBJECTS } from "@/lib/subjects";

const acc = calculations(SUBJECTS.accounting, "ACC");
export const workedAccounting = [
  ...acc("SS1", "CAP", "Book-keeping and Accounting", "simple", [[850000, 320000], [1200000, 450000], [640000, 185000], [2300000, 900000], [475000, 130000], [980000, 610000]], (a, l) => ({
    prompt: `A business has assets of ${naira(a)} and liabilities of ${naira(l)}. What is its capital?`, answer: naira(a - l), wrong: allNaira([a + l, l, a, a - l + 50000]), working: `Capital = assets − liabilities = ${num(a)} − ${num(l)} = ${naira(a - l)}.`,
  })),
  ...acc("SS1", "COS", "Final Accounts", "average", [[40000, 260000, 55000], [75000, 410000, 60000], [30000, 185000, 45000], [120000, 640000, 95000], [52000, 330000, 48000], [90000, 275000, 70000]], (open, buy, close) => ({
    prompt: `Opening inventory is ${naira(open)}, purchases are ${naira(buy)} and closing inventory is ${naira(close)}. Find the cost of sales.`, answer: naira(open + buy - close), wrong: allNaira([open + buy + close, buy + close - open, open + buy, buy - close]), working: `${num(open)} + ${num(buy)} − ${num(close)} = ${naira(open + buy - close)}.`,
  })),
  ...acc("SS1", "NET", "Final Accounts", "average", [[600000, 380000, 90000], [450000, 270000, 65000], [820000, 510000, 140000], [1250000, 800000, 210000], [360000, 215000, 58000], [975000, 640000, 125000]], (sales, cost, spent) => ({
    prompt: `Sales are ${naira(sales)}, the cost of sales is ${naira(cost)} and expenses are ${naira(spent)}. What is the net profit?`, answer: naira(sales - cost - spent), wrong: allNaira([sales - cost, sales - cost + spent, sales - spent, cost - spent]), working: `Gross profit = ${naira(sales - cost)}. Less expenses of ${naira(spent)} = ${naira(sales - cost - spent)}.`,
  })),
  ...acc("SS1", "BAL", "Cash Book and Bank Reconciliation", "challenging", [[84000, 15000, 22000], [126000, 30000, 18500], [57000, 8000, 12500], [210000, 45000, 36000], [98000, 21000, 14000], [165000, 27500, 40000]], (book, unpaid, late) => ({
    prompt: `The adjusted cash book shows a bank balance of ${naira(book)}. Unpresented cheques are ${naira(unpaid)} and uncredited cheques are ${naira(late)}. What balance does the bank statement show?`, answer: naira(book + unpaid - late), wrong: allNaira([book - unpaid + late, book + unpaid + late, book - unpaid - late, book]), working: `Add unpresented cheques and take away uncredited cheques: ${num(book)} + ${num(unpaid)} − ${num(late)} = ${naira(book + unpaid - late)}.`,
  })),
  ...acc("SS1", "SLD", "Final Accounts", "average", [[500000, 50000, 5], [900000, 100000, 8], [360000, 40000, 4], [1500000, 300000, 6], [240000, 30000, 7], [780000, 60000, 9]], (cost, scrap, years) => ({
    prompt: `A machine costs ${naira(cost)}, will last ${years} years and will have a scrap value of ${naira(scrap)}. Find the yearly depreciation by the straight-line method.`, answer: naira((cost - scrap) / years), wrong: allNaira([cost / years, (cost + scrap) / years, cost - scrap, (cost - scrap) / (years - 1)]), working: `(${num(cost)} − ${num(scrap)}) ÷ ${years} = ${naira((cost - scrap) / years)}.`,
  })),
  ...acc("SS2", "SHR", "Partnership Accounts", "average", [[3, 2, 450000], [4, 1, 600000], [5, 3, 640000], [2, 1, 390000], [5, 4, 810000], [7, 3, 750000]], (a, b, profit) => ({
    prompt: `Ade and Bisi share profits in the ratio ${a} : ${b}. The profit for the year is ${naira(profit)}. What is Bisi’s share?`, answer: naira((profit * b) / (a + b)), wrong: allNaira([(profit * a) / (a + b), profit / 2, profit / (a + b) + 10000, profit / b]), working: `${b}/${a + b} × ${num(profit)} = ${naira((profit * b) / (a + b))}.`,
  })),
  ...acc("SS2", "INC", "Incomplete Records", "challenging", [[300000, 420000, 60000, 25000], [550000, 690000, 80000, 50000], [210000, 275000, 45000, 20000], [800000, 1040000, 130000, 100000], [460000, 505000, 75000, 30000], [120000, 198000, 36000, 15000]], (open, close, drawn, added) => ({
    prompt: `Capital was ${naira(open)} at the start of the year and ${naira(close)} at the end. Drawings were ${naira(drawn)} and new capital brought in was ${naira(added)}. Find the profit for the year.`, answer: naira(close - open + drawn - added), wrong: allNaira([close - open, close - open + drawn + added, close - open - drawn + added, close - open - drawn - added]), working: `Closing capital + drawings − new capital − opening capital = ${num(close)} + ${num(drawn)} − ${num(added)} − ${num(open)} = ${naira(close - open + drawn - added)}.`,
  })),
  ...acc("SS2", "CUR", "Final Accounts and Ratios", "average", [[600000, 300000], [450000, 180000], [840000, 350000], [275000, 250000], [960000, 320000], [510000, 340000]], (assets, debts) => ({
    prompt: `Current assets are ${naira(assets)} and current liabilities are ${naira(debts)}. What is the current ratio?`, answer: `${num(assets / debts)} : 1`, wrong: [debts / assets, assets / debts + 1, (assets - debts) / debts, (assets / debts) * 2, assets / debts + 0.5].map((value) => `${num(value)} : 1`), working: `${num(assets)} ÷ ${num(debts)} = ${num(assets / debts)}, so the ratio is ${num(assets / debts)} : 1.`,
  })),
  ...acc("SS2", "SHP", "Companies and Shares", "average", [[100000, 50, 65], [250000, 1, 1.4], [80000, 100, 120], [500000, 2, 2.5], [40000, 200, 260], [600000, 5, 7]], (n, par, price) => ({
    prompt: `A company issues ${num(n)} shares with a nominal value of ${naira(par)} at ${naira(price)} each. How much goes to the share premium account?`, answer: naira(n * (price - par)), wrong: allNaira([n * par, n * price, n * (price + par), (n * (price - par)) / 2]), working: `Premium per share = ${naira(price - par)}. ${num(n)} × ${num(price - par)} = ${naira(n * (price - par))}.`,
  })),
  ...acc("SS3", "PRM", "Manufacturing and Contract Accounts", "average", [[420000, 180000, 30000], [650000, 240000, 45000], [310000, 125000, 20000], [900000, 360000, 75000], [275000, 98000, 17000], [560000, 210000, 38000]], (raw, wages, royalty) => ({
    prompt: `The cost of raw materials used is ${naira(raw)}, direct wages are ${naira(wages)} and royalties are ${naira(royalty)}. Factory rent is ${naira(60000)}. What is the prime cost?`, answer: naira(raw + wages + royalty), wrong: allNaira([raw + wages, raw + wages + royalty + 60000, raw + wages - royalty, wages + royalty]), working: `Prime cost is the total of direct costs: ${num(raw)} + ${num(wages)} + ${num(royalty)} = ${naira(raw + wages + royalty)}. Factory rent is an overhead.`,
  })),
  ...acc("SS3", "BRN", "Departmental and Branch Accounts", "challenging", [[200000, 25], [480000, 20], [360000, 50], [150000, 40], [900000, 10], [640000, 25]], (cost, mark) => ({
    prompt: `Head office sends goods that cost ${naira(cost)} to its branch at cost plus ${mark}%. At what price are the goods invoiced to the branch?`, answer: naira(cost * (1 + mark / 100)), wrong: allNaira([(cost * mark) / 100, cost * (1 - mark / 100), cost, cost * (1 + mark / 50)]), working: `${mark}% of ${num(cost)} is ${naira((cost * mark) / 100)}. ${num(cost)} + ${num((cost * mark) / 100)} = ${naira(cost * (1 + mark / 100))}.`,
  })),
  ...acc("SS3", "GPM", "Interpretation and Control Accounts", "average", [[800000, 600000], [500000, 350000], [1200000, 900000], [640000, 416000], [250000, 200000], [900000, 540000]], (sales, cost) => ({
    prompt: `Sales are ${naira(sales)} and the cost of sales is ${naira(cost)}. What is the gross profit as a percentage of sales?`, answer: `${num(((sales - cost) / sales) * 100)}%`, wrong: all([((sales - cost) / cost) * 100, (cost / sales) * 100, ((sales - cost) / sales) * 50, ((sales - cost) / sales) * 100 + 8], "%"), working: `Gross profit = ${naira(sales - cost)}. ${num(sales - cost)}/${num(sales)} × 100 = ${num(((sales - cost) / sales) * 100)}%.`,
  })),
  ...acc("SS3", "CTL", "Interpretation and Control Accounts", "challenging", [[120000, 540000, 480000, 15000], [85000, 390000, 342000, 9000], [210000, 760000, 705000, 24000], [64000, 285000, 251000, 6500], [150000, 620000, 588000, 18000], [98000, 455000, 410000, 13000]], (open, sales, paid, allowed) => ({
    prompt: `The sales ledger control account opens with ${naira(open)}. Credit sales are ${naira(sales)}, receipts from customers are ${naira(paid)} and discounts allowed are ${naira(allowed)}. Find the closing balance.`, answer: naira(open + sales - paid - allowed), wrong: allNaira([open + sales - paid + allowed, open + sales - paid, sales - paid - allowed, open - sales + paid + allowed]), working: `${num(open)} + ${num(sales)} − ${num(paid)} − ${num(allowed)} = ${naira(open + sales - paid - allowed)}.`,
  })),
];

const eco = calculations(SUBJECTS.economics, "ECO");
export const workedEconomics = [
  ...eco("SS1", "MEA", "Tools of Economic Analysis", "simple", [[[120, 150, 180, 130]], [[45, 60, 55, 70, 80]], [[200, 240, 210, 270]], [[15, 25, 20, 35, 30]], [[95, 105, 110, 90]], [[300, 280, 320, 340, 310]]], (list) => ({
    prompt: `A trader sold ${list.slice(0, -1).join(", ")} and ${list.at(-1)} bags on ${list.length} market days. What was the mean number of bags sold?`, answer: num(sum(list) / list.length), wrong: all([sum(list), sum(list) / list.length + 5, sum(list) / list.length - 5, sum(list) / (list.length + 1)]), working: `Total = ${num(sum(list))}. ${num(sum(list))} ÷ ${list.length} = ${num(sum(list) / list.length)}.`,
  })),
  ...eco("SS1", "EQM", "Demand and Supply", "challenging", [[100, 2, 10, 4], [80, 3, 20, 2], [150, 5, 30, 3], [60, 1, 12, 3], [200, 4, 20, 5], [90, 2, 15, 1]], (a, b, c, d) => {
    const p = (a - c) / (b + d);
    return { prompt: `The demand for a good is Q = ${a} − ${b === 1 ? "" : b}P and the supply is Q = ${c} + ${d === 1 ? "" : d}P. Find the equilibrium price.`, answer: naira(p), wrong: allNaira([(a + c) / (b + d), a - b * p, p + 5, p - 2, p * 2]), working: `At equilibrium ${a} − ${b === 1 ? "" : b}P = ${c} + ${d === 1 ? "" : d}P, so ${b + d}P = ${a - c} and P = ${num(p)}.` };
  }),
  ...eco("SS1", "AVP", "Production and Labour", "average", [[8, 240], [12, 420], [5, 175], [15, 600], [10, 280], [6, 252]], (n, q) => ({
    prompt: `${n} workers produce ${q} units of a good in a day. What is the average product of labour?`, answer: `${q / n} units`, wrong: all([q * n, q - n, q / n + 5, q / n - 3], " units"), working: `Average product = total product ÷ number of workers = ${q} ÷ ${n} = ${q / n}.`,
  })),
  ...eco("SS2", "PED", "Elasticity and Consumer Behaviour", "challenging", [[20, 10], [15, 30], [40, 20], [5, 25], [30, 12], [9, 10]], (q, p) => ({
    prompt: `The price of a good rises by ${p}% and the quantity demanded falls by ${q}%. What is the price elasticity of demand, leaving out the sign?`, answer: num(q / p), wrong: all([p / q, q - p === q / p ? q + p : Math.abs(q - p), q / p + 1, (q * p) / 100, q / p + 0.2]), working: `Percentage change in quantity ÷ percentage change in price = ${q} ÷ ${p} = ${num(q / p)}. Demand is ${q > p ? "elastic" : "inelastic"}.`,
  })),
  ...eco("SS2", "MCO", "Cost, Revenue and Markets", "average", [[20, 5000, 21, 5180], [50, 12000, 55, 12900], [100, 30000, 110, 32500], [8, 2400, 10, 2860], [40, 9600, 45, 10350], [60, 15000, 64, 15840]], (a, ca, b, cb) => ({
    prompt: `The total cost of ${a} units is ${naira(ca)} and the total cost of ${b} units is ${naira(cb)}. What is the marginal cost per unit?`, answer: naira((cb - ca) / (b - a)), wrong: allNaira([cb / b, ca / a, (cb - ca) / (b - a) + 20, cb - ca + 10]), working: `Change in cost ÷ change in output = ${num(cb - ca)} ÷ ${b - a} = ${naira((cb - ca) / (b - a))}.`,
  })),
  ...eco("SS2", "AVC", "Cost, Revenue and Markets", "average", [[4000, 60, 100], [9000, 45, 200], [12000, 80, 300], [2500, 30, 50], [7200, 55, 120], [15000, 70, 250]], (fixed, variable, n) => ({
    prompt: `A firm has a fixed cost of ${naira(fixed)} and a variable cost of ${naira(variable)} per unit. What is the average total cost when it produces ${n} units?`, answer: naira(fixed / n + variable), wrong: allNaira([fixed / n, variable, fixed + variable * n, (fixed + variable) / n]), working: `Total cost = ${num(fixed)} + ${variable} × ${n} = ${naira(fixed + variable * n)}. ÷ ${n} = ${naira(fixed / n + variable)}.`,
  })),
  ...eco("SS2", "TAX", "Public Finance", "average", [[500000, 100000, 10], [900000, 200000, 15], [1200000, 300000, 20], [750000, 150000, 7], [640000, 240000, 12], [2000000, 400000, 18]], (income, free, rate) => ({
    prompt: `A worker earns ${naira(income)} a year. The first ${naira(free)} is free of tax and the rest is taxed at ${rate}%. How much tax is paid?`, answer: naira(((income - free) * rate) / 100), wrong: allNaira([(income * rate) / 100, (free * rate) / 100, income - free, ((income + free) * rate) / 100]), working: `Taxable income = ${naira(income - free)}. ${rate}% of this is ${naira(((income - free) * rate) / 100)}.`,
  })),
  ...eco("SS2", "GDP", "National Income", "average", [[400, 120, 90, 60, 80], [650, 210, 180, 140, 120], [280, 75, 65, 40, 55], [900, 300, 250, 220, 190], [520, 160, 110, 95, 130], [350, 90, 85, 70, 50]], (c, i, g, x, m) => ({
    prompt: `In billions of naira, consumption is ${c}, investment is ${i}, government spending is ${g}, exports are ${x} and imports are ${m}. What is the gross domestic product?`, answer: `₦${num(c + i + g + x - m)} billion`, wrong: [c + i + g + x + m, c + i + g, c + i + g - x + m, c + i + x - m].map((value) => `₦${num(value)} billion`), working: `C + I + G + (X − M) = ${c} + ${i} + ${g} + (${x} − ${m}) = ${num(c + i + g + x - m)}.`,
  })),
  ...eco("SS3", "BOT", "Balance of Payments", "simple", [[850, 620], [430, 510], [1200, 975], [640, 890], [2100, 1850], [375, 460]], (x, m) => ({
    prompt: `A country exports goods worth ₦${num(x)} billion and imports goods worth ₦${num(m)} billion. What is its balance of trade?`, answer: `A ${x > m ? "surplus" : "deficit"} of ₦${Math.abs(x - m)} billion`, wrong: [`A ${x > m ? "deficit" : "surplus"} of ₦${Math.abs(x - m)} billion`, `A surplus of ₦${num(x + m)} billion`, `A deficit of ₦${num(x + m)} billion`], working: `Exports − imports = ${num(x)} − ${num(m)} = ${num(x - m)}. ${x > m ? "Exports are greater, so it is a surplus" : "Imports are greater, so it is a deficit"}.`,
  })),
  ...eco("SS3", "TOT", "International Trade", "average", [[120, 100], [90, 120], [150, 125], [110, 88], [84, 105], [132, 110]], (x, m) => ({
    prompt: `The index of export prices is ${x} and the index of import prices is ${m}. What are the terms of trade?`, answer: `${num((x / m) * 100)}`, wrong: all([(m / x) * 100, x - m, x + m, (x / m) * 100 + 5, (x / m) * 100 - 15]), working: `${x} ÷ ${m} × 100 = ${num((x / m) * 100)}.`,
  })),
  ...eco("SS3", "PCI", "Economic Growth and Development", "average", [[600, 200], [90, 45], [1500, 250], [48, 12], [720, 160], [105, 30]], (income, people) => ({
    prompt: `A country has a national income of $${num(income)} billion and a population of ${people} million. What is its income per head?`, answer: `$${num((income / people) * 1000)}`, wrong: [(income / people) * 100, (people / income) * 1000, (income / people) * 10000, (income / people) * 1000 + 500].map((value) => `$${num(value)}`), working: `$${num(income)},000 million ÷ ${people} million = $${num((income / people) * 1000)}.`,
  })),
];

const bus = calculations(SUBJECTS.business, "BUS");
export const workedBusiness = [
  ...bus("JSS1", "CAP", "Book-keeping", "average", [[90000, 25000], [150000, 60000], [48000, 12000], [210000, 85000], [73000, 28000], [120000, 47000]], (a, l) => ({
    prompt: `A shop owns things worth ${naira(a)} and owes ${naira(l)}. What is the owner’s capital?`, answer: naira(a - l), wrong: allNaira([a + l, a, l, a - l + 5000]), working: `Capital = what the business owns − what it owes = ${naira(a - l)}.`,
  })),
  ...bus("JSS2", "PRO", "Buying, Selling and Profit", "simple", [[12000, 1500, 18000], [25000, 2000, 33000], [8000, 500, 10500], [40000, 3500, 52000], [15500, 1000, 20000], [6400, 600, 9000]], (cost, fare, sale) => ({
    prompt: `Halima buys goods for ${naira(cost)}, pays ${naira(fare)} to carry them to her shop, and sells them all for ${naira(sale)}. What is her profit?`, answer: naira(sale - cost - fare), wrong: allNaira([sale - cost, sale - cost + fare, cost + fare, sale - cost - fare + 1000]), working: `Total cost = ${naira(cost + fare)}. ${num(sale)} − ${num(cost + fare)} = ${naira(sale - cost - fare)}.`,
  })),
  ...bus("JSS2", "COM", "Buying, Selling and Profit", "average", [[80000, 5], [150000, 4], [60000, 10], [240000, 3], [95000, 8], [320000, 6]], (sales, rate) => ({
    prompt: `An agent earns a commission of ${rate}% on sales. How much does the agent earn on sales of ${naira(sales)}?`, answer: naira((sales * rate) / 100), wrong: allNaira([sales / rate, (sales * rate) / 1000, sales - (sales * rate) / 100, (sales * rate) / 50]), working: `${rate}/100 × ${num(sales)} = ${naira((sales * rate) / 100)}.`,
  })),
  ...bus("JSS3", "PTY", "Book-keeping and Accounts", "average", [[10000, [2500, 1800, 3200]], [20000, [6400, 4100, 5500]], [15000, [3700, 2900, 4600]], [8000, [1200, 2350, 1950]], [25000, [9800, 5400, 3300]], [12000, [4100, 2700, 1650]]] as [number, number[]][], (float, spent) => ({
    prompt: `A petty cashier keeps an imprest of ${naira(float)} and spends ${spent.map(naira).join(", ").replace(/, ([^,]*,\d+)$/, " and $1")}. How much is needed to restore the imprest?`, answer: naira(sum(spent)), wrong: allNaira([float - sum(spent), float, float + sum(spent), sum(spent) - spent[0]]), working: `The imprest is restored by giving back what was spent: ${spent.map((value) => num(value)).join(" + ")} = ${naira(sum(spent))}.`,
  })),
  ...bus("JSS3", "GRS", "Book-keeping and Accounts", "average", [[20000, 140000, 30000, 190000], [35000, 210000, 25000, 300000], [12000, 88000, 18000, 125000], [50000, 260000, 40000, 365000], [8000, 64000, 11000, 90000], [27000, 175000, 32000, 230000]], (open, buy, close, sales) => ({
    prompt: `Opening stock is ${naira(open)}, purchases are ${naira(buy)}, closing stock is ${naira(close)} and sales are ${naira(sales)}. What is the gross profit?`, answer: naira(sales - (open + buy - close)), wrong: allNaira([sales - buy, open + buy - close, sales - (open + buy), sales - (open + buy + close)]), working: `Cost of goods sold = ${num(open)} + ${num(buy)} − ${num(close)} = ${naira(open + buy - close)}. ${num(sales)} − ${num(open + buy - close)} = ${naira(sales - (open + buy - close))}.`,
  })),
];

const com = calculations(SUBJECTS.commerce, "COM");
export const workedCommerce = [
  ...com("SS2", "WCP", "Capital, Credit and Profit", "simple", [[540000, 210000], [320000, 145000], [875000, 390000], [1100000, 640000], [260000, 98000], [730000, 415000]], (assets, debts) => ({
    prompt: `A business has current assets of ${naira(assets)} and current liabilities of ${naira(debts)}. What is its working capital?`, answer: naira(assets - debts), wrong: allNaira([assets + debts, assets, debts, assets - debts + 20000]), working: `Working capital = current assets − current liabilities = ${naira(assets - debts)}.`,
  })),
  ...com("SS2", "TRN", "Capital, Credit and Profit", "challenging", [[40000, 60000, 300000], [30000, 50000, 240000], [80000, 120000, 700000], [25000, 35000, 270000], [90000, 110000, 450000], [55000, 65000, 420000]], (open, close, cost) => ({
    prompt: `Opening stock is ${naira(open)}, closing stock is ${naira(close)} and the cost of goods sold is ${naira(cost)}. What is the rate of stock turnover?`, answer: `${num(cost / ((open + close) / 2))} times`, wrong: all([cost / (open + close), cost / open, cost / close, cost / ((open + close) / 2) + 1, cost / ((open + close) / 2) - 1], " times"), working: `Average stock = ${naira((open + close) / 2)}. ${num(cost)} ÷ ${num((open + close) / 2)} = ${num(cost / ((open + close) / 2))}.`,
  })),
  ...com("SS2", "MRK", "Capital, Credit and Profit", "average", [[8000, 10000], [15000, 18000], [40000, 50000], [6000, 7500], [24000, 32000], [20000, 23000]], (cost, sale) => ({
    prompt: `Goods that cost ${naira(cost)} are sold for ${naira(sale)}. What is the mark-up, as a percentage of cost?`, answer: `${num(((sale - cost) / cost) * 100)}%`, wrong: all([((sale - cost) / sale) * 100, (cost / sale) * 100, ((sale - cost) / cost) * 100 + 7, ((sale - cost) / cost) * 50], "%"), working: `Profit = ${naira(sale - cost)}. ${num(sale - cost)}/${num(cost)} × 100 = ${num(((sale - cost) / cost) * 100)}%.`,
  })),
  ...com("SS3", "YLD", "The Capital Market and Stock Exchange", "average", [[500, 24, 2], [1000, 45, 3], [2000, 12.5, 1], [800, 60, 4.5], [1500, 30, 2.4], [400, 150, 12]], (n, price, dividend) => ({
    prompt: `An investor holds ${num(n)} shares bought at ${naira(price)} each. The company pays a dividend of ${naira(dividend)} per share. How much dividend does the investor receive?`, answer: naira(n * dividend), wrong: allNaira([n * price, n * (price + dividend), (n * dividend) / 10, n * dividend + 500]), working: `${num(n)} × ${naira(dividend)} = ${naira(n * dividend)}.`,
  })),
];
