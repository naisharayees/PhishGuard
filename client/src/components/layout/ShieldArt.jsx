import { Globe, Link2, LockKeyhole, Fingerprint } from "lucide-react";
const outline =
  "M0 -143 Q63 -104 122 -94 Q131 -92 130 -80 C126 28 110 95 0 153 C-110 95 -126 28 -130 -80 Q-131 -92 -122 -94 Q-63 -104 0 -143Z";
export default function ShieldArt() {
  return (
    <svg className="art" viewBox="-320 -280 640 560" aria-hidden="true">
      <defs>
        <linearGradient id="rim" x2=".85" y2="1">
          <stop stopColor="#0db4ff" />
          <stop offset=".25" stopColor="#bcffff" />
          <stop offset=".5" stopColor="#09e9ff" />
          <stop offset=".75" stopColor="#1378e6" />
          <stop offset="1" stopColor="#60fcff" />
        </linearGradient>
        <linearGradient id="face" x2=".6" y2="1">
          <stop stopColor="#087694" />
          <stop offset=".45" stopColor="#083961" />
          <stop offset="1" stopColor="#03132f" />
        </linearGradient>
        <linearGradient id="tick" x2="1" y2="1">
          <stop stopColor="white" />
          <stop offset=".5" stopColor="#58fbff" />
          <stop offset="1" stopColor="#00aaff" />
        </linearGradient>
        <radialGradient id="light">
          <stop stopColor="#00eaff" stopOpacity=".32" />
          <stop offset="1" stopColor="#008cff" stopOpacity="0" />
        </radialGradient>
        <pattern id="dots" width="7" height="7" patternUnits="userSpaceOnUse">
          <circle r=".8" cx="3" cy="3" fill="#43ccff" opacity=".45" />
        </pattern>
        <filter id="blur" x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="6" />
        </filter>
      </defs>
      <circle r="275" fill="url(#light)" />
      <g fill="none" stroke="#2189bf">
        {[171, 189, 226, 246].map((r, i) => (
          <circle
            key={r}
            r={r}
            opacity={i === 3 ? 0.28 : 0.48}
            strokeDasharray={["3 6", "0", "2 7", "0"][i]}
          />
        ))}
        {[1, -1].map((k) => (
          <g key={k} transform={"scale(" + k + " 1)"}>
            {[-1, 1].map((m) => (
              <g key={m} transform={"scale(1 " + m + ")"}>
                {[0, 1, 2, 3].map((i) => (
                  <g key={i} opacity={0.7 - i * 0.12}>
                    <path
                      d={"M95 " + (18 + i * 19) + "h70 l44 44h" + (60 + i * 17)}
                    />
                    <circle
                      cx={269 + i * 17}
                      cy={62 + i * 19}
                      r="3"
                      fill="#13ccff"
                    />
                  </g>
                ))}
              </g>
            ))}
          </g>
        ))}
        <circle
          r="208"
          strokeDasharray="110 217"
          stroke="#39dffa"
          strokeWidth="2"
          opacity=".6"
          transform="rotate(-15)"
        />
        {Array.from({ length: 96 }, (_, i) => (
          <path
            key={i}
            transform={"rotate(" + i * 3.75 + ")"}
            d={"M0 -233v" + (i % 4 ? 4 : 10)}
            opacity=".55"
          />
        ))}
      </g>
      {Array.from({ length: 54 }, (_, i) => {
        const r = 150 + ((i * 47) % 130);
        return (
          <circle
            key={i}
            cx={r * Math.cos(i * 17)}
            cy={r * Math.sin(i * 17)}
            r={i % 6 ? 1 : 2.6}
            fill="#5aeaff"
            opacity={i % 6 ? 0.55 : 1}
          />
        );
      })}
      {[
        [Globe, -194, -108],
        [LockKeyhole, 181, -142],
        [Link2, 210, 95],
        [Fingerprint, -163, 156],
      ].map(([Icon, x, y]) => (
        <g key={x} transform={"translate(" + x + " " + y + ")"}>
          <circle r="33" fill="#061829" stroke="#11769c" />
          <circle r="28" stroke="#12506c" fill="#092239" />
          <Icon x="-14" y="-14" size="28" color="#46e6ff" strokeWidth={1.6} />
        </g>
      ))}
      <path
        d={outline}
        fill="none"
        stroke="#00ceff"
        strokeWidth="13"
        filter="url(#blur)"
      />
      <path d={outline} fill="#082650" stroke="url(#rim)" strokeWidth="5" />
      <path
        d={outline}
        transform="scale(.954)"
        fill="url(#face)"
        stroke="#208cec"
        strokeWidth="4"
      />
      <path
        d={outline}
        transform="scale(.906)"
        fill="url(#dots)"
        stroke="#59eeff"
        strokeWidth="1.5"
      />
      <path d="M0 -129 Q60 -94 117 -84 L0 137Z" fill="#041435" opacity=".35" />
      <path
        d="M0 -129 Q-60 -94 -117 -84 L0 137Z"
        fill="#1fcffd"
        opacity=".08"
      />
      <path
        d="M-58 -1 L-17 40 64 -44"
        stroke="#00edff"
        strokeWidth="26"
        filter="url(#blur)"
        fill="none"
      />
      <path
        d="M-58 -1 L-17 40 64 -44"
        stroke="url(#tick)"
        strokeWidth="21"
        fill="none"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <ellipse cy="211" rx="144" ry="16" fill="url(#light)" />
    </svg>
  );
}
