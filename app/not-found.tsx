import MascotErrorPage from '@/app/components/layout/MascotErrorPage';
import { ERROR_PAGES } from '@/lib/error-pages';

export default function NotFound() {
  return <MascotErrorPage {...ERROR_PAGES['404']} />;
}
