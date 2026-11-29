// Regras de negócio do simulador, como funções puras.
// Puras = recebem dados e devolvem um resultado, sem mexer no que receberam.
// NÃO importe React, MUI nem nada do navegador aqui: na Etapa 5 o servidor
// vai usar este mesmo arquivo para conferir o pedido antes de salvar.

import { arquivos, grades, locais, PEDIDO_MINIMO, pecas, tecidos } from "@/data/catalogo";
import type {
  ArquivoArte,
  ArtesPorLocal,
  DadosCliente,
  Especial,
  GradeId,
  LocalDeEstampa,
  LocalId,
  ModeloDePeca,
  ObservacoesPorLocal,
  Pedido,
  PecaDoPedido,
  PecaId,
  Tecido,
  TecidoId,
  TipoTrabalho,
  VersaoId,
} from "./tipos";

// ---------- Textos dos avisos (exatos, do guia) ----------

export const AVISOS = {
  minimo: (faltam: number) => `Pedido mínimo: 10 peças. Faltam ${faltam}.`,
  polo: "Polo não tem sublimação.",
  moletom: "Moletom não tem sublimação.",
  tecidoBloqueado: "Sublimação só em poliéster ou dry.",
  completaIndisponivel: "A estampa completa só aparece quando todas as peças do pedido são sublimação.",
  regataManga: "A arte da manga não se aplica às regatas.",
  artesDoPedido: "Estas artes valem para todas as peças do pedido. Quer uma estampa diferente? Faça um novo pedido.",
  dicaVetor: "Tem a arte em vetor (AI, EPS, CDR, SVG, PDF)? Prefira enviar assim, a estampa fica melhor.",
  arquivoGrande: (nome: string) => `O arquivo ${nome} passa de 25MB.`,
  formatoErrado: "Formato não aceito. Envie PNG, JPG, PDF, AI, EPS, SVG ou CDR.",
  limiteArquivos: "Até 3 arquivos por local.",
  semArteNemDescricao: "Envie pelo menos uma arte ou descreva a sua ideia nas observações.",
  mangasIguaisEscolhidas: "Você escolheu mangas iguais. Remova esses arquivos para enviar cada manga separada.",
  mangasSeparadasEscolhidas: "Você já enviou arte para cada manga. Remova esses arquivos para usar mangas iguais.",
};

// ---------- Ajudantes do catálogo ----------

export function buscarPeca(id: PecaId | null): ModeloDePeca | undefined {
  return pecas.find((p) => p.id === id);
}

export function buscarTecido(id: TecidoId | null): Tecido | undefined {
  return tecidos.find((t) => t.id === id);
}

// Peça em branco, para o cliente começar a preencher
export function pecaVazia(id: string): PecaDoPedido {
  return { id, peca: null, versao: null, tipoTrabalho: null, tecido: null, cor: null, quantidades: {}, especiais: [] };
}

// ---------- Regras 1 e 2: total e mínimo ----------

export function totalDaPeca(peca: PecaDoPedido): number {
  const daGrade = Object.values(peca.quantidades).reduce((soma, q) => soma + (q || 0), 0);
  const dasEspeciais = peca.especiais.reduce((soma, e) => soma + (e.quantidade || 0), 0);
  return daGrade + dasEspeciais;
}

export function totalDoPedido(pecasDoPedido: PecaDoPedido[]): number {
  return pecasDoPedido.reduce((soma, p) => soma + totalDaPeca(p), 0);
}

export function faltamParaMinimo(pecasDoPedido: PecaDoPedido[]): number {
  return Math.max(0, PEDIDO_MINIMO - totalDoPedido(pecasDoPedido));
}

export function atingiuMinimo(pecasDoPedido: PecaDoPedido[]): boolean {
  return faltamParaMinimo(pecasDoPedido) === 0;
}

// ---------- Grades ----------

// Infantil → grade infantil; babylook → grade babylook; o resto → grade adulta
export function gradeDaPeca(peca: Pick<PecaDoPedido, "peca" | "versao">): GradeId | null {
  if (!peca.peca || !peca.versao) return null;
  if (peca.versao === "infantil") return "infantil";
  if (peca.peca === "babylook") return "babylook";
  return "adulta";
}

// ---------- Regras 3 a 6: campos da peça ----------

export type Opcao<T> = { id: T; nome: string; ativo: boolean; motivo: string | null };

// Regra 4: sublimação aparece desativada (com explicação) na polo e no moletom
export function opcoesTipoTrabalho(pecaId: PecaId | null): Opcao<TipoTrabalho>[] {
  const modelo = buscarPeca(pecaId);
  let motivo: string | null = null;
  if (modelo && !modelo.aceitaSublimacao) {
    motivo = modelo.categoria === "moletom" ? AVISOS.moletom : AVISOS.polo;
  }
  return [
    { id: "serigrafia", nome: "Serigrafia", ativo: true, motivo: null },
    { id: "sublimacao", nome: "Sublimação", ativo: !!modelo?.aceitaSublimacao, motivo },
  ];
}

// Regra 5: em sublimação só poliéster e dry ficam ativos.
// Por enquanto todos os tecidos da categoria da peça ficam liberados (a definir).
export function opcoesTecido(pecaId: PecaId | null, tipo: TipoTrabalho | null): Opcao<TecidoId>[] {
  const modelo = buscarPeca(pecaId);
  if (!modelo) return [];
  return tecidos
    .filter((t) => t.categoria === modelo.categoria)
    .map((t) => {
      const ativo = tipo !== "sublimacao" || t.aceitaSublimacao;
      return { id: t.id, nome: t.nome, ativo, motivo: ativo ? null : AVISOS.tecidoBloqueado };
    });
}

// Quando a grade muda (ex.: adulto → infantil), guarda só os tamanhos que existem na nova grade
function ajustarGrade(antes: PecaDoPedido, depois: PecaDoPedido): PecaDoPedido {
  const gradeNova = gradeDaPeca(depois);
  if (gradeDaPeca(antes) === gradeNova) return depois;
  const tamanhos = gradeNova ? grades[gradeNova].tamanhos : [];
  const quantidades: Record<string, number> = {};
  for (const t of tamanhos) {
    if (antes.quantidades[t]) quantidades[t] = antes.quantidades[t];
  }
  const aceitaEspecial = gradeNova ? grades[gradeNova].temEspecial : false;
  return { ...depois, quantidades, especiais: aceitaEspecial ? depois.especiais : [] };
}

// Regra 3: ao trocar a peça, limpa os campos seguintes que deixaram de valer
export function trocarPeca(peca: PecaDoPedido, pecaId: PecaId): PecaDoPedido {
  const modelo = buscarPeca(pecaId);
  if (!modelo) return peca;
  const nova: PecaDoPedido = { ...peca, peca: pecaId };
  if (!nova.versao || !modelo.versoes.includes(nova.versao)) {
    nova.versao = modelo.versoes.length === 1 ? modelo.versoes[0] : null;
  }
  if (nova.tipoTrabalho === "sublimacao" && !modelo.aceitaSublimacao) {
    nova.tipoTrabalho = null;
  }
  const tecido = buscarTecido(nova.tecido);
  if (tecido && (tecido.categoria !== modelo.categoria || (nova.tipoTrabalho === "sublimacao" && !tecido.aceitaSublimacao))) {
    nova.tecido = null;
  }
  return ajustarGrade(peca, nova);
}

export function trocarVersao(peca: PecaDoPedido, versao: VersaoId | null): PecaDoPedido {
  return ajustarGrade(peca, { ...peca, versao });
}

// Regra 5: ao trocar para sublimação, se o tecido não serve, limpa a escolha
export function trocarTipoTrabalho(peca: PecaDoPedido, tipo: TipoTrabalho): PecaDoPedido {
  const tecido = buscarTecido(peca.tecido);
  const serve = !tecido || tipo !== "sublimacao" || tecido.aceitaSublimacao;
  return { ...peca, tipoTrabalho: tipo, tecido: serve ? peca.tecido : null };
}

// ---------- Regras 7, 8 e 11: locais de estampa ----------

export function temArquivos(artes: ArtesPorLocal, local: LocalId): boolean {
  return (artes[local]?.length ?? 0) > 0;
}

// Regra 7: camiseta completa só quando TODAS as peças são sublimação
export function completaDisponivel(pecasDoPedido: PecaDoPedido[]): boolean {
  return pecasDoPedido.length > 0 && pecasDoPedido.every((p) => p.tipoTrabalho === "sublimacao");
}

export type OpcaoLocal = LocalDeEstampa & { ativo: boolean; motivo: string | null };

// Regras 7 e 11: quais locais podem receber arte agora
export function opcoesLocais(pedido: Pick<Pedido, "pecas" | "artes">): OpcaoLocal[] {
  const iguais = temArquivos(pedido.artes, "mangas-iguais");
  const separadas = temArquivos(pedido.artes, "manga-esquerda") || temArquivos(pedido.artes, "manga-direita");

  return locais.map((local) => {
    let motivo: string | null = null;
    if (local.id === "completa" && !completaDisponivel(pedido.pecas)) {
      motivo = AVISOS.completaIndisponivel;
    } else if ((local.id === "manga-esquerda" || local.id === "manga-direita") && iguais) {
      motivo = AVISOS.mangasIguaisEscolhidas;
    } else if (local.id === "mangas-iguais" && separadas) {
      motivo = AVISOS.mangasSeparadasEscolhidas;
    }
    return { ...local, ativo: motivo === null, motivo };
  });
}

// Regra 7: se a camiseta completa deixou de valer, tira os arquivos e a observação dela
// e devolve o que saiu (nomes dos arquivos e "observação") para a tela avisar o cliente
export function limparArtesInvalidas(pedido: Pick<Pedido, "pecas" | "artes" | "observacoesPorLocal">): {
  artes: ArtesPorLocal;
  observacoesPorLocal: ObservacoesPorLocal;
  removidos: string[];
} {
  const temObservacao = (pedido.observacoesPorLocal.completa ?? "").trim().length > 0;
  if (completaDisponivel(pedido.pecas) || (!temArquivos(pedido.artes, "completa") && !temObservacao)) {
    return { artes: pedido.artes, observacoesPorLocal: pedido.observacoesPorLocal, removidos: [] };
  }
  const { completa = [], ...artes } = pedido.artes;
  const observacoesPorLocal = { ...pedido.observacoesPorLocal };
  delete observacoesPorLocal.completa;
  const removidos = completa.map((a) => a.nome);
  if (temObservacao) removidos.push("observação");
  return { artes, observacoesPorLocal, removidos };
}

// Regra 8: regata + arte na manga é permitido, mas com aviso no resumo
export function avisoRegataManga(pedido: Pick<Pedido, "pecas" | "artes">): string | null {
  const temRegata = pedido.pecas.some((p) => p.peca === "regata");
  const temManga = (["manga-esquerda", "manga-direita", "mangas-iguais"] as LocalId[]).some((l) =>
    temArquivos(pedido.artes, l),
  );
  return temRegata && temManga ? AVISOS.regataManga : null;
}

// ---------- Regra 10: arquivos ----------

export function extensao(nomeDoArquivo: string): string {
  const ponto = nomeDoArquivo.lastIndexOf(".");
  return ponto < 0 ? "" : nomeDoArquivo.slice(ponto + 1).toLowerCase();
}

export function ehVetor(nomeDoArquivo: string): boolean {
  return arquivos.vetoriais.includes(extensao(nomeDoArquivo));
}

// Devolve null se o arquivo pode entrar, ou o texto do problema
export function validarArquivo(arquivo: ArquivoArte, jaNoLocal: number): string | null {
  if (!arquivos.extensoes.includes(extensao(arquivo.nome))) return AVISOS.formatoErrado;
  if (arquivo.tamanhoBytes > arquivos.maxBytes) return AVISOS.arquivoGrande(arquivo.nome);
  if (jaNoLocal >= arquivos.maxPorLocal) return AVISOS.limiteArquivos;
  return null;
}

// ---------- Regra 12: especiais ----------

function inteiroPositivo(valor: number | null): boolean {
  return valor !== null && Number.isInteger(valor) && valor > 0;
}

// Devolve o que falta na linha (vazio = linha válida)
export function validarEspecial(especial: Especial): string[] {
  const falta: string[] = [];
  if (!inteiroPositivo(especial.larguraCm)) falta.push("largura");
  if (!inteiroPositivo(especial.comprimentoCm)) falta.push("comprimento");
  if (!inteiroPositivo(especial.quantidade)) falta.push("quantidade");
  return falta;
}

// Especificação: especiais com as mesmas medidas viram uma linha só, somando a quantidade
export function agruparEspeciais(especiais: Especial[]): Especial[] {
  const porMedida = new Map<string, Especial>();
  for (const e of especiais) {
    const chave = `${e.larguraCm}x${e.comprimentoCm}`;
    const existente = porMedida.get(chave);
    porMedida.set(chave, existente ? { ...existente, quantidade: existente.quantidade + e.quantidade } : { ...e });
  }
  return [...porMedida.values()];
}

// ---------- Regra 13: peça válida ----------

export function validarPeca(peca: PecaDoPedido): string[] {
  const falta: string[] = [];
  if (!peca.peca) falta.push("peça");
  if (!peca.versao) falta.push("versão");
  if (!peca.tipoTrabalho) falta.push("tipo de trabalho");
  if (!peca.tecido) falta.push("tecido");
  if (!peca.cor) falta.push("cor");
  if (totalDaPeca(peca) < 1) falta.push("pelo menos 1 unidade");
  return falta;
}

// ---------- Regra 14: arte ou descrição ----------

// A descrição pode estar na observação geral ou na de qualquer local (decidido em 29/11/2026)
export function temArteOuDescricao(pedido: Pick<Pedido, "artes" | "observacoes" | "observacoesPorLocal">): boolean {
  const temArte = Object.values(pedido.artes).some((lista) => (lista?.length ?? 0) > 0);
  const temDescricaoNoLocal = Object.values(pedido.observacoesPorLocal).some((texto) => (texto ?? "").trim().length > 0);
  return temArte || pedido.observacoes.trim().length > 0 || temDescricaoNoLocal;
}

// ---------- Etapa 3: dados do cliente ----------

// Formato básico (decidido em 13/11/2026): WhatsApp com DDD (10 ou 11 dígitos) e e-mail nome@dominio
export function validarCliente(cliente: DadosCliente): string[] {
  const falta: string[] = [];
  if (!cliente.nome.trim()) falta.push("Informe o seu nome.");
  const digitos = cliente.whatsapp.replace(/\D/g, "");
  if (digitos.length < 10 || digitos.length > 11) falta.push("WhatsApp com DDD: 10 ou 11 números.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cliente.email.trim())) falta.push("E-mail no formato nome@dominio.com.");
  if (!cliente.cidade.trim()) falta.push("Informe a sua cidade.");
  if (!cliente.contatoPreferido) falta.push("Escolha a forma de contato preferida.");
  if (!cliente.aceitePrivacidade) falta.push("Marque a caixinha de privacidade.");
  return falta;
}

// ---------- Conferência por etapa (lista vazia = pode avançar) ----------

export function validarEtapa1(pedido: Pick<Pedido, "pecas">): string[] {
  const falta: string[] = [];
  if (pedido.pecas.length === 0) falta.push("Adicione pelo menos uma peça.");
  pedido.pecas.forEach((peca, i) => {
    const daPeca = validarPeca(peca);
    if (daPeca.length) falta.push(`Peça ${i + 1}: falta ${daPeca.join(", ")}.`);
    peca.especiais.forEach((e, j) => {
      const daEspecial = validarEspecial(e);
      if (daEspecial.length) falta.push(`Peça ${i + 1}, especial ${j + 1}: falta ${daEspecial.join(", ")}.`);
    });
  });
  const faltam = faltamParaMinimo(pedido.pecas);
  if (faltam > 0) falta.push(AVISOS.minimo(faltam));
  return falta;
}

export function validarEtapa2(pedido: Pick<Pedido, "artes" | "observacoes" | "observacoesPorLocal">): string[] {
  return temArteOuDescricao(pedido) ? [] : [AVISOS.semArteNemDescricao];
}

export function validarEtapa3(pedido: Pick<Pedido, "cliente">): string[] {
  return validarCliente(pedido.cliente);
}

// O pedido inteiro: é esta que o servidor vai chamar na Etapa 5
export function validarPedido(pedido: Pedido): string[] {
  return [...validarEtapa1(pedido), ...validarEtapa2(pedido), ...validarEtapa3(pedido)];
}
