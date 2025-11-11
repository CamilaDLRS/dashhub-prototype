import React, { createContext, useContext, useEffect, useState } from 'react';
import { nanoid } from 'nanoid';

// Data shapes
export interface Dashboard {
  id: string;
  groupId: string;
  name: string;
  slug: string;
  officialUrl: string;
  customBackground: boolean;
  author: string;
  updatedAt: string; // ISO date
}

export interface Group {
  id: string;
  name: string;
  dashboards: Dashboard[];
}

interface DataContextType {
  groups: Group[];
  createGroup: (name: string) => void;
  updateGroup: (id: string, name: string) => void;
  deleteGroup: (id: string) => void;
  createDashboard: (groupId: string, data: Omit<Dashboard, 'id' | 'slug' | 'updatedAt'>) => Dashboard;
  updateDashboard: (groupId: string, dashboardId: string, data: Partial<Omit<Dashboard, 'id' | 'groupId'>>) => void;
  deleteDashboard: (groupId: string, dashboardId: string) => void;
  findDashboardBySlugs: (groupSlug: string, dashboardSlug: string) => Dashboard | null;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

const LS_KEY = 'ad_data_v1';
const MAX_GROUP_NAME_LEN = 50;

function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

export const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem(LS_KEY);
    if (stored) {
      setGroups(JSON.parse(stored));
    } else {
      // Seed sample groups and dashboards with distinct authors/dates
      const g1: Group = { id: nanoid(), name: 'Cliente Alfa', dashboards: [] };
      const g2: Group = { id: nanoid(), name: 'Cliente Beta', dashboards: [] };
      const now = Date.now();
      const sampleDashboards: Dashboard[] = [
        {
          id: nanoid(),
          groupId: g1.id,
          name: 'Vendas Mensal',
          slug: slugify('Vendas Mensal'),
          officialUrl: 'https://powerbi.example.com/report/vendas-mensal',
          customBackground: false,
          author: 'admin@addiante.com.br',
          updatedAt: new Date(now - 1000 * 60 * 60).toISOString() // 1h ago
        },
        {
          id: nanoid(),
          groupId: g1.id,
          name: 'Custos Operacionais',
          slug: slugify('Custos Operacionais'),
          officialUrl: 'https://powerbi.example.com/report/custos-operacionais',
          customBackground: true,
          author: 'analista@cliente.com.br',
          updatedAt: new Date(now - 1000 * 60 * 10).toISOString() // 10m ago
        },
        {
          id: nanoid(),
          groupId: g2.id,
          name: 'Marketing Leads',
          slug: slugify('Marketing Leads'),
          officialUrl: 'https://powerbi.example.com/report/marketing-leads',
          customBackground: false,
          author: 'admin@addiante.com.br',
          updatedAt: new Date(now - 1000 * 60 * 30).toISOString() // 30m ago
        }
      ];
      g1.dashboards = sampleDashboards.filter(d => d.groupId === g1.id);
      g2.dashboards = sampleDashboards.filter(d => d.groupId === g2.id);
      setGroups([g1, g2]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(LS_KEY, JSON.stringify(groups));
  }, [groups]);

  const createGroup = (name: string) => {
    const clean = name.trim().slice(0, MAX_GROUP_NAME_LEN);
    if (clean.length < 3) return; // too short
    setGroups(prev => {
      const exists = prev.some(g => g.name.toLowerCase() === clean.toLowerCase());
      if (exists) return prev; // prevent duplicate
      return [...prev, { id: nanoid(), name: clean, dashboards: [] }];
    });
  };

  const updateGroup = (id: string, name: string) => {
    const clean = name.trim().slice(0, MAX_GROUP_NAME_LEN);
    if (clean.length < 3) return; // too short
    setGroups(prev => {
      const exists = prev.some(g => g.id !== id && g.name.toLowerCase() === clean.toLowerCase());
      if (exists) return prev; // prevent duplicate rename
      return prev.map(g => g.id === id ? { ...g, name: clean } : g);
    });
  };

  const deleteGroup = (id: string) => {
    setGroups(prev => prev.filter(g => g.id !== id));
  };

  const createDashboard = (groupId: string, data: Omit<Dashboard, 'id' | 'slug' | 'updatedAt'>): Dashboard => {
    const dash: Dashboard = {
      ...data,
      id: nanoid(),
      slug: slugify(data.name),
      updatedAt: new Date().toISOString(),
    };
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, dashboards: [...g.dashboards, dash] } : g));
    return dash;
  };

  const updateDashboard = (groupId: string, dashboardId: string, data: Partial<Omit<Dashboard, 'id' | 'groupId'>>) => {
    setGroups(prev => prev.map(g => {
      if (g.id !== groupId) return g;
      return {
        ...g,
        dashboards: g.dashboards.map(d => d.id === dashboardId ? { ...d, ...data, slug: data.name ? slugify(data.name) : d.slug, updatedAt: new Date().toISOString() } : d)
      };
    }));
  };

  const deleteDashboard = (groupId: string, dashboardId: string) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, dashboards: g.dashboards.filter(d => d.id !== dashboardId) } : g));
  };

  const findDashboardBySlugs = (groupSlug: string, dashboardSlug: string): Dashboard | null => {
    for (const g of groups) {
      const gSlug = slugify(g.name);
      if (gSlug === groupSlug) {
        const dash = g.dashboards.find(d => d.slug === dashboardSlug);
        return dash || null;
      }
    }
    return null;
  };

  return (
    <DataContext.Provider value={{ groups, createGroup, updateGroup, deleteGroup, createDashboard, updateDashboard, deleteDashboard, findDashboardBySlugs }}>
      {children}
    </DataContext.Provider>
  );
};

export const useData = () => {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
};
