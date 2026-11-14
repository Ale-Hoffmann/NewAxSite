"use client";

import { useRef, useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Typography from "@mui/material/Typography";
import { pecaVazia, validarEtapa1 } from "@/lib/regras";
import type { ArtesPorLocal, PecaDoPedido } from "@/lib/tipos";
import TodoTag from "../TodoTag";
import BarraResumoCelular from "./BarraResumoCelular";
import EtapaPecas from "./EtapaPecas";
import EtapasNav from "./EtapasNav";
import ListaDoQueFalta from "./ListaDoQueFalta";
import ResumoPedido from "./ResumoPedido";

const ETAPAS = ["Peças e quantidades", "Arte", "Seus dados"];

// As artes chegam na sub-etapa 3.4; até lá o resumo recebe "nenhuma arte"
const SEM_ARTES: ArtesPorLocal = {};

// Componente principal do simulador: guarda o pedido e qual etapa está aberta.
// É o único com "use client": precisa do navegador para reagir aos cliques e ao que o cliente digita.
export default function Simulador() {
  const [pecas, setPecas] = useState<PecaDoPedido[]>(() => [pecaVazia("peca-inicial")]);
  const [etapa, setEtapa] = useState(0);
  const [tentouAvancar, setTentouAvancar] = useState(false);
  const topo = useRef<HTMLDivElement>(null);
  const artes = SEM_ARTES;

  // As regras dizem o que falta em cada etapa (as etapas 2 e 3 chegam nas sub-etapas 3.4 e 3.5)
  const faltaPorEtapa = [validarEtapa1({ pecas }), [], []];
  const concluidas = faltaPorEtapa.map((f) => f.length === 0);
  const liberadas = ETAPAS.map((_, i) => i <= etapa || concluidas.slice(0, i).every(Boolean));
  const falta = faltaPorEtapa[etapa];

  function irPara(indice: number) {
    setEtapa(indice);
    setTentouAvancar(false);
    topo.current?.scrollIntoView({ behavior: "smooth", block: "start" });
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

        {etapa === 0 ? (
          <EtapaPecas pecas={pecas} onChange={setPecas} />
        ) : (
          <Card variant="outlined" sx={{ borderRadius: 3, p: 3, display: "flex", flexDirection: "column", gap: 1, alignItems: "flex-start" }}>
            <TodoTag>em construção</TodoTag>
            <Typography variant="h3" sx={{ fontSize: 20 }}>
              {ETAPAS[etapa]}
            </Typography>
            <Typography sx={{ color: "text.secondary" }}>Esta etapa ainda está sendo construída.</Typography>
          </Card>
        )}

        {etapa === 0 && tentouAvancar && <ListaDoQueFalta itens={falta} />}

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
