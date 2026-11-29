"use client";

import { useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Collapse from "@mui/material/Collapse";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import { arquivos as regrasArquivos } from "@/data/catalogo";
import { AVISOS, validarArquivo, type OpcaoLocal } from "@/lib/regras";
import type { ArquivoArte } from "@/lib/tipos";
import { novoId } from "./ids";
import ItemArquivo from "./ItemArquivo";

// Um arquivo que passou nas regras: os dados do pedido + o arquivo de verdade (fica só no navegador)
export type ArquivoEscolhido = { arte: ArquivoArte; arquivo: File };

type Props = {
  local: OpcaoLocal;
  arquivos: ArquivoArte[];
  previas: Record<string, string | null>;
  onAdicionar: (novos: ArquivoEscolhido[]) => void;
  onRemover: (id: string) => void;
  observacao: string;
  onObservacao: (texto: string) => void;
};

// O seletor de arquivos só mostra os formatos aceitos (as regras conferem de novo depois)
const ACEITOS = regrasArquivos.extensoes.map((e) => `.${e}`).join(",");

// Um local de estampa (ex.: Peito) com o botão de enviar e a lista de arquivos dele
export default function BlocoLocal({ local, arquivos, previas, onAdicionar, onRemover, observacao, onObservacao }: Props) {
  const [erros, setErros] = useState<string[]>([]);
  // A observação começa aberta se já tiver texto, para nada ficar escondido sem o cliente ver
  const [obsAberta, setObsAberta] = useState(observacao.trim().length > 0);
  const temObservacao = observacao.trim().length > 0;
  const idObs = `obs-${local.id}`;
  const input = useRef<HTMLInputElement>(null);
  const cheio = arquivos.length >= regrasArquivos.maxPorLocal;

  function escolher(lista: FileList | null) {
    if (!lista) return;
    const aceitos: ArquivoEscolhido[] = [];
    const problemas: string[] = [];
    for (const arquivo of Array.from(lista)) {
      const arte = { id: novoId("arte"), nome: arquivo.name, tamanhoBytes: arquivo.size };
      // Conta os que já estão no local + os aceitos agora, para o limite de 3
      const problema = validarArquivo(arte, arquivos.length + aceitos.length);
      if (problema) {
        problemas.push(problema === AVISOS.formatoErrado ? `${arquivo.name}: ${problema}` : problema);
      } else {
        aceitos.push({ arte, arquivo });
      }
    }
    setErros([...new Set(problemas)]);
    if (aceitos.length > 0) onAdicionar(aceitos);
    // Limpa o seletor para o cliente poder escolher o mesmo arquivo de novo
    if (input.current) input.current.value = "";
  }

  return (
    <Box
      component="section"
      aria-label={local.nome}
      sx={{ py: 2, display: "flex", flexDirection: "column", gap: 1.25, opacity: local.ativo ? 1 : 0.6 }}
    >
      <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
        <Box sx={{ minWidth: 0 }}>
          <Typography sx={{ fontWeight: 700 }}>{local.nome}</Typography>
          {local.dica && <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{local.dica}</Typography>}
        </Box>
        <Button
          component="label"
          variant="outlined"
          size="small"
          startIcon={<UploadFileIcon />}
          disabled={!local.ativo || cheio}
          sx={{ flexShrink: 0 }}
        >
          {arquivos.length > 0 ? "Adicionar" : "Enviar arte"}
          <input
            ref={input}
            type="file"
            hidden
            multiple
            accept={ACEITOS}
            onChange={(e) => escolher(e.target.files)}
          />
        </Button>
      </Box>

      {!local.ativo && local.motivo && (
        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{local.motivo}</Typography>
      )}

      {arquivos.length > 0 && (
        <Box component="ul" sx={{ listStyle: "none", m: 0, p: 0, display: "flex", flexDirection: "column", gap: 1 }}>
          {arquivos.map((a) => (
            <ItemArquivo
              key={a.id}
              arquivo={a}
              previa={previas[a.id] ?? null}
              onRemover={() => {
                setErros([]);
                onRemover(a.id);
              }}
            />
          ))}
        </Box>
      )}

      {cheio && local.ativo && (
        <Typography sx={{ fontSize: 13, color: "text.secondary" }}>{AVISOS.limiteArquivos}</Typography>
      )}

      {erros.length > 0 && (
        <Alert severity="error" onClose={() => setErros([])}>
          {erros.map((e) => (
            <div key={e}>{e}</div>
          ))}
        </Alert>
      )}

      {/* Observação só deste local: abre e fecha para não poluir a tela */}
      <Box>
        <Button
          size="small"
          onClick={() => setObsAberta((v) => !v)}
          disabled={!local.ativo}
          aria-expanded={obsAberta}
          aria-controls={idObs}
          endIcon={
            <ExpandMoreIcon sx={{ transform: obsAberta ? "rotate(180deg)" : "none", transition: "transform 0.2s" }} />
          }
          sx={{ px: 0.5, textTransform: "none" }}
        >
          Observações deste local{!obsAberta && temObservacao ? " (preenchida)" : ""}
        </Button>
        <Collapse in={obsAberta && local.ativo}>
          <TextField
            id={idObs}
            multiline
            minRows={2}
            fullWidth
            size="small"
            value={observacao}
            onChange={(e) => onObservacao(e.target.value)}
            placeholder="Ex.: tamanho, cor ou posição desta arte."
            slotProps={{ htmlInput: { "aria-label": `Observações: ${local.nome}` } }}
            sx={{ mt: 1 }}
          />
        </Collapse>
      </Box>
    </Box>
  );
}
