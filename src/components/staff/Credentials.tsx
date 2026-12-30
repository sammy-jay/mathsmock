import { Download, Printer } from "lucide-react";
import { createPortal } from "react-dom";

import { downloadCsv } from "@/components/staff/shared";
import { Dialog } from "@/components/ui";
import { plural } from "@/lib/exam";
import type { Credential } from "@/lib/types";

/** The only time PINs are ever shown, on screen and as slips to cut out. */
export default function Credentials({ credentials, emailed = 0, onClose, organization }: { credentials: Credential[]; emailed?: number; onClose: () => void; organization: string }) {
  const url = `${window.location.host}/student`;
  return (
    <>
      <Dialog
        description="PINs are shown this once. Print or save them before you close this. If one is lost, you can issue a new PIN."
        dismissible={false}
        onClose={onClose}
        title={credentials.length === 1 ? `Login for ${credentials[0].name}` : `Logins for ${credentials.length} students`}
        wide
      >
        <div className="table-wrap">
          <table className="table table-left">
            <thead><tr><th>Student</th><th>Student ID</th><th>PIN</th></tr></thead>
            <tbody>{credentials.map((item) => <tr key={item.studentId}><td><strong>{item.name}</strong></td><td className="num">{item.loginId}</td><td className="num pin">{item.pin}</td></tr>)}</tbody>
          </table>
        </div>
        {emailed > 0 && <p style={{ marginTop: 18 }}><strong>Emailed to {plural(emailed, "parent or guardian", "parents and guardians")}.</strong></p>}
        <p className="hint" style={{ marginTop: 18 }}>Students sign in at {url} with their student ID and PIN.</p>
        <div className="dialog-actions dialog-actions-sticky">
          <button className="btn btn-outline" onClick={() => window.print()} type="button"><Printer aria-hidden="true" size={18} /> Print login slips</button>
          <button className="btn btn-outline" onClick={() => downloadCsv("student logins", [["Student", "Student ID", "PIN"], ...credentials.map((item) => [item.name, item.loginId, item.pin])])} type="button"><Download aria-hidden="true" size={18} /> Save as CSV</button>
          <button className="btn btn-primary" onClick={onClose} type="button">I’ve kept these</button>
        </div>
      </Dialog>
      {createPortal(
        <div className="slips">
          {credentials.map((item) => (
            <section key={item.studentId}>
              <h2>{item.name}</h2>
              <p>{organization}</p>
              <dl><div><dt>Student ID</dt><dd>{item.loginId}</dd></div><div><dt>PIN</dt><dd>{item.pin}</dd></div></dl>
              <p>Sign in at {url}. Keep your PIN private.</p>
            </section>
          ))}
        </div>,
        document.body,
      )}
    </>
  );
}
