import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Card from "@mui/material/Card";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import { AVISOS, opcoesLocais } from "@/lib/regras";
import type { ArtesPorLocal, LocalId, ObservacoesPorLocal, PecaDoPedido } from "@/lib/tipos";
import BlocoLocal, { type ArquivoEscolhido } from "./BlocoLocal";

type Props = {
  pecas: PecaDoPedido[];
  artes: ArtesPorLocal;
  observacoes: string;
  previas: Record<string, string | null>;
  onAdicionar: (local: LocalId, novos: ArquivoEscolhido[]) => void;
  onRemover: (local: LocalId, id: string) => void;
  onObservacoes: (texto: string) => void;
  observacoesPorLocal: ObservacoesPorLocal;
  onObservacaoLocal: (local: LocalId, texto: string) => void;
};

// Etapa 2: arte e observação por local de estampa + observações gerais do pedido
export default function EtapaArte({
  pecas,
  artes,
  observacoes,
  previas,
  onAdicionar,
  onRemover,
  onObservacoes,
  observacoesPorLocal,
  onObservacaoLocal,
}: Props) {
  // As regras dizem quais locais estão liberados (camiseta completa, mangas iguais x separadas)
  const locais = opcoesLocais({ pecas, artes });

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
      <Alert severity="info">{AVISOS.artesDoPedido}</Alert>

      <Card variant="outlined" sx={{ borderRadius: 3, px: { xs: 2, sm: 2.5 }, py: 0.5 }}>
        {locais.map((local, i) => (
          <Box key={local.id}>
            {i > 0 && <Divider />}
            <BlocoLocal
              local={local}
              arquivos={artes[local.id] ?? []}
              previas={previas}
              onAdicionar={(novos) => onAdicionar(local.id, novos)}
              onRemover={(id) => onRemover(local.id, id)}
              observacao={observacoesPorLocal[local.id] ?? ""}
              onObservacao={(texto) => onObservacaoLocal(local.id, texto)}
            />
          </Box>
        ))}
      </Card>

      <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
        {AVISOS.dicaVetor} Formatos aceitos: PNG, JPG, PDF, AI, EPS, SVG e CDR, até 25MB cada.
      </Typography>

      <Card variant="outlined" sx={{ borderRadius: 3, p: { xs: 2, sm: 2.5 }, display: "flex", flexDirection: "column", gap: 1.5 }}>
        <Box>
          <Typography component="label" htmlFor="observacoes" sx={{ fontWeight: 700 }}>
            Observações gerais do pedido
          </Typography>
          <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
            Prazo, entrega ou a ideia geral. Sem arte pronta? Descreva aqui ou nas observações de cada local.
          </Typography>
        </Box>
        <TextField
          id="observacoes"
          multiline
          minRows={4}
          fullWidth
          value={observacoes}
          onChange={(e) => onObservacoes(e.target.value)}
          placeholder="Ex.: logo da empresa no peito, em branco, e o nome do evento nas costas."
        />
      </Card>
    </Box>
  );
}
