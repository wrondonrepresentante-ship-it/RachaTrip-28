
// Dicionário de Palavras-chave (SEM ACENTOS/LOWERCASE) mapeadas para IDs de Categoria
// Os valores (ex: 'food', 'health') devem bater com os IDs em constants.ts
const KEYWORD_MAP: Record<string, Record<string, string>> = {
  // Contexto: CHURRASCO (BBQ)
  'BBQ': {
    // Açougue / Comida
    'carne': 'food', 'picanha': 'food', 'linguica': 'food', 'frango': 'food', 
    'costela': 'food', 'asinha': 'food', 'coracao': 'food', 'pao': 'food', 'alho': 'food',
    // Bebidas
    'cerveja': 'drinks', 'refrigerante': 'drinks', 'refri': 'drinks', 'agua': 'drinks', 
    'suco': 'drinks', 'heineken': 'drinks', 'vodka': 'drinks', 'gin': 'drinks', 
    'bebida': 'drinks', 'fardo': 'drinks', 'litrao': 'drinks',
    // Insumos
    'carvao': 'groceries', 'gelo': 'groceries', 'sal': 'groceries', 'copo': 'groceries', 
    'prato': 'groceries', 'guardanapo': 'groceries', 'acendedor': 'groceries', 'alcool': 'groceries',
    // Transporte
    'uber': 'transport', 'gasolina': 'transport'
  },

  // Contexto: REFORMA/OBRA (RENOVATION)
  'RENOVATION': {
    // Material de Construção
    'cimento': 'construction', 'areia': 'construction', 'tinta': 'construction', 
    'piso': 'construction', 'tijolo': 'construction', 'revestimento': 'construction', 
    'argamassa': 'construction', 'massa': 'construction', 'fio': 'construction', 
    'cano': 'construction', 'telha': 'construction', 'madeira': 'construction', 
    'ferro': 'construction', 'gesso': 'construction', 'brita': 'construction',
    // Mão de Obra
    'pedreiro': 'services', 'pintor': 'services', 'ajudante': 'services', 
    'diaria': 'services', 'eletricista': 'services', 'encanador': 'services',
    'mestre': 'services', 'empreiteiro': 'services', 'arquiteto': 'services',
    // Serviços Gerais
    'frete': 'services', 'cacamba': 'services', 'entulho': 'services',
    // Alimentação da Equipe
    'almoco': 'food', 'marmita': 'food', 'cafe': 'food'
  },

  // Contexto: GUARDA/FILHOS (CHILD_SUPPORT)
  'CHILD_SUPPORT': {
    // Educação
    'escola': 'education', 'mensalidade': 'education', 'livro': 'education', 
    'uniforme': 'education', 'material': 'education', 'matricula': 'education', 
    'colegio': 'education', 'escolar': 'education', 'curso': 'education', 'ingles': 'education',
    // Saúde
    'medico': 'health', 'dentista': 'health', 'vacina': 'health', 'remedio': 'health', 
    'farmacia': 'health', 'plano': 'health', 'terapia': 'health', 'psicologo': 'health', 
    'exame': 'health', 'consulta': 'health',
    // Vestuário
    'tenis': 'clothing', 'roupa': 'clothing', 'sapato': 'clothing', 
    'fralda': 'clothing', 'camiseta': 'clothing', 'short': 'clothing',
    // Lazer
    'cinema': 'entertainment', 'parque': 'entertainment', 'brinquedo': 'entertainment', 
    'festa': 'entertainment', 'aniversario': 'entertainment',
    // Alimentação
    'lanche': 'food', 'almoco': 'food', 'leite': 'groceries', 'mercado': 'groceries', 
    'mamadeira': 'groceries'
  },

  // Contexto: BARCO/BEM (BOAT)
  'BOAT': {
    // Combustível
    'gasolina': 'fuel', 'diesel': 'fuel', 'abastecimento': 'fuel', 'tanque': 'fuel', 'posto': 'fuel',
    // Aluguel/Estadia
    'marina': 'services', 'vaga': 'services', 'aluguel': 'services', 'seguro': 'services', 'mensalidade': 'services',
    // Mão de Obra
    'marinheiro': 'services', 'limpeza': 'services', 'lavagem': 'services', 'proana': 'services',
    // Manutenção
    'motor': 'maintenance', 'peca': 'maintenance', 'oleo': 'maintenance', 
    'revisao': 'maintenance', 'conserto': 'maintenance', 'filtro': 'maintenance', 'bateria': 'maintenance',
    // Consumo a bordo
    'gelo': 'groceries', 'bebida': 'drinks', 'lanche': 'food'
  },
  
  // Contexto: VIAGEM (TRIP) - Default fallback
  'TRIP': {
      'uber': 'transport', 'taxi': 'transport', 'onibus': 'transport', 'metro': 'transport', 
      'trem': 'transport', 'passagem': 'flights', 'voo': 'flights',
      'hotel': 'accommodation', 'airbnb': 'accommodation', 'pousada': 'accommodation', 'hostel': 'accommodation',
      'jantar': 'food', 'almoco': 'food', 'cafe': 'food', 'restaurante': 'food',
      'museu': 'entertainment', 'ingresso': 'entertainment', 'passeio': 'entertainment', 'show': 'entertainment'
  }
};

/**
 * Remove acentos e caracteres especiais para comparação.
 * Ex: "Pão de Alho" -> "pao de alho"
 */
const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, "");
};

/**
 * Prediz a categoria com base na descrição e no tipo do grupo.
 * Usa lógica de "contains" comparando texto normalizado com chaves normalizadas.
 */
export const predictCategory = (description: string, groupType: string): string | null => {
  if (!description) return null;

  const normalizedDesc = normalizeText(description);
  
  // 1. Seleciona o mapa do contexto (ou usa TRIP como base)
  const contextMap = KEYWORD_MAP[groupType] || KEYWORD_MAP['TRIP'];
  
  // 2. Itera sobre as chaves do mapa (que já estão sem acento)
  for (const keyword of Object.keys(contextMap)) {
    // Se a descrição digitada contém a palavra chave
    if (normalizedDesc.includes(keyword)) {
      return contextMap[keyword];
    }
  }

  // 3. Fallback: Se não achou no contexto específico, busca no genérico (TRIP)
  if (groupType !== 'TRIP') {
      const fallbackMap = KEYWORD_MAP['TRIP'];
      for (const keyword of Object.keys(fallbackMap)) {
          if (normalizedDesc.includes(keyword)) {
              return fallbackMap[keyword];
          }
      }
  }

  return null;
};
