"use client";

import { useRouter } from "next/navigation";
import { Project } from "@prisma/client";

type ProjectCardProject = Project & {
  _count?: {
    records: number;
  };
};

export default function ProjectCard({
  project,
}: {
  project: ProjectCardProject;
}) {
  const router = useRouter();

  const handleDelete = async () => {
    if (!window.confirm("Are you sure you want to delete this project?"))
      return;
    try {
      const res = await fetch(`/api/projects/${project.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert("Failed to delete project");
      }
    } catch (err) {
      console.error(err);
      alert("Error deleting project");
    }
  };

  return (
    <div className="project-card">
      <div className="project-card-header">
        <div>
          <h3 className="project-title">{project.name}</h3>
          <p className="project-date">
            {new Date(project.createdAt).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
              year: "numeric",
            })}
          </p>
        </div>
        <span className="records-badge">
          {project._count?.records ?? 0} records
        </span>
      </div>
      <p className="project-prompt">{project.prompt}</p>

      <div className="card-actions">
        <button
          onClick={() => router.push(`/builder/${project.id}`)}
          className="btn-secondary"
        >
          Open
        </button>
        <button onClick={handleDelete} className="btn-danger">
          Delete
        </button>
      </div>
    </div>
  );
}
