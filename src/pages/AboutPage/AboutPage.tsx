import './AboutPage.css';

const technologies = ['React', 'TypeScript', 'React Router', 'Vite', 'Vitest', 'Playwright'];

export function AboutPage() {
  return (
    <div className="about-page">
      <h1 className="about-page-title">About</h1>
      <section className="about-section">
        <h2>About the project</h2>
        <p>
          Character Catalog is a web application for exploring characters from the Rick and Morty
          universe. The project focuses on client-side routing, URL-driven state, pagination, and
          data fetching.
        </p>
        <ul className="about-technologies">
          {technologies.map((technology) => (
            <li key={technology}>{technology}</li>
          ))}
        </ul>
      </section>
      <section className="about-section">
        <h2>About the author</h2>
        <h3 className="about-author-name">Andrew Holovko</h3>
        <a
          className="about-link"
          href="https://github.com/drapeID-DEV"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub - @drapeID-DEV
        </a>
        <a
          className="about-link"
          href="https://www.linkedin.com/in/andrew-holovko/"
          target="_blank"
          rel="noopener noreferrer"
        >
          LinkedIn - @andrew-holovko
        </a>
      </section>
      <section className="about-section">
        <h2>RS School</h2>
        <p>This application was developed as part of the RS School React course.</p>
        <a
          className="about-link"
          href="https://rs.school/courses/reactjs"
          target="_blank"
          rel="noopener noreferrer"
        >
          RS School React Course ↗
        </a>
      </section>
    </div>
  );
}
