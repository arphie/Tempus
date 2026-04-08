import ProjectList from '@/components/Companies/ProjectList';
import { getProjects, isTokenOlderThan12Hours } from '@/lib/data/project';
import { redirect } from 'next/navigation';

type Props = {
  params: Promise<{ companyid: string }>;
};

const ProjectsPage = async ({ params }: Props) => {
    const { companyid } = await params;
    // For now, we'll assume a static companyId. 
    // In a real app, you'd get this from the user's session or URL.

    let projects:any = [];
    // Fetch initial projects for the company
    if (await isTokenOlderThan12Hours()) {
        redirect('/logout');
    }
    
    try {
        
        projects = await getProjects(companyid);
    } catch (error) {
        console.error("Failed to fetch projects:", error);
        // You could render an error state here
    }

    return <ProjectList initialData={projects} companyId={companyid} />;
}

export default ProjectsPage;