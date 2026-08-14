export function Brand({ inverse = false }) {
  return (
    <a className={`brand${inverse ? " brand-inverse" : ""}`} href="#top" aria-label="Job Radar home">
      <span className="brand-mark" aria-hidden="true">
        <span className="brand-orbit" />
        <span className="brand-core" />
      </span>
      <span>Job Radar</span>
    </a>
  );
}
