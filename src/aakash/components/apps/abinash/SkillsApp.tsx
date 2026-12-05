import React, { useState } from 'react';
import { Cpu } from 'lucide-react';
import { AppHeader } from '../../ui/AppHeader';
import { PORTFOLIO_DATA } from '../../../data/portfolio';
import { useOSStore } from '../../../store/useOSStore';
import { mac, SidebarLabel, SidebarRow, SearchField } from '../../ui/MacKit';

const LEVEL_WORDS = ['', 'Familiar', 'Working', 'Proficient', 'Strong', 'Expert'];

/** Skills — a source list of domains on the left, a proficiency table on the right. */
export const SkillsApp: React.FC = () => {
  const { theme } = useOSStore();
  const isDark = theme === 'dark';
  const categories = PORTFOLIO_DATA.skillsCategorized;

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();

  const groups = categories
    .filter((group) => activeCategory === 'all' || group.category === activeCategory)
    .map((group) => {
      if (!q) return group;
      if (group.category.toLowerCase().includes(q)) return group;
      return { ...group, skills: group.skills.filter((skill) => skill.name.toLowerCase().includes(q)) };
    })
    .filter((group) => group.skills.length > 0);

  const total = categories.reduce((sum, group) => sum + group.skills.length, 0);
  const shown = groups.reduce((sum, group) => sum + group.skills.length, 0);

  return (
    <div className={`mac-app flex min-h-0 w-full flex-1 flex-col overflow-hidden ${mac.page(isDark)}`}>
      <AppHeader
        title="Skills"
        subtitle={`${shown} of ${total} competencies`}
        rightAction={<SearchField isDark={isDark} value={query} onChange={setQuery} placeholder="Search" width="w-36" />}
      />

      <div className="flex min-h-0 flex-1">
        <aside className={`flex w-[196px] shrink-0 flex-col overflow-y-auto no-scrollbar border-r pb-2 ${mac.hair(isDark)} ${mac.side(isDark)}`}>
          <SidebarLabel>Domains</SidebarLabel>
          <SidebarRow
            isDark={isDark}
            active={activeCategory === 'all'}
            onClick={() => setActiveCategory('all')}
            icon={<Cpu className="h-3.5 w-3.5" />}
            count={total}
          >
            All Domains
          </SidebarRow>
          {categories.map((group) => (
            <SidebarRow
              key={group.category}
              isDark={isDark}
              active={activeCategory === group.category}
              onClick={() => setActiveCategory(group.category)}
              count={group.skills.length}
            >
              {group.category}
            </SidebarRow>
          ))}
        </aside>

        <section className="flex min-w-0 flex-1 flex-col overflow-y-auto no-scrollbar">
          {groups.length === 0 && (
            <p className={`px-4 py-6 text-[11.5px] ${mac.dim(isDark)}`}>No skills match “{query}”.</p>
          )}

          {groups.map((group) => (
            <div key={group.category}>
              <div className={`sticky top-0 z-10 flex h-7 items-center border-b px-4 text-[10.5px] font-medium backdrop-blur-xl ${mac.hair(isDark)} ${isDark ? 'bg-[#1e1e20]/85 text-neutral-400' : 'bg-[#f4f4f6]/85 text-neutral-500'}`}>
                {group.category}
                <span className="ml-auto tabular-nums">{group.skills.length}</span>
              </div>

              {group.skills.map((skill) => (
                <div
                  key={skill.name}
                  className={`grid grid-cols-[1fr_96px_56px] items-center gap-3 border-b px-4 py-[7px] text-[12px] ${mac.hair(isDark)}`}
                >
                  <span className={`flex items-center gap-1.5 truncate ${mac.text(isDark)}`}>
                    {skill.highlight && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0A84FF]" />}
                    {skill.name}
                  </span>

                  <span className={`h-[5px] w-full overflow-hidden rounded-full ${isDark ? 'bg-white/[0.10]' : 'bg-black/[0.08]'}`}>
                    <span
                      className="block h-full rounded-full bg-[#0A84FF]"
                      style={{ width: `${(skill.level / 5) * 100}%` }}
                    />
                  </span>

                  <span className={`text-right text-[10.5px] tabular-nums ${mac.dim(isDark)}`}>
                    {LEVEL_WORDS[skill.level] ?? `${skill.level}/5`}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </section>
      </div>

      <div className={`flex h-[22px] shrink-0 items-center border-t px-3 text-[10.5px] ${mac.hair(isDark)} ${mac.chrome(isDark)} ${mac.dim(isDark)}`}>
        {shown} skills · {groups.length} domains
      </div>
    </div>
  );
};
