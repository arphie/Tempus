import { redirect } from 'next/navigation';

const validatePage = () => {
    redirect('/login');
}

export default validatePage;  