import ScanForm from "../../components/scanner/ScanForm";
import { Title } from "../../components/ui/Common";
export default function Scanner() {
  return (
    <>
      <Title
        title="URL scanner"
        sub="Check a web address for 11 potential warning signs."
      />
      <ScanForm />
      <section className="panel stack">
        <h2>Understanding your score</h2>
        <ul className="bands">
          <li>
            <b>0–29</b> Low risk
          </li>
          <li>
            <b>30–59</b> Suspicious
          </li>
          <li>
            <b>60–100</b> High risk
          </li>
        </ul>
        <p>
          The score reflects matching URL patterns. It cannot confirm that a
          website is safe or malicious.
        </p>
      </section>
    </>
  );
}
