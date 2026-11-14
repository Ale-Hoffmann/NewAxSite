// Catálogo do simulador: só dados (peças, tecidos, cores, grades, locais de estampa).
// Para mudar uma opção do simulador, mude aqui. As regras ficam em src/lib/regras.ts.
// Itens "a definir" ainda dependem da AX (ver Especificação no Obsidian).

import type {
  ContatoPreferido,
  Grade,
  GradeId,
  LocalDeEstampa,
  ModeloDePeca,
  Tecido,
  VersaoId,
} from "@/lib/tipos";

// Abadá fica fora até o pai definir a grade
export const pecas: ModeloDePeca[] = [
  { id: "tradicional", nome: "Camiseta tradicional", categoria: "camiseta", versoes: ["adulto", "infantil"], aceitaSublimacao: true, temManga: true },
  { id: "polo", nome: "Polo", categoria: "camiseta", versoes: ["masculina", "feminina", "infantil"], aceitaSublimacao: false, temManga: true },
  { id: "regata", nome: "Regata", categoria: "camiseta", versoes: ["masculina", "feminina", "infantil"], aceitaSublimacao: true, temManga: false },
  { id: "babylook", nome: "Babylook", categoria: "camiseta", versoes: ["feminina"], aceitaSublimacao: true, temManga: true },
  // Moletom não aceita sublimação (nenhum tipo)
  { id: "careca", nome: "Moletom careca", categoria: "moletom", versoes: ["adulto", "infantil"], aceitaSublimacao: false, temManga: true },
  { id: "aberto", nome: "Moletom aberto", categoria: "moletom", versoes: ["adulto", "infantil"], aceitaSublimacao: false, temManga: true },
  { id: "canguru", nome: "Moletom canguru", categoria: "moletom", versoes: ["adulto", "infantil"], aceitaSublimacao: false, temManga: true },
  { id: "colegial", nome: "Moletom colegial", categoria: "moletom", versoes: ["adulto", "infantil"], aceitaSublimacao: false, temManga: true },
];

export const versoes: Record<VersaoId, string> = {
  adulto: "Adulto",
  infantil: "Infantil",
  masculina: "Masculina",
  feminina: "Feminina",
};

// Sublimação só em poliéster ou dry
export const tecidos: Tecido[] = [
  { id: "poliviscose", nome: "Poliviscose", categoria: "camiseta", aceitaSublimacao: false },
  { id: "poliester", nome: "Poliéster", categoria: "camiseta", aceitaSublimacao: true },
  { id: "algodao", nome: "Algodão", categoria: "camiseta", aceitaSublimacao: false },
  { id: "dry", nome: "Dry", categoria: "camiseta", aceitaSublimacao: true },
  { id: "piquet", nome: "Piquet", categoria: "camiseta", aceitaSublimacao: false },
  { id: "moletom", nome: "Moletom", categoria: "moletom", aceitaSublimacao: false },
  { id: "malha-colegial", nome: "Malha colegial", categoria: "moletom", aceitaSublimacao: false },
];

// A DEFINIR: quais tecidos valem para cada modelo. Por enquanto, todos os da categoria ficam liberados.
export const tecidosADefinir = true;

// A DEFINIR: lista provisória de cores
export const cores = ["Branca", "Preta", "Azul-marinho", "Cinza"];
export const coresADefinir = true;

// Polo e regata femininas usam a grade adulta (confirmado)
export const grades: Record<GradeId, Grade> = {
  adulta: { tamanhos: ["PP", "P", "M", "G", "GG", "G1", "G2", "G3"], temEspecial: true },
  infantil: { tamanhos: ["01", "02", "04", "06", "08", "10", "12", "14", "16"], temEspecial: false },
  babylook: { tamanhos: ["PP", "P", "M", "G", "G1"], temEspecial: false },
};

export const locais: LocalDeEstampa[] = [
  { id: "peito", nome: "Peito" },
  { id: "costas", nome: "Costas" },
  { id: "barra", nome: "Barra" },
  { id: "manga-esquerda", nome: "Manga esquerda" },
  { id: "manga-direita", nome: "Manga direita" },
  { id: "mangas-iguais", nome: "Mangas iguais", dica: "A mesma arte nos dois lados" },
  { id: "completa", nome: "Camiseta completa (sublimação)", dica: "Sublimação na peça inteira" },
];

export const arquivos = {
  maxPorLocal: 3,
  maxBytes: 25 * 1024 * 1024, // 25MB
  // Conferido pela extensão do nome do arquivo ("jpeg" é o mesmo que "jpg")
  extensoes: ["png", "jpg", "jpeg", "pdf", "ai", "eps", "svg", "cdr"],
  vetoriais: ["ai", "eps", "cdr", "svg", "pdf"],
};

export const contatosPreferidos: { id: ContatoPreferido; nome: string }[] = [
  { id: "whatsapp", nome: "WhatsApp" },
  { id: "ligacao", nome: "Ligação" },
  { id: "email", nome: "E-mail" },
];

// Mínimo de peças no pedido todo (não por tamanho nem por peça)
export const PEDIDO_MINIMO = 10;
