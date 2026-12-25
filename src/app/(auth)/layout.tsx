
import type { ReactNode } from "react";

interface AuthLayoutProps {
  children: ReactNode;
}

const features = [
  {
    number: "01",
    title: "Tailored Diplomas",
    description:
      "Choose from specialized tracks like Frontend, Backend, and Mobile Development.",
  },
  {
    number: "02",
    title: "Focused Exams",
    description:
      "Access topic-specific tests including HTML, CSS, JavaScript, and more.",
  },
  {
    number: "03",
    title: "Smart Multi-Step Forms",
    description:
      "Complete your registration through a simple and organized process.",
  },
];

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <main className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
      {/* Left Side */}
      <section className="flex min-h-screen flex-col bg-[#EAF2FF] px-7 py-8 sm:px-12 lg:px-14 xl:px-20">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex size-8 items-center justify-center rounded-md bg-[#2049C7] text-sm font-bold text-white">
            &lt;/&gt;
          </div>

          <span className="text-sm font-bold tracking-wide text-[#172033]">
            Exam App
          </span>
        </div>

        {/* Introduction */}
        <div className="mt-16 max-w-[440px]">
          <h1 className="text-3xl font-bold leading-tight tracking-tight text-[#172033] sm:text-4xl">
            Empower your learning journey with our{" "}
            <span className="text-[#2049C7]">smart exam</span> platform.
          </h1>

          <p className="mt-4 max-w-[370px] text-sm leading-7 text-[#64748B]">
            Everything you need to learn, practice, and track your progress in
            one place.
          </p>
        </div>

        {/* Features */}
        <div className="mt-12 flex max-w-[440px] flex-col gap-7">
          {features.map((feature) => (
            <div key={feature.number} className="flex gap-4">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-white text-xs font-bold text-[#2049C7] shadow-sm">
                {feature.number}
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#172033]">
                  {feature.title}
                </h2>

                <p className="mt-1 text-xs leading-6 text-[#64748B]">
                  {feature.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-auto pt-12">
          <div className="h-px w-full max-w-[440px] bg-[#C9D9F2]" />

          <p className="mt-4 text-[11px] text-[#64748B]">
            Learn smarter. Practice better. Achieve more.
          </p>
        </div>
      </section>

      {/* Right Side */}
      <section className="flex min-h-screen items-center justify-center bg-white px-6 py-14 sm:px-10 lg:px-12">
        <div className="w-full max-w-[410px]">
          {children}
        </div>
      </section>
    </main>
  );
}
