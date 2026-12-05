import React from 'react';
import { GraduationCap, MapPin, Calendar } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac } from '../../ui/MacKit';

/** Education reads like a document section rather than a stack of cards. */
export const EducationApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader title="Education" subtitle={`${PORTFOLIO_DATA.education.length} institutions`} />

      <div className="flex-1 overflow-y-auto no-scrollbar">
        <div className="mx-auto w-full max-w-[640px] px-6 py-5">
          <h2 className={`text-[15px] font-semibold ${mac.text(isDark)}`}>Academic Background</h2>
          <p className={`mt-0.5 text-[11.5px] ${mac.dim(isDark)}`}>
            Degrees, institutions and coursework, newest first.
          </p>

          <div className="mt-4">
            {PORTFOLIO_DATA.education.map((edu, index) => (
              <div key={edu.id} className={`flex items-start gap-3 border-t py-3.5 ${mac.hair(isDark)}`}>
                <GraduationCap className={`mt-0.5 h-4 w-4 shrink-0 ${index === 0 ? 'text-[#0A84FF]' : mac.dim(isDark)}`} />

                <div className="min-w-0 flex-1">
                  <h3 className={`text-[13px] font-semibold leading-snug ${mac.text(isDark)}`}>{edu.degree}</h3>
                  <p className={`text-[12px] ${mac.text(isDark)}`}>{edu.institution}</p>
                  {edu.specialization && (
                    <p className={`mt-0.5 text-[11.5px] ${mac.dim(isDark)}`}>Specialization · {edu.specialization}</p>
                  )}
                  <div className={`mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[11px] ${mac.dim(isDark)}`}>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {edu.period}
                    </span>
                    {edu.location && (
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {edu.location}
                      </span>
                    )}
                  </div>
                  {edu.focus && (
                    <p className={`mt-1.5 text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>
                      <span className={mac.text(isDark)}>Focus: </span>
                      {edu.focus}
                    </p>
                  )}
                </div>

                {edu.cgpa && (
                  <div className="shrink-0 text-right">
                    <span className={`block text-[10px] uppercase tracking-wide ${mac.dim(isDark)}`}>CGPA</span>
                    <span className={`block text-[12px] font-medium tabular-nums ${mac.text(isDark)}`}>{edu.cgpa}</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {PORTFOLIO_DATA.education.length} items
      </div>
    </div>
  );
};
