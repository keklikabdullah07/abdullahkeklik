import { ProjectDetailView } from "@/components/ProjectDetailView";
import {
  getAllProjects,
  getNextProject,
  getProjectBySlug,
  getProjectGallery,
  getPublicRepoUrl,
} from "@/services/projectService";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  return getAllProjects().map((p) => ({
    slug: p.slug,
  }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    return {
      title: "Proje Bulunamadı",
      description: "Aradığınız proje bulunamadı.",
    };
  }

  // Metadata Türkçe kalır (dile göre ayrı URL üretilmez).
  const title = `${project.title} — Proje`;
  const description = project.tagline.tr || project.description.tr;
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://abdullahkeklik.dev";
  const projectUrl = `${siteUrl}/works/${project.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: projectUrl,
    },
    openGraph: {
      title,
      description,
      url: projectUrl,
      type: "article",
      images: [
        {
          url: "/logo-monogram-ar.png",
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/logo-monogram-ar.png"],
    },
  };
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const project = getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  const { project: nextProject, nextIndex, total } = getNextProject(slug);
  const allProjects = getAllProjects();
  const currentIndex = allProjects.findIndex((p) => p.slug === slug);
  const projectNumber = String(currentIndex + 1).padStart(2, "0");
  const totalProjects = String(total).padStart(2, "0");
  const nextProjectNumber = String(nextIndex).padStart(2, "0");
  const galleryItems = getProjectGallery(project);
  const publicRepoUrl = getPublicRepoUrl(project);
  const liveUrl = project.liveUrl ?? project.demoUrl;

  return (
    <ProjectDetailView
      project={project}
      nextProject={nextProject}
      projectNumber={projectNumber}
      totalProjects={totalProjects}
      nextProjectNumber={nextProjectNumber}
      galleryItems={galleryItems}
      publicRepoUrl={publicRepoUrl}
      liveUrl={liveUrl}
    />
  );
}
