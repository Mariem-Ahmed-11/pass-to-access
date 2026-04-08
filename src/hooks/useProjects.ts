import { sendEmail } from "@/utils/sendEmail";
import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  doc
} from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from '@/contexts/AuthContext';
import { Project, Registration } from '@/types';
import { useToast } from './use-toast';

export interface ExtendedRegistration extends Registration {
  data?: Record<string, any>;
}

export function useProjects() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [registrations, setRegistrations] = useState<ExtendedRegistration[]>([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const { toast } = useToast();

  // 🔹 Projects
  useEffect(() => {
    const q = collection(db, 'projects');

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const projectsData: Project[] = [];
      snapshot.forEach((doc) => {
        projectsData.push({ id: doc.id, ...doc.data() } as Project);
      });
      setProjects(projectsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching projects:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // 🔥 Registrations (FIXED)
  useEffect(() => {
    if (!user) {
      console.log("useProjects: No user found, skipping registrations listener");
      return;
    }

    console.log("useProjects: Setting up listener for user:", user.email, "Rule:", user.role);

    let q;

    if (user.role === 'admin') {
      // Admin يشوف كل التسجيلات
      q = collection(db, 'registrations');
    } else {
      // الطالب يشوف بتاعه بس
      q = query(
        collection(db, 'registrations'),
        where('studentId', '==', user.id)
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      console.log(`useProjects: Snapshot received! Count: ${snapshot.size}`);
      const regsData: ExtendedRegistration[] = [];

      snapshot.forEach((doc) => {
        regsData.push({
          id: doc.id,
          ...doc.data()
        } as ExtendedRegistration);
      });

      console.log("useProjects: Final registrations data:", regsData);
      setRegistrations(regsData);
    }, (error) => {
      console.error("useProjects: Error fetching registrations:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const addProject = async (projectData: Omit<Project, 'id' | 'registeredCount' | 'status' | 'userId' | 'createdAt'>) => {
    if (!user) return;

    try {
      const newProject = {
        ...projectData,
        userId: user.id,
        status: 'open',
        registeredCount: 0,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'projects'), newProject);
      return { id: docRef.id, ...newProject };
    } catch (error) {
      console.error("Error adding project:", error);
      throw error;
    }
  };

  const updateProject = async (id: string, updates: Partial<Project>) => {
    try {
      const docRef = doc(db, 'projects', id);
      await updateDoc(docRef, updates);
    } catch (error) {
      console.error("Error updating project:", error);
      throw error;
    }
  };

  const deleteProject = async (id: string) => {
    try {
      const docRef = doc(db, 'projects', id);
      await deleteDoc(docRef);
    } catch (error) {
      console.error("Error deleting project:", error);
      throw error;
    }
  };

  const getProject = (id: string) => {
    return projects.find(p => p.id === id);
  };

  const registerForProject = async (projectId: string, formData: Record<string, any>) => {
    if (!user) return;

    const project = getProject(projectId);
    if (!project) throw new Error('Project not found');

    try {
      const newRegistration = {
        projectId,
        projectTitle: project.title,
        studentId: user.id,
        studentName: user.fullName,
        studentEmail: user.email,
        registrationDate: new Date().toISOString(),
        status: 'pending_review',
        filesCount: 0,
        data: formData
      };

      const docRef = await addDoc(collection(db, 'registrations'), newRegistration);

      // تحديث عدد المسجلين
      const projectRef = doc(db, 'projects', projectId);
      await updateDoc(projectRef, {
        registeredCount: (project.registeredCount || 0) + 1
      });

      // 📩 إرسال الإيميل
      await sendEmail(
        user.fullName,
        user.email,
        project.title
      );

      return { id: docRef.id, ...newRegistration };

    } catch (error) {
      console.error("Error registering for project:", error);
      throw error;
    }
  };

  const addFileToRegistration = async (registrationId: string, fileData: { name: string; size: string; type: string; url: string }) => {
    const reg = registrations.find(r => r.id === registrationId);
    if (!reg) return;

    try {
      const newFile = {
        id: `file-${Date.now()}`,
        name: fileData.name,
        size: fileData.size,
        type: fileData.type,
        url: fileData.url,
        uploadDate: new Date().toISOString()
      };

      const updatedFiles = [...(reg.uploadedFiles || []), newFile];
      const docRef = doc(db, 'registrations', registrationId);

      await updateDoc(docRef, {
        uploadedFiles: updatedFiles,
        filesCount: updatedFiles.length,
        status: 'under_review'
      });

    } catch (error) {
      console.error("Error adding file:", error);
      throw error;
    }
  };

  return {
    projects,
    registrations,
    loading,
    addProject,
    updateProject,
    deleteProject,
    getProject,
    registerForProject,
    addFileToRegistration
  };
}
