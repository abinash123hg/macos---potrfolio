import React, { useState } from 'react';
import { Building2, MapPin, Calendar } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac, ListRow, DocSection } from '../../ui/MacKit';

/** Experience — source list of roles on the left, the posting on the right. */
export const ExperienceApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';
  const items = PORTFOLIO_DATA.experience;
  const [selectedId, setSelectedId] = useState<string | null>(items[0]?.id ?? null);
  const active = items.find((item) => item.id === selectedId) ?? items[0] ?? null;

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader title="Experience" subtitle={`${items.length} roles`} />

      <div className="flex min-h-0 flex-1">
        <aside className={`flex w-[224px] shrink-0 flex-col overflow-y-auto no-scrollbar border-r ${mac.hair(isDark)} ${mac.side(isDark)}`}>
          <div className={`flex h-7 shrink-0 items-center border-b px-3 text-[10.5px] font-medium ${mac.hair(isDark)} ${mac.dim(isDark)}`}>
            Positions
            <span className="ml-auto tabular-nums">{items.length}</span>
          </div>
          {items.map((item, index) => (
            <ListRow
              key={item.id}
              isDark={isDark}
              active={active?.id === item.id}
              onClick={() => setSelectedId(item.id)}
              thumbClass="h-7 w-7"
              thumb={undefined}
              title={item.company}
              subtitle={item.role}
              trailing={index === 0 ? <span className="text-[10px] text-[#30d158]">●</span> : undefined}
            />
          ))}
        </aside>

        {active ? (
          <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
            <div className={`border-b px-5 pb-3 pt-4 ${mac.hair(isDark)}`}>
              <div className="flex items-center gap-2">
                <Building2 className={`h-4 w-4 ${mac.dim(isDark)}`} />
                <h2 className={`text-[15px] font-semibold leading-tight ${mac.text(isDark)}`}>{active.company}</h2>
              </div>
              <p className={`mt-0.5 text-[12px] ${mac.text(isDark)}`}>{active.role}</p>
              <div className={`mt-1 flex flex-wrap items-center gap-x-3 text-[11px] ${mac.dim(isDark)}`}>
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {active.period}
                </span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3 w-3" />
                  {active.location}
                </span>
              </div>
            </div>

            <div className="space-y-5 px-5 py-4">
              <DocSection isDark={isDark} label="Key contributions">
                <ul className="space-y-1.5">
                  {active.responsibilities.map((item, index) => (
                    <li key={index} className={`flex gap-2 text-[11.5px] leading-relaxed ${mac.text(isDark)}`}>
                      <span className={`mt-[6px] h-1 w-1 shrink-0 rounded-full ${isDark ? 'bg-neutral-500' : 'bg-neutral-400'}`} />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </DocSection>

              {active.skills.length > 0 && (
                <DocSection isDark={isDark} label="Stack">
                  <p className={`text-[11.5px] leading-relaxed ${mac.dim(isDark)}`}>{active.skills.join(' · ')}</p>
                </DocSection>
              )}
            </div>
          </section>
        ) : (
          <div className={`flex flex-1 items-center justify-center text-[11.5px] ${mac.dim(isDark)}`}>
            Select a position
          </div>
        )}
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {items.length} positions
      </div>
    </div>
  );
};
