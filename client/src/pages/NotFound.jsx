import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="notfound">
      <span className="notfound-icon"><Compass size={40} /></span>
      <h1>404</h1>
      <p>The page you're looking for has wandered off the menu.</p>
      <Link to="/" className="btn btn-primary">Back to Home</Link>
    </div>
  );
}
