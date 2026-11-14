"use client";

import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Typography from "@mui/material/Typography";

// Faixa azul-marinho no topo do simulador (mesmo degradê do carrossel da página inicial).
// É componente de cliente porque o degradê lê as cores do tema com uma função,
// e a página (componente de servidor) não pode passar funções para o MUI.
export default function FaixaTitulo() {
  return (
    <Box
      sx={{
        background: (t) => `linear-gradient(135deg, ${t.palette.secondary.light}, ${t.palette.secondary.main})`,
        color: "common.white",
      }}
    >
      <Container maxWidth="md" sx={{ py: { xs: 4, md: 5 } }}>
        <Typography sx={{ fontSize: 12, fontWeight: 700, letterSpacing: 1.2, textTransform: "uppercase", color: "primary.light" }}>
          Simulador de pedido
        </Typography>
        <Typography variant="h1" sx={{ fontSize: { xs: 30, md: 42 }, mt: 1, textWrap: "balance" }}>
          Monte o seu pedido em 3 etapas.
        </Typography>
        <Typography sx={{ color: "grey.400", fontSize: { xs: 16, md: 18 }, mt: 1.5, maxWidth: "60ch" }}>
          Escolha as peças e os tamanhos, envie a arte e deixe o seu contato. A AX responde com o orçamento. Pedido a partir de 10
          peças.
        </Typography>
      </Container>
    </Box>
  );
}
