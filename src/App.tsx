import { useEffect, useState } from 'react';
import { Projects } from './components/Projects';
import { RequestStack } from './components/RequestStack';
import { Skills } from './components/Skills';
import { about, contactText, experiences, facts, navItems, profile } from './data/portfolio';

/** Marks each `data-reveal` element the first time it scrolls into view. index.css animates it. */
const useReveal = () => {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { isIntersecting, target } of entries) {
          if (!isIntersecting) continue;
          (target as HTMLElement).dataset.reveal = 'shown';
          observer.unobserve(target);
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    );
    document.querySelectorAll('[data-reveal]').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);
};

const CopyEmail = () => {
  const [label, setLabel] = useState('Copy email');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setLabel('Email copied');
    } catch {
      setLabel("Couldn't copy");
    }
    window.setTimeout(() => setLabel('Copy email'), 2500);
  };
  return (
    <button type="button" className="button solid" onClick={copy}>
      <span aria-live="polite">{label}</span>
    </button>
  );
};

export const NotFound = () => (
  <main className="not-found">
    <h1>404. This request didn’t reach anything.</h1>
    <a className="button solid" href="/">
      Go to the homepage
    </a>
  </main>
);

export const Home = () => {
  useReveal();
  return (
    <>
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <header className="wrap site-header">
        <a href="#top">{profile.name}</a>
        <nav aria-label="Main">
          {navItems.map(({ href, label }) => (
            <a key={href} href={href}>
              {label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="wrap hero">
          <h1>
            <span className="sr-only">{profile.name}. </span>
            {profile.headline}
          </h1>
          <div className="hero-text">
            <p>
              <strong>
                {profile.name}, {profile.role}.
              </strong>{' '}
              {profile.intro}
            </p>
            <div className="buttons">
              <a className="button solid" href="#projects">
                See my work
              </a>
              <a className="button" href="#contact">
                Get in touch
              </a>
            </div>
          </div>
          <RequestStack />
        </section>

        <Projects />

        <section id="experience" className="section">
          <div className="wrap">
            <h2>Experience</h2>
            {experiences.map(({ company, title, period, place, points }) => (
              <article key={company} className="job" data-reveal>
                <div>
                  <h3>{company}</h3>
                  <p>
                    <strong>{title}</strong>
                  </p>
                  <p className="quiet">
                    {period}, {place.toLowerCase()}
                  </p>
                </div>
                <ul className="points">
                  {points.map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <Skills />

        <section id="about" className="section">
          <div className="wrap">
            <h2 data-reveal>About</h2>
            <div className="about-text">
              <div>
                {about.map((paragraph) => (
                  <p key={paragraph} className="lead">
                    {paragraph}
                  </p>
                ))}
              </div>
              <dl>
                {facts.map(({ label, value, href }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>
                      {href ? (
                        <a href={href} target="_blank" rel="noopener noreferrer">
                          {value}
                        </a>
                      ) : (
                        value
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>

        <section id="contact" className="section contact">
          <div className="wrap">
            <h2 data-reveal>Got a request? I’ll see it through.</h2>
            <p className="lead">{contactText}</p>
            <a className="email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
            <div className="buttons">
              <CopyEmail />
              <a className="button" href={profile.linkedin} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a className="button" href={profile.github} target="_blank" rel="noopener noreferrer">
                GitHub
              </a>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <p suppressHydrationWarning>
            © {new Date().getFullYear()} {profile.name}
          </p>
          <a href="#top">Back to top</a>
        </div>
      </footer>
    </>
  );
};
