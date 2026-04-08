import { fetchSlimCompanies } from '@/lib/data/company';
import { getPersonalProjects, Project as ApiProject } from '@/lib/data/project';
import WorkspaceClient from '@/components/workspace/WorkspaceClient';

export default async function WorkspacePage() {
    const [personalProjects, companies] = await Promise.all([
        getPersonalProjects().catch(() => [] as ApiProject[]),
        fetchSlimCompanies(1, 100).catch(() => []),
    ]);

    return (
        <WorkspaceClient
            initialApiProjects={personalProjects}
            companies={(companies ?? []).map((c: any) => ({ id: c.id, name: c.cname ?? c.name ?? c.id }))}
        />
    );
}
