import React from 'react';
import { CheckCircle2, UserCheck } from 'lucide-react';

const DEFAULT_STEPS = [
  {
    number: '01',
    phase: 'Intake',
    title: 'Submit the Requirments',
    description: 'Provide the input needed for task completion in the form below.',
    meta: 'Automated • Capture',
    highlight: 'start',
  },
  {
    number: '02',
    phase: 'Processing',
    title: 'Assignment & Review',
    description: 'Inputs are normalized, cross-referenced, and mapped to agents for polling.',
    meta: 'Worker Queue',
    highlight: 'default',
  },
  {
    number: '03',
    phase: 'Verification & Payment',
    title: 'Agent Outreach',
    description: 'The assigend agent will reach out via eamil with a summary of the task and a payment link.',
    meta: 'Outbound • Response',
    highlight: 'default',
  },
  {
    number: '04',
    phase: 'Complete',
    title: 'Output Recieved',
    description: 'Upon payment agent will complete the task and provide the output via email (typically a download link).',
    meta: 'Outbound • Complete',
    highlight: 'end',
  },
];

export default function OperationalFlow({
  eyebrow = 'Task Architecture',
  heading = 'Operational Execution Flow',
  steps = DEFAULT_STEPS,
  needs = [],
  extras = []
}) {
  return (
    <section className="w-full bg-background text-white font-sans py-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-14">
          <span className="text-xs font-black uppercase tracking-widest text-primary">
            {eyebrow}
          </span>
          <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight mt-2">
            {heading}
          </h2>
        </div>

        {/* Flowchart Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 relative">
          {steps.map((step, index) => {
            const isFirst = index === 0;
            const isLast = index === steps.length - 1;

            const badgeStyles =
              step.highlight === 'start'
                ? 'bg-primary text-background shadow-lg shadow-primary/25'
                : step.highlight === 'end'
                ? 'bg-emerald-400 text-background shadow-lg shadow-emerald-400/20'
                : 'bg-surface border-2 border-border text-primary';

            const cardBorderStyles =
              step.highlight === 'start'
                ? 'border-primary/60'
                : step.highlight === 'end'
                ? 'border-emerald-400/50'
                : 'border-border';

            return (
              <div
                key={step.number}
                className="relative flex flex-col pl-12 lg:pl-0"
              >
                {/* Mobile Vertical Rail */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className="lg:hidden absolute left-[1.125rem] top-11 bottom-[-2rem] w-1 bg-border"
                  />
                )}

                {/* Desktop Horizontal Track */}
                {!isLast && (
                  <div
                    aria-hidden="true"
                    className={`hidden lg:block absolute top-8 left-16 right-[-2rem] h-1.5 ${
                      isFirst
                        ? 'bg-gradient-to-r from-primary to-border'
                        : 'bg-border'
                    }`}
                  />
                )}

                {/* Bold Step Number Badge */}
                <div
                  className={`absolute left-0 top-0 lg:relative z-10 w-10 h-10 lg:w-16 lg:h-16 rounded-xl lg:rounded-2xl font-black text-base lg:text-2xl flex items-center justify-center ${badgeStyles}`}
                >
                  {step.number}
                </div>

                {/* Step Content Card */}
                <div
                  className={`lg:mt-6 p-6 rounded-2xl bg-surface border-2 flex-1 flex flex-col justify-between ${cardBorderStyles}`}
                >
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-primary">
                      {step.phase}
                    </span>
                    <h3 className="text-xl font-bold text-white mt-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-slate-400 mt-2.5 leading-relaxed">
                      {step.description}
                    </p>
                    {/* Needs */}
                    {(isFirst && needs.length > 0) && (
                        <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-3">
                            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
                                Input Needed
                            </h2>
                            <ul className="space-y-2">
                                {needs.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                                        <span>{item}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                  </div>
                  <div className="mt-6 pt-4 border-t border-border flex items-center justify-between text-xs font-semibold text-slate-400">
                    <span>{step.meta}</span>
                    {!isLast && (
                      <span
                        aria-hidden="true"
                        className="hidden lg:inline text-primary font-bold text-sm"
                      >
                        →
                      </span>
                    )}
                    {(isLast && extras.length > 0) && (
                      <section className="p-6 rounded-lg border border-sky-500/30 bg-sky-500/5 space-y-3">
                            <ul className="space-y-2">
                                {extras.map((item, idx) => (
                                    <li key={idx} className="flex items-start gap-2.5 text-sm text-slate-200">
                                        <span className="inline-flex items-center gap-1.5">
                                            <UserCheck className="w-3.5 h-3.5 text-sky-400" />
                                            {item}
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
