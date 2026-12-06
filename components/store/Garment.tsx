const TEE =
  "M34 14 20 20 6 38 18 48 26 40V88H74V40L82 48 94 38 80 20 66 14C63 24 37 24 34 14Z";
const LONG =
  "M34 14 20 21 8 74 21 78 28 46V86H72V46L79 78 92 74 80 21 66 14C63 24 37 24 34 14Z";

const body = (d: string, fill: string) =>
  `<path d="${d}" fill="${fill}" stroke="rgba(0,0,0,.3)" stroke-width="1.2" stroke-linejoin="round"/>`;
const line = (d: string) =>
  `<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="1.4" stroke-linecap="round"/>`;
const print =
  '<path d="M38 40h11v11H38zM51 53h11v11H51z" fill="#ffc83d"/><path d="M51 40h11v11H51zM38 53h11v11H38z" fill="#fff"/>';

export function garmentMarkup(type: string, fill: string): string {
  switch (type) {
    case "tee":
      return body(TEE, fill) + line("M34 14C37 28 63 28 66 14");
    case "graphic":
      return body(TEE, fill) + line("M34 14C37 28 63 28 66 14") + print;
    case "sweat":
      return body(LONG, fill) + line("M34 14C37 28 63 28 66 14M28 79H72M10 67 23 71M90 67 77 71");
    case "hoodie":
      return (
        body(LONG, fill) +
        body("M33 17C29-3 71-3 67 17 60 31 40 31 33 17Z", fill) +
        line("M39 15C42 25 58 25 61 15M45 25V42M55 25V42M37 65H63L69 79H31Z")
      );
    case "shirt":
      return (
        body(LONG, fill) +
        line("M50 24V86") +
        body("M34 14 50 24 42 32ZM66 14 50 24 58 32Z", fill) +
        '<path d="M50 38h.1M50 50h.1M50 62h.1M50 74h.1" stroke="#222" stroke-width="3" stroke-linecap="round"/>'
      );
    case "jacket":
      return (
        body(LONG, fill) +
        body("M34 14 50 30 38 34ZM66 14 50 30 62 34Z", fill) +
        line("M50 30V86M28 77H72M33 44H44V54H33ZM56 44H67V54H56Z")
      );
    case "jogger":
      return (
        body("M30 10H70L77 90H59L50 42 41 90H23Z", fill) +
        line("M30 18H70M46 18 43 30M54 18 57 30M25 82H42M58 82H75")
      );
    case "shorts":
      return body("M24 18H76L82 68 58 72 50 49 42 72 18 68Z", fill) + line("M24 26H76M50 28V49");
    case "tank":
      return (
        body("M35 14H43L50 28 57 14H65L78 22 72 42 68 38V88H32V38L28 42 22 22Z", fill) +
        line("M43 14 50 28 57 14")
      );
    case "cap":
      return (
        body("M16 62C16 20 76 20 76 62Z", fill) +
        body("M46 62H76C90 62 96 68 96 74 78 78 58 72 46 62Z", fill) +
        line("M46 32C36 40 34 52 34 62M46 32C58 40 62 52 62 62") +
        body("M42 31a4 4 0 1 1 8 0Z", fill)
      );
    default:
      return (
        '<path d="M36 40C36 8 64 8 64 40" fill="none" stroke="#6b4a2f" stroke-width="4"/>' +
        body("M20 34H80L75 90H25Z", fill) +
        print
      );
  }
}

export function Garment({
  type,
  fill,
  className,
}: {
  type: string;
  fill: string;
  className?: string;
}) {
  return (
    <g
      className={className}
      dangerouslySetInnerHTML={{ __html: garmentMarkup(type, fill) }}
    />
  );
}

export function GarmentTile({
  garment,
  back,
  front,
  className = "tile",
}: {
  garment: string;
  back: string;
  front: string;
  className?: string;
}) {
  const isCap = garment === "cap";
  const pair = isCap
    ? [
        { transform: "translate(40 8) rotate(8 38 38) scale(.72)", fill: back },
        { transform: "translate(8 42) rotate(-8 38 38) scale(.78)", fill: front },
      ]
    : [
        { transform: "translate(38 11) rotate(9 38 38) scale(.76)", fill: back },
        { transform: "translate(5 27) rotate(-8 39 39) scale(.8)", fill: front },
      ];

  return (
    <div className={className}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        {pair.map((item) => (
          <g key={item.transform} transform={item.transform}>
            <Garment type={garment} fill={item.fill} />
          </g>
        ))}
      </svg>
    </div>
  );
}
