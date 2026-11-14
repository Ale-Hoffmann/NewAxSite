import Image from "next/image";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import simbolo from "../../public/Images/ax-simbolo.png";

type Props = {
  // "light" para fundo claro (cabeçalho), "dark" para fundo escuro (rodapé)
  variant?: "light" | "dark";
};

// Logo da AX: símbolo novo + nome e slogan.
// O símbolo tem contorno branco, então funciona no fundo claro e no escuro.
export default function Logo({ variant = "light" }: Props) {
  const dark = variant === "dark";

  return (
    <Box component="a" href="/" aria-label="AX Serigrafia, página inicial" sx={{ display: "flex", alignItems: "center", gap: 1.25, textDecoration: "none" }}>
      {/* Importar a imagem faz o Next.js saber a largura e a altura sozinho (evita a página "pular" ao carregar) */}
      {/* preload: a logo do cabeçalho aparece logo de cara, então carrega primeiro (a do rodapé não precisa) */}
      <Image src={simbolo} alt="" preload={!dark} style={{ height: 36, width: "auto" }} />
      {/* No celular o cabeçalho não tem espaço para símbolo + texto + botão + menu:
          lá aparece só o símbolo. O rodapé tem espaço, então mostra sempre. */}
      <Box sx={{ lineHeight: 1.1, whiteSpace: "nowrap", display: { xs: dark ? "block" : "none", sm: "block" } }}>
        <Typography sx={{ fontWeight: 800, fontSize: 16, letterSpacing: 0.3, color: dark ? "common.white" : "text.primary" }}>
          AX SERIGRAFIA
        </Typography>
        <Typography sx={{ fontSize: 11, color: dark ? "grey.500" : "text.secondary" }}>Sua ideia em estampa</Typography>
      </Box>
    </Box>
  );
}
