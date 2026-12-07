// Why an account is worth it. Shown above the login form.
export default function Benefits() {
  return (
    <div className="ct-card p-3 p-md-4 mb-3" aria-label="Why log in">
      <h2 className="h6 fw-bold mb-3">Why log in to Cinitimes?</h2>
      <ul className="list-unstyled mb-0 small">
        <li className="mb-2">
          <strong>Actors:</strong> build a portfolio, apply in one tap, get found.
        </li>
        <li className="mb-2">
          <strong>Recruiters:</strong> search verified actors, shortlist, post requirements.
        </li>
        <li>
          <strong>Everyone:</strong> browse news, movies, projects and auditions free.
        </li>
      </ul>
    </div>
  );
}
