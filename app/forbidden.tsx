import MascotErrorPage from '@/app/components/layout/MascotErrorPage';
import { ERROR_PAGES } from '@/lib/error-pages';

export default function Forbidden() {
  return <MascotErrorPage {...ERROR_PAGES['403']} />;
}
