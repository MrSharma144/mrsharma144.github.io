import { eventConcierge, trainEcom } from '../data/portfolio';

const Links = ({ title, code, demo }: { title: string; code: string; demo: string }) => (
  <div className="buttons">
    <a className="button solid" href={demo} target="_blank" rel="noopener noreferrer">
      Live demo<span className="sr-only"> of {title}</span>
    </a>
    <a className="button" href={code} target="_blank" rel="noopener noreferrer">
      View code<span className="sr-only"> for {title}</span>
    </a>
  </div>
);

const Points = ({ points, stack }: { points: string[]; stack: string[] }) => (
  <div>
    <ul className="points">
      {points.map((point) => (
        <li key={point}>{point}</li>
      ))}
    </ul>
    <p className="built-with">
      <strong>Built with</strong> {stack.join(', ')}
    </p>
  </div>
);

export const Projects = () => (
  <div id="projects">
    <section className="project" aria-labelledby="trainecom">
      <div className="wrap">
        <div className="project-head" data-reveal>
          <h2 id="trainecom">{trainEcom.title}</h2>
          <div>
            <p className="lead">{trainEcom.summary}</p>
            <Links {...trainEcom} />
          </div>
        </div>
        <div className="project-body">
          <figure className="code" data-reveal>
            <pre tabIndex={0} aria-label="C# code from TrainEcom">
              <code>
                {trainEcom.snippet.split(/(user\.Id|Role\.Vendor)/).map((part, index) => (index % 2 ? <mark key={index}>{part}</mark> : part))}
              </code>
            </pre>
            <figcaption>
              The rule that keeps vendors apart, from{' '}
              <a href={trainEcom.snippetSource} target="_blank" rel="noopener noreferrer">
                the TrainEcom repository
              </a>
              .
            </figcaption>
          </figure>
          <Points {...trainEcom} />
        </div>
      </div>
    </section>

    <section className="project" aria-labelledby="event-concierge">
      <div className="wrap">
        <div className="project-head" data-reveal>
          <h2 id="event-concierge">{eventConcierge.title}</h2>
          <div>
            <p className="lead">{eventConcierge.summary}</p>
            <Links {...eventConcierge} />
          </div>
        </div>
        <div className="project-body">
          <figure className="proposal" data-reveal>
            <p className="proposal-request">
              {eventConcierge.request.map(({ text, mark }) =>
                mark ? (
                  <mark key={text}>
                    {text}
                    <small>{mark}</small>
                  </mark>
                ) : (
                  text
                ),
              )}
            </p>
            <dl>
              {eventConcierge.proposal.map(({ field, value }) => (
                <div key={field}>
                  <dt>{field}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
            <figcaption>A made-up example, in the same fields the real app returns.</figcaption>
          </figure>
          <Points {...eventConcierge} />
        </div>
      </div>
    </section>
  </div>
);
