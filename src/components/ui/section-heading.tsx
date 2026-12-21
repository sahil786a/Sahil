export default function Heading({
  label,
  title,
  sub,
}: {
  label?: string;
  title: string;
  sub?: string;
}) {
  const [text, italic] = title.split("|");
  return (
    <div className="heading">
      {label && <div className="eyebrow">{label}</div>}
      <h2>
        {text}
        <em>{italic}</em>
      </h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}
