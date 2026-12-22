import type { CSSProperties } from "react";

/*
  The hero's one picture: a sheet on the front folder with a single thread.
  A customer asks, the code between the two messages looks the price up, and
  the reply goes out. On load the thread plays once, in that order.
*/

// An n8n Code node, one array per line: finds the item the customer asked
// about in the price list and writes the reply, or hands it to a person.
type Token = string | ["k" | "s" | "f", string];
const REPLY_CODE: Token[][] = [
  [["k", "const"], " ask = $json.text.", ["f", "toLowerCase"], "();"],
  [["k", "const"], " item = ", ["f", "$"], "(", ["s", "'Prices'"], ").", ["f", "all"], "()"],
  ["  .", ["f", "find"], "(r => ask.", ["f", "includes"], "(r.json.name));"],
  [["k", "if"], " (!item) ", ["k", "return"], " { toStaff: ", ["k", "true"], " };"],
  [["k", "const"], " { price, unit } = item.json;"],
  [["k", "return"], " {"],
  ["  reply: ", ["s", "`Yes, ₦${"], "price", ["s", "} a ${"], "unit", ["s", "}.`"], ","],
  ["};"],
];

export default function HeroObjects() {
  return (
    <div
      className="demo"
      role="img"
      aria-label="A customer asks on WhatsApp at 9:47 pm whether 50kg rice is in stock and how much it costs. A short piece of code looks it up in the price list, and the answer goes back in the same minute: yes, 48,000 naira a bag."
    >
      <p className="demo-bar">
        <span>WhatsApp</span>
        <span>9:47 pm</span>
      </p>
      <div className="demo-thread">
        <p className="msg is-in">Do you have 50kg rice? How much?</p>
        <div className="demo-code">
          <p className="demo-code-name">The code that answers</p>
          <pre>
            <code>
              {REPLY_CODE.map((line, n) => (
                <span key={n} className="code-line" style={{ "--n": n } as CSSProperties}>
                  {line.map((t, i) =>
                    typeof t === "string" ? (
                      t
                    ) : (
                      <span key={i} className={`tok-${t[0]}`}>
                        {t[1]}
                      </span>
                    ),
                  )}
                  {"\n"}
                </span>
              ))}
            </code>
          </pre>
        </div>
        <p className="msg is-out">
          Yes, ₦48,000 a bag.
          <span>answered automatically</span>
        </p>
      </div>
    </div>
  );
}
