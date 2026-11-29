import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Typography from "@mui/material/Typography";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { grades, locais, versoes } from "@/data/catalogo";
import { contact } from "@/data/landing";
import {
  AVISOS,
  avisoRegataManga,
  buscarPeca,
  buscarTecido,
  faltamParaMinimo,
  gradeDaPeca,
  opcoesTipoTrabalho,
  temArquivos,
  totalDaPeca,
  totalDoPedido,
} from "@/lib/regras";
import type { ArtesPorLocal, PecaDoPedido } from "@/lib/tipos";

type Props = {
  pecas: PecaDoPedido[];
  artes: ArtesPorLocal;
};

// Nome do tipo de trabalho vem das regras, para não escrever "Sublimação" em dois lugares
const nomeDoTipo = Object.fromEntries(opcoesTipoTrabalho(null).map((t) => [t.id, t.nome]));

// Tamanhos preenchidos, na ordem da grade (PP, P, M...), ex.: "M: 10 · G: 10"
function textoDosTamanhos(peca: PecaDoPedido): string {
  const gradeId = gradeDaPeca(peca);
  const ordem = gradeId ? grades[gradeId].tamanhos : Object.keys(peca.quantidades);
  const partes = ordem.filter((t) => peca.quantidades[t] > 0).map((t) => `${t}: ${peca.quantidades[t]}`);
  for (const e of peca.especiais) {
    if (e.quantidade > 0) partes.push(`Especial ${e.larguraCm ?? "?"}×${e.comprimentoCm ?? "?"} cm: ${e.quantidade}`);
  }
  return partes.join(" · ");
}

// Uma linha "rótulo ........ valor" do resumo
function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 2, fontSize: 14 }}>
      <Typography component="span" sx={{ fontSize: "inherit", color: "text.secondary" }}>
        {rotulo}
      </Typography>
      <Typography component="span" sx={{ fontSize: "inherit", fontWeight: 600, textAlign: "right" }}>
        {valor}
      </Typography>
    </Box>
  );
}

// Resumo do pedido: o mesmo conteúdo aparece na coluna lateral (computador)
// e na gaveta que sobe da barra de baixo (celular).
// Só desenha o pedido: quem guarda os dados é o <Simulador />.
export default function ResumoPedido({ pecas, artes }: Props) {
  const total = totalDoPedido(pecas);
  const faltam = faltamParaMinimo(pecas);
  const escolhidas = pecas.filter((p) => p.peca);
  const locaisComArte = locais.filter((l) => temArquivos(artes, l.id));
  const avisos = [avisoRegataManga({ pecas, artes })].filter((a): a is string => a !== null);

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      {/* Peças */}
      <Box component="section" aria-label="Peças do pedido" sx={{ display: "flex", flexDirection: "column", gap: 1.5 }}>
        {escolhidas.length === 0 && (
          <Typography sx={{ fontSize: 14, color: "text.secondary" }}>Nenhuma peça escolhida ainda.</Typography>
        )}
        {pecas.map((peca, i) => {
          const modelo = buscarPeca(peca.peca);
          if (!modelo) return null;
          // Só mostra o que o cliente já escolheu
          const detalhes = [
            peca.tipoTrabalho && nomeDoTipo[peca.tipoTrabalho],
            buscarTecido(peca.tecido)?.nome,
            peca.cor,
          ].filter(Boolean);
          const tamanhos = textoDosTamanhos(peca);

          return (
            <Box key={peca.id} sx={{ display: "flex", gap: 1.5, alignItems: "flex-start" }}>
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography sx={{ fontSize: 12, fontWeight: 700, color: "text.secondary", textTransform: "uppercase", letterSpacing: 0.6 }}>
                  Peça {i + 1}
                </Typography>
                <Typography sx={{ fontWeight: 700, fontSize: 15 }}>
                  {modelo.nome}
                  {peca.versao && ` · ${versoes[peca.versao]}`}
                </Typography>
                {detalhes.length > 0 && (
                  <Typography sx={{ fontSize: 14, color: "text.secondary" }}>{detalhes.join(" · ")}</Typography>
                )}
                {tamanhos && <Typography sx={{ fontSize: 13, mt: 0.25, fontVariantNumeric: "tabular-nums" }}>{tamanhos}</Typography>}
              </Box>
              <Typography sx={{ fontWeight: 700, fontSize: 14, whiteSpace: "nowrap", fontVariantNumeric: "tabular-nums" }}>
                {totalDaPeca(peca)} un.
              </Typography>
            </Box>
          );
        })}
      </Box>

      <Divider />

      {/* Total e mínimo */}
      <Box>
        <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
          <Typography sx={{ fontWeight: 600 }}>Total</Typography>
          <Typography aria-live="polite" sx={{ fontSize: 26, fontWeight: 800, fontVariantNumeric: "tabular-nums" }}>
            {total} {total === 1 ? "peça" : "peças"}
          </Typography>
        </Box>
        <Typography sx={{ fontSize: 13, fontWeight: 600, color: faltam > 0 ? "warning.dark" : "success.main" }}>
          {faltam > 0 ? AVISOS.minimo(faltam) : "Pedido mínimo atingido."}
        </Typography>
      </Box>

      <Divider />

      {/* Artes: cada local com a quantidade de arquivos, ex.: "Peito (2)" */}
      <Box>
        <Typography sx={{ fontSize: 14, fontWeight: 700, mb: 0.5 }}>Locais com arte</Typography>
        <Typography sx={{ fontSize: 14, color: "text.secondary" }}>
          {locaisComArte.length > 0 ? locaisComArte.map((l) => `${l.nome} (${artes[l.id]?.length})`).join(" · ") : "Nenhuma arte enviada ainda."}
        </Typography>
      </Box>

      {avisos.map((aviso) => (
        <Alert key={aviso} severity="warning" sx={{ py: 0 }}>
          {aviso}
        </Alert>
      ))}

      <Divider />

      {/* Preço e prazo */}
      <Box sx={{ display: "flex", flexDirection: "column", gap: 0.75 }}>
        <Linha rotulo="Preço" valor="A definir" />
        <Linha rotulo="Prazo" valor="Média de 2 semanas" />
        <Typography sx={{ fontSize: 12, color: "text.secondary" }}>
          O preço e o prazo final são combinados no primeiro contato.
        </Typography>
      </Box>

      {/* Atalho para orçamento urgente */}
      <Box>
        <Button
          href={contact.whatsappLink}
          target="_blank"
          rel="noopener noreferrer"
          variant="outlined"
          fullWidth
          startIcon={<WhatsAppIcon />}
        >
          Falar no WhatsApp
        </Button>
        <Typography sx={{ fontSize: 12, color: "text.secondary", mt: 0.75, textAlign: "center" }}>
          Orçamento urgente? Chame a gente direto.
        </Typography>
      </Box>
    </Box>
  );
}
