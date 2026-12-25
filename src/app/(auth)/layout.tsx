
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

const features = [
  {
    title: "Tailored Diplomas",
    description:
      "Choose from specialized tracks like Frontend, Backend, and Mobile Development.",
    color: "#FFD84A",
  },
  {
    title: "Focused Exams",
    description:
      "Access topic-specific tests including HTML, CSS, JavaScript, and more.",
    color: "#FF7865",
  },
  {
    title: "Smart Multi-Step Forms",
    description:
      "Choose from specialized tracks like Frontend, Backend, and Mobile Development.",
    color: "#75D8AA",
  },
];

function ExamIllustration() {
  return (
    <svg
      viewBox="0 0 500 370"
      xmlns="http://www.w3.org/2000/svg"
      className="h-auto w-full max-w-[500px] overflow-visible"
      role="img"
      aria-label="Exam paper with questions, tracks note, stopwatch and pencil"
    >
      <defs>
        <filter id="paperShadow" x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow
            dx="8"
            dy="9"
            stdDeviation="0"
            floodColor="#101B3C"
          />
        </filter>
      </defs>

      {/* Exam paper shadow */}
      <path
        d="M20 35 L300 25 L318 310 L35 330 Z"
        fill="#101B3C"
        opacity="0.8"
      />

      {/* Exam paper */}
      <g transform="rotate(-3 160 175)" filter="url(#paperShadow)">
        <path d="M18 28 L295 22 L307 305 L22 315 Z" fill="#FFFFFF" />

        <g fill="#172033" fontFamily="monospace">
          <text x="38" y="58" fontSize="9" fontWeight="bold">
            ANSWER SHEET
          </text>
          <text x="215" y="58" fontSize="9" fontWeight="bold">
            JavaScript
          </text>
        </g>

        <path d="M37 70 L274 70" stroke="#172033" strokeWidth="1.5" />

        {/* Question 1 */}
        <g fill="#172033" fontFamily="monospace" fontSize="10">
          <text x="38" y="91">01. typeof []</text>
        </g>

        <g stroke="#172033" strokeWidth="1.2">
          <circle cx="48" cy="113" r="9" fill="white" />
          <circle cx="83" cy="113" r="9" fill="#172033" />
          <circle cx="118" cy="113" r="9" fill="white" />
          <circle cx="153" cy="113" r="9" fill="white" />
        </g>

        <g fontSize="9" fontFamily="monospace" textAnchor="middle">
          <text x="48" y="116" fill="#172033">A</text>
          <text x="83" y="116" fill="white">B</text>
          <text x="118" y="116" fill="#172033">C</text>
          <text x="153" y="116" fill="#172033">D</text>
        </g>

        {/* Question 2 */}
        <g fill="#172033" fontFamily="monospace" fontSize="10">
          <text x="38" y="150">02. 2 + &quot;2&quot;</text>
        </g>

        <g stroke="#172033" strokeWidth="1.2">
          <circle cx="48" cy="172" r="9" fill="white" />
          <circle cx="83" cy="172" r="9" fill="white" />
          <circle cx="118" cy="172" r="9" fill="#172033" />
          <circle cx="153" cy="172" r="9" fill="white" />
        </g>

        <g fontSize="9" fontFamily="monospace" textAnchor="middle">
          <text x="48" y="175" fill="#172033">A</text>
          <text x="83" y="175" fill="#172033">B</text>
          <text x="118" y="175" fill="white">C</text>
          <text x="153" y="175" fill="#172033">D</text>
        </g>

        {/* Question 3 */}
        <g fill="#172033" fontFamily="monospace" fontSize="10">
          <text x="38" y="209">03. [1, 2, 3].length</text>
        </g>

        <g stroke="#172033" strokeWidth="1.2">
          <circle cx="48" cy="231" r="9" fill="#172033" />
          <circle cx="83" cy="231" r="9" fill="white" />
          <circle cx="118" cy="231" r="9" fill="white" />
          <circle cx="153" cy="231" r="9" fill="white" />
        </g>

        <g fontSize="9" fontFamily="monospace" textAnchor="middle">
          <text x="48" y="234" fill="white">A</text>
          <text x="83" y="234" fill="#172033">B</text>
          <text x="118" y="234" fill="#172033">C</text>
          <text x="153" y="234" fill="#172033">D</text>
        </g>

        {/* Great stamp */}
        <g transform="rotate(-10 235 280)">
          <ellipse
            cx="235"
            cy="280"
            rx="39"
            ry="19"
            fill="none"
            stroke="#F22645"
            strokeWidth="2"
          />
          <text
            x="235"
            y="285"
            textAnchor="middle"
            fontSize="15"
            fontStyle="italic"
            fontFamily="cursive"
            fill="#F22645"
          >
            great!
          </text>
        </g>
      </g>

      {/* Yellow tracks note */}
      <g transform="rotate(7 370 75)">
        <path d="M307 20 L420 25 L414 145 L300 138 Z" fill="#101B3C" />
        <path d="M303 14 L416 20 L410 137 L296 130 Z" fill="#FFD943" />

        <g
          fill="#172033"
          fontFamily="cursive"
          fontSize="15"
          fontStyle="italic"
        >
          <text x="320" y="48">tracks:</text>
          <text x="317" y="76">→ Frontend</text>
          <text x="317" y="99">→ Backend</text>
          <text x="317" y="122">→ Mobile</text>
        </g>
      </g>

      {/* Stopwatch top button */}
      <rect x="356" y="166" width="18" height="19" fill="#172033" />
      <rect x="359" y="169" width="12" height="15" fill="#FFD943" />

      {/* Stopwatch side button */}
      <path d="M408 193 L422 199 L417 211 L405 207 Z" fill="#172033" />

      {/* Stopwatch shadow */}
      <circle cx="372" cy="242" r="57" fill="#101B3C" />

      {/* Stopwatch body */}
      <circle
        cx="369"
        cy="237"
        r="53"
        fill="white"
        stroke="#172033"
        strokeWidth="4"
      />

      {/* Stopwatch colored section */}
      <path
        d="M369 237 L369 184 A53 53 0 0 1 418 222 Z"
        fill="#FF8068"
      />

      {/* Clock marks */}
      <g stroke="#172033" strokeWidth="2" strokeLinecap="round">
        <path d="M369 190 V197" />
        <path d="M416 237 H409" />
        <path d="M322 237 H329" />
      </g>

      {/* Clock hand */}
      <path
        d="M369 237 L369 207"
        stroke="#172033"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="369" cy="237" r="5" fill="#172033" />

      {/* Pencil shadow */}
      <path
        d="M165 347 L370 285 L382 305 L177 365 Z"
        fill="#101B3C"
      />

      {/* Pencil */}
      <g transform="rotate(-15 275 320)">
        <path
          d="M165 307 L365 307 L365 328 L165 328 Z"
          fill="#FFD943"
          stroke="#172033"
          strokeWidth="2.5"
        />
        <path
          d="M365 307 L388 307 Q395 317 388 328 L365 328 Z"
          fill="#FF8068"
          stroke="#172033"
          strokeWidth="2.5"
        />
        <path
          d="M165 307 L145 317.5 L165 328 Z"
          fill="#F4D19B"
          stroke="#172033"
          strokeWidth="2.5"
        />
        <path d="M145 317.5 L151 317.5 L165 307 Z" fill="#172033" />
        <path d="M165 307 L165 328" stroke="#172033" strokeWidth="2" />
      </g>
    </svg>
  );
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-[44.5%_55.5%]">
      {/* Left Side */}
      <section
        className="flex min-h-screen flex-col px-6 py-8 sm:px-9 lg:px-[7%]"
        style={{
          backgroundColor: "#2049C7",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="flex size-7 items-center justify-center rounded-sm bg-[#FFD84A] text-sm font-bold text-[#172033]">
            &lt;/&gt;
          </div>

          <span className="text-sm font-semibold text-white">Exam App</span>
        </div>

        {/* Introduction */}
        <div className="mt-8">
          <h1 className="max-w-[430px] text-[32px] font-bold leading-[1.15] tracking-tight text-white sm:text-[38px]">
            Empower your learning journey with our{" "}
            <span className="bg-[#FFD84A] px-1 text-[#172033]">
              smart exam
            </span>{" "}
            platform.
          </h1>
        </div>

        {/* Main Illustration */}
        <div className="mt-5 flex w-full justify-center">
          <ExamIllustration />
        </div>

        {/* Feature Cards */}
        <div className="mt-auto grid grid-cols-3 gap-2 pt-5 sm:gap-3">
          {features.map((feature) => (
            <div key={feature.title} className="min-w-0 bg-white">
              <div
                className="h-[7px] w-full"
                style={{ backgroundColor: feature.color }}
              />

              <div className="px-2 py-3 sm:px-3 sm:py-4">
                <h2 className="text-[11px] font-bold leading-tight text-[#172033] sm:text-sm">
                  {feature.title}
                </h2>

                <p className="mt-2 text-[9px] leading-[1.5] text-[#374151] sm:text-[11px]">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Right Side */}
      <section className="flex min-h-screen items-center justify-center bg-[#F5F6FC] px-6 py-14 sm:px-10">
        {/* Paper Card */}
        <div className="relative w-full max-w-[390px] border border-[#172033] bg-white px-7 py-10 shadow-[10px_10px_0px_#172033] sm:px-8 sm:py-11">
          {/* Yellow Tape */}
          <div className="absolute -top-[13px] left-1/2 h-[27px] w-[105px] -translate-x-1/2 -rotate-[4deg] bg-[#FFD84A]" />

          {children}
        </div>
      </section>
    </main>
  );
}
