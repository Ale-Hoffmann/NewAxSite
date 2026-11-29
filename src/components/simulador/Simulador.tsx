"use client";

import { useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import { extensao, limparArtesInvalidas, pecaVazia, validarEtapa1, validarEtapa2 } from "@/lib/regras";
import type { ArtesPorLocal, LocalId, ObservacoesPorLocal, PecaDoPedido } from "@/lib/tipos";
import TodoTag from "../TodoTag";
import BarraResumoCelular from "./BarraResumoCelular";
import type { ArquivoEscolhido } from "./BlocoLocal";
import EtapaArte from "./EtapaArte";
import EtapaPecas from "./EtapaPecas";
import EtapasNav from "./EtapasNav";
import ListaDoQueFalta from "./ListaDoQueFalta";
import ResumoPedido from "./ResumoPedido";

const ETAPAS = ["Peças e quantidades", "Arte", "Seus dados"];

// Só estes formatos ganham miniatura (vetores e PDF nunca são desenhados na página)
const COM_PREVIA = ["png", "jpg", "jpeg"];

// Componente principal do simulador: guarda o pedido e qual etapa está aberta.
// É o único com "use client": precisa do navegador para reagir aos cliques e ao que o cliente digita.
export default function Simulador() {
  const [pecas, setPecas] = useState<PecaDoPedido[]>(() => [pecaVazia("peca-inicial")]);
  const [etapa, setEtapa] = useState(0);
  const [tentouAvancar, setTentouAvancar] = useState(false);
  const [artes, setArtes] = useState<ArtesPorLocal>({});
  const [observacoes, setObservacoes] = useState("");
  const [observacoesPorLocal, setObservacoesPorLocal] = useState<ObservacoesPorLocal>({});
  // Miniaturas das imagens: um endereço temporário ("blob:") que só existe neste navegador
  const [previas, setPrevias] = useState<Record<string, string | null>>({});
  // Arquivos da camiseta completa que saíram porque o pedido deixou de ser todo sublimação
  const [removidosCompleta, setRemovidosCompleta] = useState<string[]>([]);
  const topo = useRef<HTMLDivElement>(null);

  // As regras dizem o que falta em cada etapa (a etapa 3 chega na sub-etapa 3.5)
  const faltaPorEtapa = [validarEtapa1({ pecas }), validarEtapa2({ artes, observacoes, observacoesPorLocal }), []];
  const concluidas = faltaPorEtapa.map((f) => f.length === 0);
  const liberadas = ETAPAS.map((_, i) => i <= etapa || concluidas.slice(0, i).every(Boolean));
  const falta = faltaPorEtapa[etapa];

  function irPara(indice: number) {
    setEtapa(indice);
    setTentouAvancar(false);
    topo.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // Libera a memória das miniaturas que não vão mais aparecer
  function soltarPrevias(ids: string[]) {
    for (const id of ids) {
      const url = previas[id];
      if (url) URL.revokeObjectURL(url);
    }
    setPrevias((atual) => Object.fromEntries(Object.entries(atual).filter(([id]) => !ids.includes(id))));
  }

  // Toda mudança nas peças passa por aqui: se a camiseta completa deixou de valer
  // (alguma peça não é mais sublimação), os arquivos e a observação dela saem e o cliente é avisado
  function mudarPecas(novas: PecaDoPedido[]) {
    setPecas(novas);
    const limpo = limparArtesInvalidas({ pecas: novas, artes, observacoesPorLocal });
    if (limpo.removidos.length > 0) {
      soltarPrevias((artes.completa ?? []).map((a) => a.id));
      setArtes(limpo.artes);
      setObservacoesPorLocal(limpo.observacoesPorLocal);
      setRemovidosCompleta(limpo.removidos);
    }
  }

  function mudarObservacaoLocal(local: LocalId, texto: string) {
    setObservacoesPorLocal((atual) => ({ ...atual, [local]: texto }));
  }

  function adicionarArtes(local: LocalId, novos: ArquivoEscolhido[]) {
    setArtes((atual) => ({ ...atual, [local]: [...(atual[local] ?? []), ...novos.map((n) => n.arte)] }));
    setPrevias((atual) => ({
      ...atual,
      ...Object.fromEntries(
        novos.map((n) => [n.arte.id, COM_PREVIA.includes(extensao(n.arte.nome)) ? URL.createObjectURL(n.arquivo) : null]),
      ),
    }));
  }

  function removerArte(local: LocalId, id: string) {
    soltarPrevias([id]);
    setArtes((atual) => {
      const novas = { ...atual, [local]: (atual[local] ?? []).filter((a) => a.id !== id) };
      if (novas[local]?.length === 0) delete novas[local]; // local sem arquivos sai da lista
      return novas;
    });
  }

  function continuar() {
    setTentouAvancar(true);
    if (falta.length === 0 && etapa < ETAPAS.length - 1) irPara(etapa + 1);
  }

  return (
    // Celular: uma coluna (o resumo fica na barra de baixo).
    // Computador: etapas à esquerda e resumo fixo à direita.
    <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", md: "minmax(0, 1fr) 320px" }, gap: 4, alignItems: "start" }}>
      <Box ref={topo} sx={{ display: "flex", flexDirection: "column", gap: 3, scrollMarginTop: 80, minWidth: 0 }}>
        <EtapasNav etapas={ETAPAS} atual={etapa} liberadas={liberadas} concluidas={concluidas} onIr={irPara} />

        {removidosCompleta.length > 0 && (
          <Alert severity="warning" onClose={() => setRemovidosCompleta([])}>
            Removemos a arte da camiseta completa ({removidosCompleta.join(", ")}), porque agora nem todas as peças do
            pedido são sublimação.
          </Alert>
        )}

        {etapa === 0 ? (
          <EtapaPecas pecas={pecas} onChange={mudarPecas} />
        ) : etapa === 1 ? (
          <EtapaArte
            pecas={pecas}
            artes={artes}
            observacoes={observacoes}
            previas={previas}
            onAdicionar={adicionarArtes}
            onRemover={removerArte}
            onObservacoes={setObservacoes}
            observacoesPorLocal={observacoesPorLocal}
            onObservacaoLocal={mudarObservacaoLocal}
          />
        ) : (
          <Card variant="outlined" sx={{ borderRadius: 3, p: 3, display: "flex", flexDirection: "column", gap: 1, alignItems: "flex-start" }}>
            <TodoTag>em construção</TodoTag>
            <Typography variant="h3" sx={{ fontSize: 20 }}>
              {ETAPAS[etapa]}
            </Typography>
            <Typography sx={{ color: "text.secondary" }}>Esta etapa ainda está sendo construída.</Typography>
          </Card>
        )}

        {etapa < 2 && tentouAvancar && <ListaDoQueFalta itens={falta} />}

        <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1.5 }}>
          {etapa > 0 ? (
            <Button variant="outlined" size="large" onClick={() => irPara(etapa - 1)}>
              Voltar
            </Button>
          ) : (
            <span />
          )}
          {etapa < ETAPAS.length - 1 && (
            <Button variant="contained" size="large" disableElevation onClick={continuar} sx={{ minWidth: 160 }}>
              Continuar
            </Button>
          )}
        </Box>
      </Box>

      {/* Resumo lateral (só no computador). "sticky" faz ele acompanhar a rolagem,
          parando logo abaixo do cabeçalho (68px de altura + uma folga). */}
      <Card
        component="aside"
        aria-label="Resumo do pedido"
        variant="outlined"
        sx={{ display: { xs: "none", md: "block" }, position: "sticky", top: 92, borderRadius: 3, p: 2.5 }}
      >
        <Typography variant="h3" sx={{ fontSize: 18, mb: 2 }}>
          Resumo do pedido
        </Typography>
        <ResumoPedido pecas={pecas} artes={artes} />
      </Card>

      <BarraResumoCelular pecas={pecas} artes={artes} />
    </Box>
  );
}
