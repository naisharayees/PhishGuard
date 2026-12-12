import Url from "../ui/Url";

const address = "http://paypal-login.example.org/verify";
// Same three rules and weights the analyser applies to this address.
const findings = [
  ["scheme", "Not encrypted with HTTPS", 15],
  ["brand", "PayPal named outside its own domain", 35],
  ["word", "Account wording: login, verify", 15],
];

export default function Lens() {
  return (
    <figure className="lens">
      <figcaption>Example report</figcaption>
      <Url
        value={address}
        failed={["HTTPS", "Brand mismatch", "Sensitive keywords"]}
      />
      <ul>
        {findings.map(([mark, label, points]) => (
          <li key={mark} className={mark}>
            <span>{label}</span>
            <b>+{points}</b>
          </li>
        ))}
      </ul>
      <p>
        The domain you would really visit is <strong>example.org</strong>
      </p>
      <div className="score">
        <span>High risk</span>
        <b>
          65<small>/100</small>
        </b>
      </div>
      <div className="meter">
        <i style={{ width: "65%" }} />
      </div>
    </figure>
  );
}
