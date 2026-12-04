import { useContext, useState, type MouseEvent } from "react";
import { ArrowDown, ArrowUpRight, Github, Linkedin, Mail, Menu, Moon, Sun, X } from "lucide-react";
import { PORTFOLIO_DATA } from "../data/portfolio";
import { PendulumThemeContext } from "../pendulum/PendulumThemeContext";
import "./portfolio-landing.css";

const personal = PORTFOLIO_DATA.personal;
const featuredProjects = PORTFOLIO_DATA.projects;
const primaryAreaDescriptions = [
  "Grounded retrieval workflows for working with documents and knowledge.",
  "Applied language models and assistants built around practical tasks.",
  "Machine-learning systems and tools that turn analysis into usable outcomes.",
];

const navigation = [
  { id: "home", label: "Home" },
  { id: "about", label: "About" },
  { id: "work", label: "Work" },
  { id: "expertise", label: "Expertise" },
  { id: "contact", label: "Contact" },
];

function SectionHeading({
  index,
  label,
  title,
  intro,
}: {
  index: string;
  label: string;
  title: string;
  intro?: string;
}) {
  return (
    <header className="site-section-heading">
      <span className="site-section-index">{index}</span>
      <div>
        <p className="site-eyebrow">{label}</p>
        <h2>{title}</h2>
        {intro ? <p className="site-section-intro">{intro}</p> : null}
      </div>
    </header>
  );
}

export default function PortfolioLanding({
  contentOnly = false,
  onEnterPortfolio,
}: {
  contentOnly?: boolean;
  onEnterPortfolio?: () => void;
}) {
  const [isDay, setIsDay] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pendulumTheme = useContext(PendulumThemeContext);
  const firstExperience = PORTFOLIO_DATA.experience[0];
  const education = PORTFOLIO_DATA.education[0];
  const themeIsDay = contentOnly ? Boolean(pendulumTheme?.isDay) : isDay;

  const closeMenu = () => setMenuOpen(false);
  const enterPortfolio = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!onEnterPortfolio) return;
    event.preventDefault();
    onEnterPortfolio();
  };
  const toggleTheme = () => {
    if (contentOnly && pendulumTheme) {
      pendulumTheme.toggleTheme();
    } else {
      setIsDay((day) => !day);
    }
  };

  return (
    <div className={`portfolio-site ${contentOnly ? "portfolio-site--content-only" : isDay ? "portfolio-site--day" : "portfolio-site--night"}`}>
      <a className="site-skip-link" href="#main">Skip to content</a>

      <header className="site-nav">
        <a className="site-brand" href="#home" onClick={closeMenu} aria-label="Abinash Swain, home">
          <span className="site-brand-mark">AS</span>
          <span>Abinash Swain</span>
        </a>

        <nav className="site-nav-links" aria-label="Main navigation">
          {navigation.map((item) => (
            <a key={item.id} href={`#${item.id}`}>{item.label}</a>
          ))}
        </nav>

        <div className="site-nav-actions">
          <button
            className="site-theme-toggle"
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${themeIsDay ? "night" : "day"} theme`}
          >
            {themeIsDay ? <Moon size={16} aria-hidden="true" /> : <Sun size={16} aria-hidden="true" />}
            <span>{themeIsDay ? "Day" : "Night"}</span>
          </button>
          <a className="site-nav-cta" href="#about" onClick={enterPortfolio}>Enter portfolio <ArrowUpRight size={15} /></a>
          <button
            className="site-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="site-mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {menuOpen ? (
        <nav className="site-mobile-menu" id="site-mobile-menu" aria-label="Mobile navigation">
          <p className="site-eyebrow">Navigate</p>
          {navigation.map((item, index) => (
            <a key={item.id} href={`#${item.id}`} onClick={closeMenu}>
              <span>{String(index + 1).padStart(2, "0")}</span>{item.label}
            </a>
          ))}
          <a
            className="site-mobile-cta"
            href="#about"
            onClick={(event) => {
              closeMenu();
              enterPortfolio(event);
            }}
          >
            Enter portfolio <ArrowUpRight size={16} />
          </a>
        </nav>
      ) : null}

      <main id="main">
        <section className="site-hero site-shell" id="home">
          <div className="site-hero-copy">
            <p className="site-hero-kicker"><span /> {personal.title}</p>
            <h1>{personal.name}</h1>
            <p className="site-hero-lead">{personal.headline}</p>
            <p className="site-hero-description">{personal.bio}</p>
            <div className="site-hero-actions">
              <a className="site-button site-button--solid" href="#about" onClick={enterPortfolio}>Enter portfolio <ArrowDown size={16} /></a>
              <a className="site-button site-button--quiet" href="/Abinash-Swain-Resume.pdf" target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15} /></a>
            </div>
            <div className="site-social-links" aria-label="Social links">
              <a href={personal.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
              <a href={personal.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>
              <a href={`mailto:${personal.email}`}><Mail size={16} /> Email</a>
            </div>
            <p className="site-open-note"><span /> {personal.status}</p>
          </div>

          <aside className="site-facts" aria-label="Profile at a glance">
            <p className="site-eyebrow">Profile at a glance</p>
            <dl>
              <div><dt>Based in</dt><dd>{personal.location}</dd></div>
              <div><dt>Studying</dt><dd>{personal.degree}<small>{personal.college}</small></dd></div>
              <div><dt>Experience</dt><dd>{firstExperience.role}<small>{firstExperience.company} · {firstExperience.period}</small></dd></div>
              <div><dt>Focus</dt><dd>{personal.primaryAreas.slice(3, 5).join(", ")}</dd></div>
            </dl>
          </aside>
          <a className="site-scroll-cue" href="#about"><span>Scroll to explore</span><ArrowDown size={15} /></a>
        </section>

        <section className="site-intro site-shell" id="home">
          <div className="site-intro-copy">
            <p className="site-eyebrow">{personal.title}</p>
            <h1>{personal.name}</h1>
            <p className="site-intro-lead">{personal.headline}</p>
            <p className="site-intro-description">{personal.bio}</p>
            <div className="site-hero-actions">
              <a className="site-button site-button--solid" href="#work">Explore selected work <ArrowDown size={16} /></a>
              <a className="site-button site-button--quiet" href="/Abinash-Swain-Resume.pdf" target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15} /></a>
            </div>
            <div className="site-social-links" aria-label="Social links">
              <a href={personal.github} target="_blank" rel="noreferrer"><Github size={16} /> GitHub</a>
              <a href={personal.linkedin} target="_blank" rel="noreferrer"><Linkedin size={16} /> LinkedIn</a>
              <a href={`mailto:${personal.email}`}><Mail size={16} /> Email</a>
            </div>
            <p className="site-open-note"><span /> {personal.status}</p>
          </div>
        </section>

        <section className="site-profile-strip site-shell" aria-label="Profile at a glance">
          <p className="site-eyebrow">Profile at a glance</p>
          <dl>
            <div><dt>Based in</dt><dd>{personal.location}</dd></div>
            <div><dt>Studying</dt><dd>{personal.degree}<small>{personal.college}</small></dd></div>
            <div><dt>Experience</dt><dd>{firstExperience.role}<small>{firstExperience.company} · {firstExperience.period}</small></dd></div>
            <div><dt>Focus</dt><dd>{personal.primaryAreas.slice(3, 5).join(", ")}</dd></div>
          </dl>
        </section>

        <section className="site-section site-shell" id="about">
          <SectionHeading index="01" label="About" title="A little about my work" />
          <div className="site-about-layout">
            <div className="site-about-copy">
              <p>{personal.bio}</p>
              <p>{personal.positioning}</p>
            </div>
            <dl className="site-about-facts">
              <div><dt>Degree</dt><dd>{education.degree} — {education.specialization}</dd></div>
              <div><dt>University</dt><dd>{education.institution}</dd></div>
              {education.cgpa ? <div><dt>CGPA</dt><dd>{education.cgpa}</dd></div> : null}
              <div><dt>Based in</dt><dd>{personal.location}</dd></div>
            </dl>
          </div>
        </section>

        <section className="site-section site-shell" id="expertise">
          <SectionHeading
            index="02"
            label="Expertise"
            title="What I work on"
            intro="From learning systems and retrieval to the tools and analysis around them."
          />
          <div className="site-capability-list">
            {personal.primaryAreas.slice(0, 3).map((area, index) => (
              <div className="site-capability-row" key={area}>
                <span className="site-row-index">{String(index + 1).padStart(2, "0")}</span>
                <h3>{area}</h3>
                <p>{primaryAreaDescriptions[index]}</p>
              </div>
            ))}
          </div>
          <div className="site-expertise-subsection">
            <p className="site-eyebrow">ML & data</p>
            <h3 className="site-subsection-title">From data preparation to useful models</h3>
            <div className="site-ml-list">
              <div className="site-ml-row">
                <h4>Machine learning</h4>
                <p>Data preparation, feature engineering, model training, and evaluation across predictive workflows.</p>
              </div>
              <div className="site-ml-row">
                <h4>Data analytics</h4>
                <p>Python, SQL, Pandas, NumPy, exploratory analysis, and visualization for actionable insights.</p>
              </div>
            </div>
          </div>
          <div className="site-expertise-subsection">
            <p className="site-eyebrow">Stack</p>
            <h3 className="site-subsection-title">Tools and technologies</h3>
            <div className="site-skills-list">
              {PORTFOLIO_DATA.skillsCategorized
                .filter((group) => group.category !== "Full-Stack AI")
                .map((group, index) => (
                <div className="site-skill-row" key={group.category}>
                  <span className="site-row-index">{String(index + 1).padStart(2, "0")}</span>
                  <h3>{group.category}</h3>
                  <p>{group.skills.map((skill) => skill.name).join(" · ")}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="site-expertise-subsection">
            <p className="site-eyebrow">Process</p>
            <h3 className="site-subsection-title">How I approach a project</h3>
            <div className="site-process-list">
              {[
                ["01", "Understand", "Define the problem, available data, and the outcome a solution needs to support."],
                ["02", "Prepare", "Build dependable data and retrieval foundations before choosing a model."],
                ["03", "Build", "Connect models, tools, and interfaces into a working application."],
                ["04", "Evaluate", "Check predictive quality, retrieval relevance, and grounded outputs."],
                ["05", "Deliver", "Package the result as a practical application, tool, or workflow."],
              ].map(([number, title, description]) => (
                <div className="site-process-row" key={number}>
                  <span className="site-row-index">{number}</span>
                  <h4>{title}</h4>
                  <p>{description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="site-section site-shell" id="work">
          <SectionHeading
            index="03"
            label="Selected work"
            title="Projects built around real problems"
            intro="A selection of work from my portfolio, with the tools and systems behind each project."
          />
          <div className="site-project-list">
            {featuredProjects.map((project, index) => (
              <article className="site-project" key={project.id}>
                <span className="site-row-index">{String(index + 1).padStart(2, "0")}</span>
                <div className="site-project-main">
                  <p className="site-eyebrow">{project.category}</p>
                  <h3>{project.title}</h3>
                  <p className="site-project-description">{project.description}</p>
                  {project.results ? <p className="site-project-result">{project.results}</p> : null}
                  <p className="site-project-stack">{project.technologies.join(" · ")}</p>
                </div>
                <div className="site-project-links">
                  <a href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section site-shell" id="experience">
          <SectionHeading index="04" label="Experience" title="Learning by building" />
          <div className="site-timeline">
            {PORTFOLIO_DATA.experience.map((item) => (
              <article className="site-timeline-row" key={item.id}>
                <p className="site-timeline-date">{item.period}<small>{item.location}</small></p>
                <div>
                  <h3>{item.role}</h3>
                  <p className="site-timeline-org">{item.company}</p>
                  <ul>{item.responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}</ul>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section site-shell" id="certifications">
          <SectionHeading index="05" label="Credentials" title="Certifications & learning" />
          <div className="site-credentials-list">
            {PORTFOLIO_DATA.certifications.map((certification, index) => (
              <article className="site-credential-row" key={certification.id}>
                <span className="site-row-index">{String(index + 1).padStart(2, "0")}</span>
                <div>
                  <p className="site-eyebrow">{certification.issuer} · {certification.date}</p>
                  <h3>{certification.title}</h3>
                  {certification.description ? <p>{certification.description}</p> : null}
                  {certification.credentialId ? <small>Credential {certification.credentialId}</small> : null}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="site-section site-contact site-shell" id="contact">
          <SectionHeading
            index="06"
            label="Contact"
            title="Let’s make something useful."
            intro="For AI/ML projects, technical opportunities, and thoughtful collaborations, reach out."
          />
          <a className="site-contact-email" href={`mailto:${personal.email}`}>{personal.email}<ArrowUpRight size={20} /></a>
          <div className="site-contact-links">
            <a href={personal.linkedin} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={15} /></a>
            <a href={personal.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={15} /></a>
            <a href="/Abinash-Swain-Resume.pdf" target="_blank" rel="noreferrer">Résumé <ArrowUpRight size={15} /></a>
          </div>
        </section>
      </main>

      <footer className="site-footer site-shell">
        <a className="site-brand" href="#home"><span className="site-brand-mark">AS</span><span>Abinash Swain</span></a>
        <p>{personal.role} · {personal.primaryAreas.slice(0, 3).join(" · ")}</p>
        <span>© {new Date().getFullYear()} Abinash Swain</span>
      </footer>
    </div>
  );
}
