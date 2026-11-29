// Tipos do pedido do simulador.
// Espelham o "Modelo de dados" do Obsidian (como o pedido será guardado no banco).
// Os campos que o cliente ainda não escolheu ficam como null.

export type Categoria = "camiseta" | "moletom";

export type PecaId = "tradicional" | "polo" | "regata" | "babylook" | "careca" | "aberto" | "canguru" | "colegial";

export type VersaoId = "adulto" | "infantil" | "masculina" | "feminina";

export type TipoTrabalho = "serigrafia" | "sublimacao";

export type TecidoId = "poliviscose" | "poliester" | "algodao" | "dry" | "piquet" | "moletom" | "malha-colegial";

export type GradeId = "adulta" | "infantil" | "babylook";

export type LocalId =
  | "peito"
  | "costas"
  | "barra"
  | "manga-esquerda"
  | "manga-direita"
  | "mangas-iguais"
  | "completa";

export type ContatoPreferido = "whatsapp" | "ligacao" | "email";

// Itens do catálogo (src/data/catalogo.ts)
export type ModeloDePeca = {
  id: PecaId;
  nome: string;
  categoria: Categoria;
  versoes: VersaoId[];
  aceitaSublimacao: boolean;
  temManga: boolean;
};

export type Tecido = {
  id: TecidoId;
  nome: string;
  categoria: Categoria;
  aceitaSublimacao: boolean;
};

export type Grade = {
  tamanhos: string[];
  temEspecial: boolean;
};

export type LocalDeEstampa = {
  id: LocalId;
  nome: string;
  dica?: string;
};

// Peça sob medida: o cliente informa as medidas em centímetros
export type Especial = {
  id: string;
  larguraCm: number | null;
  comprimentoCm: number | null;
  quantidade: number;
};

// Uma peça do pedido (ex.: 20 polos masculinas em serigrafia)
export type PecaDoPedido = {
  id: string;
  peca: PecaId | null;
  versao: VersaoId | null;
  tipoTrabalho: TipoTrabalho | null;
  tecido: TecidoId | null;
  cor: string | null;
  quantidades: Record<string, number>; // tamanho -> quantidade, ex.: { M: 10, G: 10 }
  especiais: Especial[];
};

// Só o nome e o tamanho: o arquivo em si fica na tela (e depois vai para o servidor)
export type ArquivoArte = {
  id: string; // para remover o arquivo certo da lista
  nome: string;
  tamanhoBytes: number;
};

export type ArtesPorLocal = Partial<Record<LocalId, ArquivoArte[]>>;

// Observação de cada local (ex.: Peito: "logo em branco, 10 cm"), além da observação geral do pedido
export type ObservacoesPorLocal = Partial<Record<LocalId, string>>;

export type DadosCliente = {
  nome: string;
  whatsapp: string;
  email: string;
  cidade: string;
  contatoPreferido: ContatoPreferido | null;
  aceitePrivacidade: boolean;
};

export type Pedido = {
  pecas: PecaDoPedido[];
  artes: ArtesPorLocal; // as artes valem para o pedido todo, não para uma peça
  observacoes: string; // observação geral (prazo, entrega, ideia geral)
  observacoesPorLocal: ObservacoesPorLocal;
  cliente: DadosCliente;
};
