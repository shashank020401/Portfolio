import { useEffect, useState } from "react";

import {
  loadProjects,
  saveProjects,
  PROJECT_STORAGE_KEY,
  type Project,
} from "../data/projects";

export default function useProjects() {
  const [projects, setProjects] =
    useState<Project[]>(loadProjects);

  useEffect(() => {
    function synchronize() {
      setProjects(loadProjects());
    }

    function handleStorage(event: StorageEvent) {
      if (
        event.key === PROJECT_STORAGE_KEY ||
        event.key === null
      ) {
        synchronize();
      }
    }

    window.addEventListener(
      "portfolio-projects-updated",
      synchronize,
    );

    window.addEventListener(
      "storage",
      handleStorage,
    );

    return () => {
      window.removeEventListener(
        "portfolio-projects-updated",
        synchronize,
      );

      window.removeEventListener(
        "storage",
        handleStorage,
      );
    };
  }, []);

  function updateProjects(nextProjects: Project[]) {
    saveProjects(nextProjects);
    setProjects(nextProjects);
  }

  return {
    projects,
    updateProjects,
  };
}