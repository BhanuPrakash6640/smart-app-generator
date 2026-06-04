import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import SearchBar from "@/components/SearchBar";
import CreateProjectModal from "@/components/CreateProjectModal";
import ProjectCard from "@/components/ProjectCard";
import AppShell from "@/components/AppShell";
import { getGeneratedForms, getGeneratedTables } from "@/lib/schema-insights";

export default async function Dashboard(props: {
  searchParams: Promise<{ search?: string }>;
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect("/login");
  }

  const resolvedSearchParams = await props.searchParams;
  const search = resolvedSearchParams?.search || "";

  const projects = await prisma.project.findMany({
    where: {
      userId: session.user.id,
      name: {
        contains: search,
        mode: "insensitive",
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: {
          records: true,
        },
      },
    },
  });

  const totalProjects = projects.length;
  const totalRecords = await prisma.record.count({
    where: {
      project: {
        userId: session.user.id,
      },
    },
  });

  const generatedForms = projects.reduce((count, project) => {
    const schema = project.schema as any;
    return schema?.forms ? count + getGeneratedForms(schema).length : count;
  }, 0);

  const generatedTables = projects.reduce((count, project) => {
    const schema = project.schema as any;
    return schema?.tables ? count + getGeneratedTables(schema).length : count;
  }, 0);

  const stats = [
    { label: "Projects", value: totalProjects },
    { label: "Records", value: totalRecords },
    { label: "Forms", value: generatedForms },
    { label: "Tables", value: generatedTables },
  ];

  return (
    <AppShell>
      <div className="dashboard-container">
        <div className="dashboard-header">
          <div>
            <h1>Dashboard</h1>
            <p className="dashboard-subtitle">
              Overview of your projects, records, and generated assets.
            </p>
          </div>
          <div className="dashboard-actions">
            <SearchBar defaultValue={search} />
            <CreateProjectModal />
          </div>
        </div>

        <section className="stats-grid">
          {stats.map((stat) => (
            <article key={stat.label} className="stat-card">
              <p className="stat-label">{stat.label}</p>
              <h2 className="stat-value">{stat.value}</h2>
            </article>
          ))}
        </section>

        <section id="projects" className="dashboard-section">
          <div className="section-heading">
            <h2>Projects</h2>
          </div>

          <div className="project-grid">
            {projects.length === 0 ? (
              <div className="empty-state-card">
                <h3>No projects yet</h3>
                <p>
                  {search
                    ? `No projects match "${search}". Try a different search.`
                    : "Create a project to generate forms, tables, and manage records."}
                </p>
              </div>
            ) : (
              projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))
            )}
          </div>
        </section>

        <section id="records" className="dashboard-section">
          <div className="section-heading">
            <h2>Activity</h2>
          </div>

          <div className="records-overview-grid">
            {projects.some((project) => project._count.records > 0) ? (
              projects
                .filter((project) => project._count.records > 0)
                .map((project) => (
                  <article key={project.id} className="records-overview-card">
                    <div>
                      <h3>{project.name}</h3>
                      <p>{project.prompt}</p>
                    </div>
                    <div className="records-overview-meta">
                      <span className="records-badge">
                        {project._count.records} records
                      </span>
                      <a
                        href={`/builder/${project.id}#records`}
                        className="text-link"
                      >
                        View records
                      </a>
                    </div>
                  </article>
                ))
            ) : (
              <div className="empty-state-card">
                <h3>No records</h3>
                <p>Open a project and create your first record.</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
