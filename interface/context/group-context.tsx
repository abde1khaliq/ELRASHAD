"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  ReactNode,
  Dispatch,
  SetStateAction,
} from "react";
import { Group } from "@/types/group";
import { clientProxy } from "@/lib/client-proxy";

interface GroupContextValue {
  groups: Group[];
  setGroups: Dispatch<SetStateAction<Group[]>>;
  selectedGroup: Group | null;
  setSelectedGroup: Dispatch<SetStateAction<Group | null>>;
  isLoadingGroups: boolean;
  setIsLoadingGroups: Dispatch<SetStateAction<boolean>>;
  refreshGroups: () => Promise<void>;
  isSidebarCollapsed: boolean;
  setIsSidebarCollapsed: Dispatch<SetStateAction<boolean>>;
  toggleSidebar: () => void;
  isMobileSidebarOpen: boolean;
  setIsMobileSidebarOpen: Dispatch<SetStateAction<boolean>>;
  openMobileSidebar: () => void;
  closeMobileSidebar: () => void;
  toggleMobileSidebar: () => void;
}

const GroupContext = createContext<GroupContextValue | undefined>(undefined);

export function GroupProvider({ children }: { children: ReactNode }) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [isLoadingGroups, setIsLoadingGroups] = useState(true);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const toggleSidebar = useCallback(() => {
    setIsSidebarCollapsed((prev) => !prev);
  }, []);

  const openMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(true);
  }, []);

  const closeMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen(false);
  }, []);

  const toggleMobileSidebar = useCallback(() => {
    setIsMobileSidebarOpen((prev) => !prev);
  }, []);

  const fetchGroups = useCallback(async () => {
    setIsLoadingGroups(true);
    const res = await clientProxy<Group[]>("/api/groups/");
    if (res.data && Array.isArray(res.data)) {
      setGroups(res.data);
      setSelectedGroup((prev) => {
        if (prev && res.data!.some((g) => g.id === prev.id)) {
          return res.data!.find((g) => g.id === prev.id) || null;
        }
        return res.data!.length > 0 ? res.data![0] : null;
      });
    } else {
      setGroups([]);
      setSelectedGroup(null);
    }
    setIsLoadingGroups(false);
  }, []);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await clientProxy<Group[]>("/api/groups/");
      if (!ignore) {
        if (res.data && Array.isArray(res.data)) {
          setGroups(res.data);
          setSelectedGroup((prev) => {
            if (prev && res.data!.some((g) => g.id === prev.id)) {
              return res.data!.find((g) => g.id === prev.id) || null;
            }
            return res.data!.length > 0 ? res.data![0] : null;
          });
        } else {
          setGroups([]);
          setSelectedGroup(null);
        }
        setIsLoadingGroups(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  return (
    <GroupContext.Provider
      value={{
        groups,
        setGroups,
        selectedGroup,
        setSelectedGroup,
        isLoadingGroups,
        setIsLoadingGroups,
        refreshGroups: fetchGroups,
        isSidebarCollapsed,
        setIsSidebarCollapsed,
        toggleSidebar,
        isMobileSidebarOpen,
        setIsMobileSidebarOpen,
        openMobileSidebar,
        closeMobileSidebar,
        toggleMobileSidebar,
      }}
    >
      {children}
    </GroupContext.Provider>
  );
}

export function useGroup() {
  const ctx = useContext(GroupContext);
  if (!ctx) {
    throw new Error("useGroup must be used within a GroupProvider");
  }
  return ctx;
}
