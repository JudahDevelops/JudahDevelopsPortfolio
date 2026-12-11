/*
  The hero's one picture: a customer's question answered automatically,
  and the code step that wrote the answer. Beside the words on wide
  screens; under the headline on phones and tablets (globals.css).
*/

// An n8n Code node: finds the item the customer asked about in the price
// list and writes the reply, or hands the message to a person.
const REPLY_STEP = [
  ["k", "const"], [" ask = $json.text."], ["f", "toLowerCase"], ["();"], ["\n"],
  ["k", "const"], [" item = "], ["f", "$"], ["("], ["s", "'Prices'"], [")."], ["f", "all"], ["()"], ["\n"],
  ["  ."], ["f", "find"], ["(r => ask."], ["f", "includes"], ["(r.json.name));"], ["\n"],
  ["k", "if"], [" (!item) "], ["k", "return"], [" { toStaff: "], ["k", "true"], [" };"], ["\n"],
  ["k", "const"], [" { price, unit } = item.json;"], ["\n"],
  ["k", "return"], [" {"], ["\n"],
  ["  reply: "], ["s", "`Yes, ₦${"], ["price"], ["s", "} a ${"], ["unit"], ["s", "}.`"], [","], ["\n"],
  ["};"],
];

export default function HeroObjects() {
  return (
    <div
      className="objs"
      role="img"
      aria-label="A customer asks on WhatsApp whether 50kg rice is in stock and how much it costs, and gets the price back automatically from a short piece of code that looks it up in the price list."
    >
      <div className="obj card" data-obj="ask-card" data-tone="straw">
        <div className="obj-inner">
          <p className="obj-tab">Customers</p>
          <p className="ui-msg in">Do you have 50kg rice? How much?</p>
          <p className="ui-msg out">
            Yes, ₦48,000 a bag.
            <span>answered automatically</span>
          </p>
        </div>
      </div>

      <div className="obj code" data-obj="code-card" data-tone="straw">
        <div className="obj-inner">
          <p className="obj-tab">Reply step</p>
          <pre>
            <code>
              {REPLY_STEP.map(([a, b], i) =>
                b === undefined ? (
                  a
                ) : (
                  <span key={i} className={`tok-${a}`}>
                    {b}
                  </span>
                ),
              )}
            </code>
          </pre>
        </div>
      </div>

    </div>
  );
}
