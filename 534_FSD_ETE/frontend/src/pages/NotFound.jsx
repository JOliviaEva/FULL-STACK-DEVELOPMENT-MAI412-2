import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import EmptyState from '../components/ui/EmptyState';
import Button from '../components/ui/Button';

export default function NotFound() {
  return (
    <div className="pt-24">
      <EmptyState icon={Compass} title="Page not found" message="We can't find the page you're looking for." action={<Link to="/"><Button variant="white">Go home</Button></Link>} />
    </div>
  );
}
