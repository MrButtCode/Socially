import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="empty">
      <b>Page not found</b>
      The page you are looking for does not exist.
      <div><Link className="primary retry" to="/">Go home</Link></div>
    </div>
  );
}
