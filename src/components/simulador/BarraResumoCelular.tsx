import { useState } from "react";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Drawer from "@mui/material/Drawer";
import IconButton from "@mui/material/IconButton";
import Paper from "@mui/material/Paper";
import Typography from "@mui/material/Typography";
import CloseIcon from "@mui/icons-material/Close";
import { faltamParaMinimo, totalDoPedido } from "@/lib/regras";
import type { ArtesPorLocal, PecaDoPedido } from "@/lib/tipos";
import ResumoPedido from "./ResumoPedido";

type Props = {
  pecas: PecaDoPedido[];
  artes: ArtesPorLocal;
};

// Só no celular: barra fixa embaixo com o total de peças.
// O botão "Ver resumo" abre o resumo completo numa gaveta que sobe da parte de baixo.
export default function BarraResumoCelular({ pecas, artes }: Props) {
  const [aberto, setAberto] = useState(false);
  const total = totalDoPedido(pecas);
  const faltam = faltamParaMinimo(pecas);

  return (
    <>
      <Paper
        elevation={8}
        square
        sx={{
          display: { xs: "flex", md: "none" },
          position: "fixed",
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: "appBar",
          alignItems: "center",
          gap: 2,
          px: 2,
          pt: 1.5,
          // Respeita a "barrinha" do iPhone na parte de baixo da tela
          pb: "calc(12px + env(safe-area-inset-bottom))",
          borderTop: 1,
          borderColor: "divider",
        }}
      >
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography aria-live="polite" sx={{ fontWeight: 800, fontSize: 18, fontVariantNumeric: "tabular-nums" }}>
            {total} {total === 1 ? "peça" : "peças"}
          </Typography>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: faltam > 0 ? "warning.dark" : "success.main" }}>
            {faltam > 0 ? `Faltam ${faltam} para o mínimo` : "Mínimo atingido"}
          </Typography>
        </Box>
        <Button variant="contained" disableElevation onClick={() => setAberto(true)} aria-haspopup="dialog">
          Ver resumo
        </Button>
      </Paper>

      <Drawer
        anchor="bottom"
        open={aberto}
        onClose={() => setAberto(false)}
        slotProps={{ paper: { sx: { borderTopLeftRadius: 16, borderTopRightRadius: 16, maxHeight: "85vh" } } }}
      >
        <Box sx={{ display: "flex", alignItems: "center", px: 2, pt: 1.5, pb: 1, borderBottom: 1, borderColor: "divider" }}>
          <Typography variant="h3" sx={{ fontSize: 18, flex: 1 }}>
            Resumo do pedido
          </Typography>
          <IconButton aria-label="Fechar resumo" onClick={() => setAberto(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Box sx={{ p: 2, pb: "calc(16px + env(safe-area-inset-bottom))", overflowY: "auto" }}>
          <ResumoPedido pecas={pecas} artes={artes} />
        </Box>
      </Drawer>
    </>
  );
}
