import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import AddIcon from "@mui/icons-material/Add";
import { AVISOS, faltamParaMinimo, pecaVazia } from "@/lib/regras";
import type { PecaDoPedido } from "@/lib/tipos";
import CartaoPeca from "./CartaoPeca";
import { novoId } from "./ids";

type Props = {
  pecas: PecaDoPedido[];
  onChange: (pecas: PecaDoPedido[]) => void;
};

// Etapa 1: as peças do pedido, a grade de cada uma e o total
export default function EtapaPecas({ pecas, onChange }: Props) {
  const faltam = faltamParaMinimo(pecas);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {pecas.map((peca, i) => (
        <CartaoPeca
          key={peca.id}
          peca={peca}
          numero={i + 1}
          podeRemover={pecas.length > 1}
          onChange={(nova) => onChange(pecas.map((p) => (p.id === peca.id ? nova : p)))}
          onRemover={() => onChange(pecas.filter((p) => p.id !== peca.id))}
        />
      ))}

      <Button
        variant="outlined"
        size="large"
        startIcon={<AddIcon />}
        onClick={() => onChange([...pecas, pecaVazia(novoId("peca"))])}
        sx={{ borderStyle: "dashed", borderWidth: 2, py: 1.5, "&:hover": { borderStyle: "dashed", borderWidth: 2 } }}
      >
        Adicionar outra peça
      </Button>

      {/* O total completo fica no resumo; aqui só o aviso do mínimo */}
      {faltam > 0 ? (
        <Alert severity="warning">{AVISOS.minimo(faltam)}</Alert>
      ) : (
        <Alert severity="success">Pedido mínimo de 10 peças atingido.</Alert>
      )}
    </Box>
  );
}
