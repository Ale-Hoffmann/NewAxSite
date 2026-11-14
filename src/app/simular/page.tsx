import type { Metadata } from "next";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import FaixaTitulo from "@/components/simulador/FaixaTitulo";
import Simulador from "@/components/simulador/Simulador";

export const metadata: Metadata = {
  title: "Simular pedido | AX Serigrafia",
  description: "Monte o seu pedido de camisetas, polos, regatas e moletons estampados e receba o orçamento da AX Serigrafia.",
};

// Página do simulador. Fica como componente de servidor (por causa do metadata);
// a parte interativa está no <Simulador />, que é um componente de cliente.
export default function SimularPage() {
  return (
    <>
      <Header />
      <Box component="main" sx={{ bgcolor: "background.default", minHeight: "60vh" }}>
        <FaixaTitulo />
        {/* "lg" para caber as etapas + o resumo lateral. A folga embaixo do rodapé no celular
            (mais abaixo) impede que a barra fixa do resumo cubra o fim da página. */}
        <Container maxWidth="lg" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 6, md: 8 } }}>
          <Simulador />
        </Container>
      </Box>
      {/* Sem o botão "Fale Conosco" aqui: o resumo já tem o "Falar no WhatsApp"
          e, no celular, o botão ficaria por cima da barra do resumo */}
      <Box sx={{ pb: { xs: 10, md: 0 } }}>
        <Footer />
      </Box>
    </>
  );
}
