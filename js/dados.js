// Receitas do Zé. Para mudar uma dose, altere aqui.
// cada: intervalo em horas | dias: duração (0 = contínuo)
// grupo: principal | inalacao | diario (1 vez por dia, de manhã) | separado (depois dos outros)
const REMEDIOS = [
  { id: 'dipirona',  nome: 'Dipirona 50 mg/ml', dose: '0,04 ml', como: '', cada: 12, dias: 5, grupo: 'principal' },
  { id: 'prednon',   nome: 'Prednon 4 mg/ml', dose: '0,02 ml', como: '', cada: 12, dias: 5, grupo: 'principal' },
  { id: 'xantinon',  nome: 'Xantinon', dose: '0,1 ml', como: '', cada: 12, dias: 60, grupo: 'principal' },
  { id: 'inalacao',  nome: 'Inalação', dose: '10 ml de soro, 15 minutos', como: 'Soro fisiológico no inalador', cada: 12, dias: 10, grupo: 'inalacao' },
  { id: 'lactobac',  nome: 'Lactobac', dose: '1 colher rasa', como: 'Polvilhada na comida', cada: 24, dias: 30, grupo: 'diario' },
  { id: 'hepapet',   nome: 'Hepapet', dose: '5 glóbulos', como: 'No bebedouro, trocando a água. Continue até nova recomendação da veterinária', cada: 24, dias: 0, grupo: 'diario' },
  { id: 'avitrim',   nome: 'Avitrim Plumas', dose: '10 gotas', como: 'No bebedouro, trocando a água', cada: 24, dias: 15, grupo: 'diario' },
  { id: 'carvao',    nome: 'Carvão ativado (Enterex)', dose: '0,1 ml', como: 'Dilua o pó em água até virar mingau', cada: 12, dias: 5, grupo: 'separado' },
  { id: 'metamucil', nome: 'Metamucil', dose: '0,5 ml da mistura', como: '½ colher de chá em 60 ml de água', cada: 12, dias: 15, grupo: 'separado' }
];

// med: 1ª dose dos remédios | ina: 1ª inalação | sep: horas de espera do carvão e do Metamucil
const PLANO_INICIAL = { med: '2026-12-30T20:00', ina: '2026-12-30T20:00', sep: 2, t: 0 };
