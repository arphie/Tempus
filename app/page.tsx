import { redirect } from 'next/navigation';

export default function Home() {
  redirect('/login');

  // This part is not rendered because of the redirect.
  return null;
}