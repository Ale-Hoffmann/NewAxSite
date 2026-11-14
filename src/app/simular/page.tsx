import type { Metadata } from "next";
import Box from "@mui/material/Box";
import Container from "@mui/material/Container";
import ContactButton from "@/components/ContactButton";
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
        <Container maxWidth="md" sx={{ pt: { xs: 3, md: 4 }, pb: { xs: 12, md: 8 } }}>
          <Simulador />
        </Container>
      </Box>
      <Footer />
      <ContactButton />
    </>
  );
}
