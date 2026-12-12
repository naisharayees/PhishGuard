import { marks } from "../../utils/marks";

export default function Url({ value, failed }) {
  return (
    <span className="url">
      {marks(value, failed).map((p, i) =>
        p.mark ? (
          <mark key={i} className={p.mark}>
            {p.text}
          </mark>
        ) : (
          p.text
        ),
      )}
    </span>
  );
}
