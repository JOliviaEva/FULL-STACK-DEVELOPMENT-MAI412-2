export default function JournalMark({ className = "" }) {
  return (
    <svg
      viewBox="0 0 380 460"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      role="img"
      aria-label="Illustration of a lab notebook page with a hand-sketched circuit diagram"
    >
      {/* page */}
      <rect x="18" y="10" width="344" height="440" rx="4" fill="#FBF7EF" stroke="#DED2B8" strokeWidth="1.5" />
      <rect x="8" y="20" width="344" height="440" rx="4" fill="#F6F0E4" stroke="#DED2B8" strokeWidth="1.5" />
      {/* spiral binding */}
      {Array.from({ length: 14 }).map((_, i) => (
        <circle key={i} cx="8" cy={44 + i * 28} r="4.5" fill="none" stroke="#B983A4" strokeWidth="1.4" />
      ))}

      {/* ruled lines */}
      {Array.from({ length: 11 }).map((_, i) => (
        <line
          key={i}
          x1="46"
          y1={300 + i * 14}
          x2="330"
          y2={300 + i * 14}
          stroke="#DED2B8"
          strokeWidth="1"
        />
      ))}

      {/* header rule */}
      <line x1="46" y1="64" x2="330" y2="64" stroke="#601D49" strokeWidth="1.2" />
      <text x="46" y="52" fontFamily="IBM Plex Mono, monospace" fontSize="11" letterSpacing="1.5" fill="#601D49">
        ENTRY NO. 01
      </text>
      <text x="330" y="52" textAnchor="end" fontFamily="IBM Plex Mono, monospace" fontSize="10" fill="#8A7A82">
        FSD LAB
      </text>

      {/* hand-sketched circuit doodle */}
      <g stroke="#218DAE" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M70 110 h40 v-24 h36" />
        <path d="M146 86 h34 v40 h30" />
        <path d="M210 126 v34 h-48 v28" />
        <path d="M162 188 h-56 v-24" />
        <circle cx="70" cy="110" r="4" fill="#218DAE" stroke="none" />
        <circle cx="210" cy="86" r="4" fill="#218DAE" stroke="none" />
        <circle cx="210" cy="126" r="4" fill="#218DAE" stroke="none" />
        <rect x="180" y="146" width="30" height="20" rx="2" stroke="#BD5579" />
        <circle cx="106" cy="188" r="4" fill="#BD5579" stroke="none" />
      </g>
      <text x="230" y="118" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#8A7A82">
        // full-stack
      </text>
      <text x="230" y="132" fontFamily="IBM Plex Mono, monospace" fontSize="9" fill="#8A7A82">
        // sketch
      </text>

      {/* stamp */}
      <g transform="translate(258,218) rotate(-9)">
        <circle cx="0" cy="0" r="40" fill="none" stroke="#601D49" strokeWidth="2" />
        <circle cx="0" cy="0" r="34" fill="none" stroke="#601D49" strokeWidth="1" />
        <text
          x="0"
          y="-6"
          textAnchor="middle"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="9"
          letterSpacing="1"
          fill="#601D49"
        >
          IN
        </text>
        <text
          x="0"
          y="8"
          textAnchor="middle"
          fontFamily="IBM Plex Mono, monospace"
          fontSize="9"
          letterSpacing="1"
          fill="#601D49"
        >
          PROGRESS
        </text>
      </g>

      {/* coffee ring */}
      <circle cx="84" cy="356" r="26" fill="none" stroke="#B983A4" strokeOpacity="0.45" strokeWidth="2" />
    </svg>
  );
}
