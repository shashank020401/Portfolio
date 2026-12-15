import { useEffect, useState } from "react";

import {
  loadInternships,
  saveInternships,
  INTERNSHIP_STORAGE_KEY,
  type Internship,
} from "../data/internships";

export default function useInternships() {
  const [internships, setInternships] =
    useState<Internship[]>(loadInternships);

  useEffect(() => {
    function synchronize() {
      setInternships(loadInternships());
    }

    function handleStorage(event: StorageEvent) {
      if (
        event.key === INTERNSHIP_STORAGE_KEY ||
        event.key === null
      ) {
        synchronize();
      }
    }

    window.addEventListener(
      "portfolio-internships-updated",
      synchronize,
    );

    window.addEventListener(
      "storage",
      handleStorage,
    );

    return () => {
      window.removeEventListener(
        "portfolio-internships-updated",
        synchronize,
      );

      window.removeEventListener(
        "storage",
        handleStorage,
      );
    };
  }, []);

  function updateInternships(
    nextInternships: Internship[],
  ) {
    saveInternships(nextInternships);
    setInternships(nextInternships);
  }

  return {
    internships,
    updateInternships,
  };
}