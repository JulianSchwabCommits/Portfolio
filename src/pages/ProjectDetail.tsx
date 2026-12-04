import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { apiClient } from '../lib/api_client';
import PageTransition from '../components/PageTransition';
import { use_theme } from '../context/ThemeContext';

interface Project {
  id: number;
  title: string;
  description: string;
  tags: string[];
  year: string;
  github_url?: string;
  demo_url?: string;
  image_url?: string;
  images?: string[];
}

const ProjectDetail = () => {
  const { id } = useParams();
  const [project, set_project] = useState<Project | null>(null);
  const [loading, set_loading] = useState(true);
  const [error, set_error] = useState<string | null>(null);
  const { theme } = use_theme();

  useEffect(() => {
    const fetch_project = async () => {
      if (!id) {
        set_error('No project ID provided');
        set_loading(false);
        return;
      }

      try {
        const data = await apiClient.getProject(parseInt(id));
        if (!data) {
          set_error('Project not found');
          set_project(null);
        } else {
          set_project(data);
        }
      } catch (err) {
        set_error(err instanceof Error ? err.message : 'Failed to fetch project');
        set_project(null);
      } finally {
        set_loading(false);
      }
    };

    fetch_project();
  }, [id]);
  if (loading) {
    return (
      <PageTransition>
        <div className="min-h-screen pt-24 flex items-center justify-center">
          <div className={`glass-morphism rounded-2xl p-8 ${
            theme === 'light' 
              ? 'shadow-lg shadow-gray-900/20' 
              : 'shadow-lg shadow-black/20'
          }`}>
            <div className={`text-center text-xl ${
              theme === 'light' ? 'text-gray-800' : 'text-white'
            }`}>Loading project...</div>
          </div>
        </div>
      </PageTransition>
    );
  }

  if (error || !project) {
    return (
      <PageTransition>
        <div className="min-h-screen pt-24 flex items-center justify-center px-4">
          <div className={`glass-morphism rounded-2xl p-8 text-center max-w-md ${
            theme === 'light' 
              ? 'shadow-lg shadow-gray-900/20' 
              : 'shadow-lg shadow-black/20'
          }`}>
            <div className={`text-xl mb-4 ${
              theme === 'light' ? 'text-red-600' : 'text-red-400'
            }`}>
              {error || 'Project not found'}
            </div>
            <p className={`mb-6 ${
              theme === 'light' ? 'text-gray-600' : 'text-gray-300'
            }`}>
              Cannot connect to server. Please contact me directly.
            </p>            <Link
              to="/contact"
              className={`inline-block px-6 py-3 rounded-2xl transition-all duration-200 relative z-10 ${
                theme === 'light'
                  ? 'bg-gray-800 text-white hover:bg-gray-700 shadow-lg shadow-gray-900/20'
                  : 'bg-white/10 text-white hover:bg-white/20 shadow-lg shadow-black/20'
              }`}
              style={{ pointerEvents: 'auto' }}
            >
              Contact Me
            </Link>
          </div>
        </div>
      </PageTransition>
    );
  }  return (
    <PageTransition key={`project-detail-${theme}`}>
      <div className="min-h-screen bg-gradient-to-b from-background to-background/50"
           style={{ pointerEvents: 'auto' }}>
        <div className="max-w-7xl mx-auto px-8 sm:px-12 md:px-16 lg:px-24 pt-24 pb-20"
             style={{ pointerEvents: 'auto' }}>
          {/* Header Section */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <h1 className={`text-5xl md:text-6xl font-serif mb-2 ${
                theme === 'light' ? 'text-gray-800' : 'text-white'
              }`}>{project.title}</h1>
              <p className={`text-2xl ${
                theme === 'light' ? 'text-gray-600' : 'text-gray-300'
              }`}>{project.year}</p>
            </motion.div>            <motion.div
              key={`project-actions-${theme}`}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex gap-4 mt-4 md:mt-0"
            >              {project.github_url && (
                <div className="relative">
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block px-6 py-3 rounded-full transition-all duration-200 text-lg font-medium relative z-[100] backdrop-blur-xl border ${
                      theme === 'light'
                        ? 'bg-black/5 border-black/10 text-gray-800 hover:bg-black/10'
                        : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                    }`}
                    style={{ 
                      pointerEvents: 'auto',
                      cursor: 'pointer',
                      zIndex: 100,
                      position: 'relative'
                    }}
                  >
                    GitHub →
                  </a>
                </div>
              )}
              {project.demo_url && (
                <div className="relative">
                  <a
                    href={project.demo_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`block px-6 py-3 rounded-full transition-all duration-200 text-lg font-medium relative z-[100] backdrop-blur-xl border ${
                      theme === 'light'
                        ? 'bg-black/5 border-black/10 text-gray-800 hover:bg-black/10'
                        : 'bg-white/5 border-white/10 text-white hover:bg-white/10'
                    }`}
                    style={{ 
                      pointerEvents: 'auto',
                      cursor: 'pointer',
                      zIndex: 100,
                      position: 'relative'
                    }}
                  >
                    Live Demo →
                  </a>
                </div>
              )}
            </motion.div>
          </div>

          {/* Screenshots */}
          {(() => {
            const images = [...(project.images ?? []), ...(project.image_url ? [project.image_url] : [])];
            if (images.length === 0) return null;
            return (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="mb-12 space-y-6"
              >
                <a href={images[0]} target="_blank" rel="noopener noreferrer">
                  <img
                    src={images[0]}
                    alt={`${project.title} screenshot 1`}
                    className="w-full h-auto rounded-2xl border border-white/10"
                  />
                </a>
                {images.length > 1 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    {images.slice(1).map((src, i) => (
                      <a key={src} href={src} target="_blank" rel="noopener noreferrer">
                        <img
                          src={src}
                          alt={`${project.title} screenshot ${i + 2}`}
                          loading="lazy"
                          className="w-full h-auto rounded-xl border border-white/10 hover:opacity-90 transition-opacity"
                        />
                      </a>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })()}

          {/* Description */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="mb-12"
          >
            <p className={`text-xl leading-relaxed ${
              theme === 'light' ? 'text-gray-700' : 'text-gray-200'
            }`}>{project.description}</p>
          </motion.div>

          {/* Technologies */}
          {project.tags && project.tags.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.4 }}
            >
              <h3 className={`text-2xl font-serif mb-6 ${
                theme === 'light' ? 'text-gray-800' : 'text-white'
              }`}>Technologies Used</h3>
              <div className="flex flex-wrap gap-3">
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`px-4 py-2 rounded-full text-lg transition-colors duration-200 ${
                      theme === 'light'
                        ? 'bg-gray-100 text-gray-800 hover:bg-gray-200'
                        : 'bg-white/10 text-gray-200 hover:bg-white/20'
                    }`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </PageTransition>
  );
};

export default ProjectDetail; 