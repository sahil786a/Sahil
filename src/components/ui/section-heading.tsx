export default function Heading({
  label,
  title,
  sub,
  swarmId,
}: {
  label?: string;
  title: string;
  sub?: string;
  swarmId?: string;
}) {
  const [text, italic] = title.split("|");
  return (
    <div className="heading" data-swarm-section={swarmId}>
      {label && <div className="eyebrow">{label}</div>}
      <h2>
        {text}
        <em>{italic}</em>
      </h2>
      {sub && <p>{sub}</p>}
    </div>
  );
}
