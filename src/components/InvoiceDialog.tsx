import { Printer } from "lucide-react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import { Dialog } from "@/components/ui";
import { formatNaira } from "@/lib/billing";
import type { BankAccount, Business, Invoice, PaymentMethod } from "@/lib/types";

export const METHOD_LABEL: Record<PaymentMethod, string> = { paystack: "Paystack", transfer: "Bank transfer", cash: "Cash", other: "Other" };
export const invoiceDay = (value: string) => new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });

export function InvoiceStatus({ invoice, now }: { invoice: Invoice; now: number }) {
  if (invoice.status === "paid") return <span className="tag tag-strong">Paid</span>;
  if (invoice.status === "void") return <span className="tag">Cancelled</span>;
  return new Date(invoice.dueAt).getTime() < now
    ? <span className="tag tag-weak">Overdue</span>
    : <span className="tag tag-building">Due {invoiceDay(invoice.dueAt)}</span>;
}

/** An invoice, or the receipt once it is paid, on screen and as a page to print. */
export default function InvoiceDialog({ bank, business, children, invoice, onClose }: { bank: BankAccount; business: Business; children?: ReactNode; invoice: Invoice; onClose: () => void }) {
  const paid = invoice.status === "paid";
  const title = `${paid ? "Receipt for" : "Invoice"} ${invoice.number}`;
  const from = [business.name, business.address, business.email, business.phone].filter(Boolean);
  const body = (
    <>
      <dl className="invoice-facts">
        <div><dt>For</dt><dd>{invoice.organization}</dd></div>
        <div><dt>Made on</dt><dd>{invoiceDay(invoice.createdAt)}</dd></div>
        {paid ? (
          <>
            <div><dt>Paid on</dt><dd>{invoiceDay(invoice.paidAt ?? invoice.createdAt)}</dd></div>
            {invoice.method && <div><dt>Paid by</dt><dd>{METHOD_LABEL[invoice.method]}{invoice.reference && `, ${invoice.reference}`}</dd></div>}
            {invoice.paidUntil && <div><dt>Account runs until</dt><dd>{invoiceDay(invoice.paidUntil)}</dd></div>}
          </>
        ) : <div><dt>Pay by</dt><dd>{invoiceDay(invoice.dueAt)}</dd></div>}
      </dl>
      <table className="invoice-lines">
        <thead><tr><th>Description</th><th>Amount</th></tr></thead>
        <tbody><tr><td>{invoice.description}</td><td className="num">{formatNaira(invoice.amount)}</td></tr></tbody>
        <tfoot><tr><th>{paid ? "Total paid" : "Total to pay"}</th><td className="num">{formatNaira(invoice.amount)}</td></tr></tfoot>
      </table>
      {!paid && bank.accountNumber && (
        <div className="invoice-bank">
          <h3>Pay by bank transfer</h3>
          <dl className="invoice-facts">
            <div><dt>Bank</dt><dd>{bank.bank}</dd></div>
            <div><dt>Account name</dt><dd>{bank.accountName}</dd></div>
            <div><dt>Account number</dt><dd className="num">{bank.accountNumber}</dd></div>
            <div><dt>Write this with the transfer</dt><dd className="num">{invoice.number}</dd></div>
          </dl>
        </div>
      )}
    </>
  );
  return (
    <>
      <Dialog description={from.length ? `From ${from[0]}` : undefined} onClose={onClose} title={title} wide>
        {body}
        {!paid && bank.accountNumber && <p className="hint" style={{ marginTop: 14 }}>Transfers are checked by hand, so the account is updated once the money has been seen.</p>}
        <div className="dialog-actions">
          <button className="btn btn-outline" onClick={() => window.print()} type="button"><Printer aria-hidden="true" size={18} /> Print or save as PDF</button>
          {children}
        </div>
      </Dialog>
      {createPortal(
        <div className="print-page"><h1>{title}</h1>{from.length > 0 && <p>{from.map((line) => <span key={line}>{line}<br /></span>)}</p>}{body}</div>,
        document.body,
      )}
    </>
  );
}
