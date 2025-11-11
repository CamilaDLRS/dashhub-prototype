// Sample fleet tracking data for seeding or testing.
// Matches the shapes defined in DataContext (Group & Dashboard).
// All data is fictitious and for demonstration purposes only.

import { Group, Dashboard } from '../state/DataContext';
import { nanoid } from 'nanoid';

function slugify(input: string): string {
  return input.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
}

// Helper to fabricate a dashboard object.
function makeDashboard(groupId: string, name: string, code: string, author: string, minutesAgo: number, customBackground = false): Dashboard {
  return {
    id: nanoid(),
    groupId,
    name,
    slug: slugify(name),
    officialUrl: `https://httpducks.com/${code}.jpg`,
    customBackground,
    author,
    updatedAt: new Date(Date.now() - minutesAgo * 60 * 1000).toISOString()
  };
}

// Authors pool (fictitious emails).
const authors = {
  volvo: ['telemetria@volvo.com', 'rastreamento@volvo.com', 'fleet.ops@volvo.com'],
  pneuzao: ['logistica@pneuzao.com.br', 'telemetria@pneuzao.com.br'],
  cat: ['tracking@cat.com', 'fleet@cat.com', 'analytics@cat.com'],
  servicos: ['controle@servicospesadoscwb.com.br', 'rotas@servicospesadoscwb.com.br'],
  scania: ['telemetria@scania.com', 'fleet@scania.com', 'monitor@scania.com'],
  urbs: ['rastreamento@urbs.curitiba.pr.gov.br']
};

// Unique codes for image resources (keep short & distinct).
// We just need uniqueness, not cryptographic randomness.
let codeCounter = 100;
function nextCode(): string { return (codeCounter++).toString(36); }

// Create groups with required number of panels.
export const fleetSampleGroups: Group[] = (() => {
  const volvo: Group = { id: nanoid(), name: 'Volvo', dashboards: [] };
  const pneuzao: Group = { id: nanoid(), name: 'Pneuzao', dashboards: [] };
  const cat: Group = { id: nanoid(), name: 'CAT', dashboards: [] };
  const servicos: Group = { id: nanoid(), name: 'Serviços Pesados CWB', dashboards: [] };
  const scania: Group = { id: nanoid(), name: 'SCANIA', dashboards: [] };
  const urbs: Group = { id: nanoid(), name: 'URBS - Curitiba', dashboards: [] };

  // Volvo (7 panels)
  volvo.dashboards = [
    makeDashboard(volvo.id, 'Localização em Tempo Real', nextCode(), authors.volvo[0], 5, true),
    makeDashboard(volvo.id, 'Histórico de Rotas Últimas 24h', nextCode(), authors.volvo[1], 45),
    makeDashboard(volvo.id, 'Alertas de Geofence', nextCode(), authors.volvo[2], 120),
    makeDashboard(volvo.id, 'Consumo de Combustível por Veículo', nextCode(), authors.volvo[0], 240),
    makeDashboard(volvo.id, 'Status de Manutenção Preventiva', nextCode(), authors.volvo[1], 360, true),
    makeDashboard(volvo.id, 'Velocidade Média vs Limites', nextCode(), authors.volvo[2], 15),
    makeDashboard(volvo.id, 'Tempo de Motor Ocioso', nextCode(), authors.volvo[1], 90)
  ];

  // Pneuzao (3 panels)
  pneuzao.dashboards = [
    makeDashboard(pneuzao.id, 'Monitoramento de Rotas Regionais', nextCode(), authors.pneuzao[0], 12),
    makeDashboard(pneuzao.id, 'Tempo de Entrega por Veículo', nextCode(), authors.pneuzao[1], 300, true),
    makeDashboard(pneuzao.id, 'Alertas de Parada Não Programada', nextCode(), authors.pneuzao[0], 55)
  ];

  // CAT (5 panels)
  cat.dashboards = [
    makeDashboard(cat.id, 'Distribuição Geográfica da Frota', nextCode(), authors.cat[0], 25),
    makeDashboard(cat.id, 'Performance de Veículos Pesados', nextCode(), authors.cat[1], 480),
    makeDashboard(cat.id, 'Rastreamento de Cargas Críticas', nextCode(), authors.cat[2], 10),
    makeDashboard(cat.id, 'Alertas de Excesso de Velocidade', nextCode(), authors.cat[0], 95),
    makeDashboard(cat.id, 'Análise de Paradas Programadas', nextCode(), authors.cat[1], 190)
  ];

  // Serviços Pesados CWB (2 panels)
  servicos.dashboards = [
    makeDashboard(servicos.id, 'Rotas Urbanas vs Planejadas', nextCode(), authors.servicos[0], 28),
    makeDashboard(servicos.id, 'Frequência de Manutenções Emergenciais', nextCode(), authors.servicos[1], 260, true)
  ];

  // SCANIA (5 panels)
  scania.dashboards = [
    makeDashboard(scania.id, 'Mapa de Frota Ativa', nextCode(), authors.scania[0], 6),
    makeDashboard(scania.id, 'Comparativo de Consumo Mensal', nextCode(), authors.scania[1], 510),
    makeDashboard(scania.id, 'Alertas Críticos em Tempo Real', nextCode(), authors.scania[2], 3, true),
    makeDashboard(scania.id, 'Eficiência de Rotas Longas', nextCode(), authors.scania[0], 200),
    makeDashboard(scania.id, 'Tempo Médio de Deslocamento', nextCode(), authors.scania[1], 75)
  ];

  // URBS - Curitiba (1 panel)
  urbs.dashboards = [
    makeDashboard(urbs.id, 'Rastreamento de Linhas Urbanas', nextCode(), authors.urbs[0], 22, true)
  ];

  return [volvo, pneuzao, cat, servicos, scania, urbs];
})();

// Convenience function if needed to merge with existing groups.
export function mergeFleetSample(existing: Group[]): Group[] {
  // Avoid duplicates by name (case-insensitive).
  const existingNames = new Set(existing.map(g => g.name.toLowerCase()));
  const additional = fleetSampleGroups.filter(g => !existingNames.has(g.name.toLowerCase()));
  return [...existing, ...additional];
}
