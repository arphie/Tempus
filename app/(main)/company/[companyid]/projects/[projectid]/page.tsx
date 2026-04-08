import { getProjectById } from '@/lib/data/project';
import { getTasks } from '@/lib/data/task';
import { fetchCompanyProfiles } from '@/lib/data/company';
import ProjectDetailClient from '@/components/Projects/ProjectDetailClient';
import { isTokenOlderThan12Hours } from '@/lib/data/project';
import { redirect } from 'next/navigation';

type Props = {
    params: Promise<{ companyid: string; projectid: string }>;
};

const ProjectDetailPage = async ({ params }: Props) => {
    const { companyid, projectid } = await params;

    if (await isTokenOlderThan12Hours()) redirect('/logout');

    let project = null;
    let tasks: any[] = [];
    let members: any[] = [];

    try {
        [project, tasks, members] = await Promise.all([
            getProjectById(projectid),
            getTasks(projectid),
            fetchCompanyProfiles(companyid, 0, 100).then(r => r.data ?? []),
        ]);
    } catch (err) {
        console.error('Failed to load project detail:', err);
    }

    if (!project) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold">Project not found</h1>
            </div>
        );
    }

    return (
        <ProjectDetailClient
            project={project}
            initialTasks={tasks}
            companyMembers={members}
            companyId={companyid}
        />
    );
};

export default ProjectDetailPage;
