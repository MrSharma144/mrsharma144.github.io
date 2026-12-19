import { skills } from '../data/portfolio';

export const Skills = () => (
  <section id="skills" className="section skills">
    <div className="wrap">
      <h2 data-reveal>What I work with</h2>
      {skills.map(({ title, items }) => (
        <div key={title} className="skills-row" data-reveal>
          <h3>{title}</h3>
          <ul>
            {items.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  </section>
);
