import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import PageTransition from "../components/PageTransition";
import ProjectCard from "../components/ProjectCard";
import { apiClient } from "../lib/api_client";

interface Project {
  id: number;
  title: string;
  description: string;
  demo_url: string | null;
  github_url: string | null;
  tags: string[];
  year: string;
  images?: string[] | null;
}

const Play = () => {
  const [projects, set_projects] = useState<Project[]>([]);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState<string | null>(null);

  useEffect(() => {
    const fetch_projects = async () => {
      try {
        const data = await apiClient.getProjects();
        set_projects(data || []);
      } catch (err) {
        set_error(err instanceof Error ? err.message : 'Failed to fetch projects');
      } finally {
        set_loading(false);
      }
    };

    fetch_projects();
  }, []);

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 pt-24 pb-20">
        <motion.div 
          className="flex flex-col items-center justify-center text-center mb-16"
          initial="hidden"
          animate="visible"
          variants={{
            hidden: { opacity: 0 },
            visible: { 
              opacity: 1,
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
        >
          <motion.h1 
            className="text-4xl md:text-5xl font-serif mb-8"
            variants={{
              hidden: { opacity: 0, y: 50 },
              visible: { 
                opacity: 1, 
                y: 0,
                transition: { duration: 0.7, ease: "easeOut" }
              }
            }}
          >
            Personal Projects
          </motion.h1>
        </motion.div>
          {loading ? (
          <div className="text-center">Loading...</div>
        ) : error || projects.length === 0 ? (
          <div className="text-center">
            <p className="text-xl text-gray-300 mb-4">Cannot connect to server</p>
            <p className="text-lg text-gray-400">
              Contact Julian under{" "}
              <a 
                href="mailto:me@julianschwab.dev" 
                className="text-blue-400 hover:text-blue-300 underline"
              >
                me@julianschwab.dev
              </a>
            </p>
          </div>
        ) : (
          // Two independent columns, so a short card lets the next one move up.
          // On mobile the columns dissolve and "order" keeps the original sequence.
          <div className="flex flex-col md:flex-row md:items-start gap-8">
            {[0, 1].map((column) => (
              <div key={column} className="contents md:flex md:flex-1 md:min-w-0 md:flex-col md:gap-8">
                {projects.map((project, index) => index % 2 === column && (
                  <div key={project.id} style={{ order: index }}>
                    <ProjectCard
                      id={project.id}
                      title={project.title}
                      description={project.description}
                      year={project.year}
                      technologies={project.tags}
                      demo_url={project.demo_url}
                      github_url={project.github_url}
                      cover_image={project.images?.[0] ?? null}
                    />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </PageTransition>
  );
};

export default Play;
