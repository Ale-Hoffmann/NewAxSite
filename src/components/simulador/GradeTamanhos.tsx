import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import TextField from "@mui/material/TextField";
import Typography from "@mui/material/Typography";
import AddIcon from "@mui/icons-material/Add";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { grades } from "@/data/catalogo";
import type { Especial, GradeId, PecaDoPedido } from "@/lib/tipos";
import { novoId } from "./ids";

type Props = {
  peca: PecaDoPedido;
  gradeId: GradeId;
  onChange: (nova: PecaDoPedido) => void;
};

// Campo vazio vira 0; não aceita número negativo nem quebrado
function paraQuantidade(texto: string): number {
  const n = parseInt(texto, 10);
  return Number.isNaN(n) || n < 0 ? 0 : n;
}

// Campo vazio vira null (ainda não preenchido)
function paraMedida(texto: string): number | null {
  return texto === "" ? null : Number(texto);
}

const medidaInvalida = (v: number | null) => v !== null && !(Number.isInteger(v) && v > 0);

// Grade de tamanhos da peça + linhas de tamanho especial
export default function GradeTamanhos({ peca, gradeId, onChange }: Props) {
  const grade = grades[gradeId];

  function mudarQuantidade(tamanho: string, texto: string) {
    onChange({ ...peca, quantidades: { ...peca.quantidades, [tamanho]: paraQuantidade(texto) } });
  }

  function mudarEspecial(indice: number, campo: keyof Omit<Especial, "id">, texto: string) {
    const especiais = peca.especiais.map((e, i) => (i === indice ? { ...e, [campo]: paraMedida(texto) } : e));
    onChange({ ...peca, especiais });
  }

  function adicionarEspecial() {
    const nova: Especial = { id: novoId("especial"), larguraCm: null, comprimentoCm: null, quantidade: 1 };
    onChange({ ...peca, especiais: [...peca.especiais, nova] });
  }

  function removerEspecial(indice: number) {
    onChange({ ...peca, especiais: peca.especiais.filter((_, i) => i !== indice) });
  }

  return (
    <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
      <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(68px, 1fr))", gap: 1 }}>
        {grade.tamanhos.map((tamanho) => {
          const quantidade = peca.quantidades[tamanho] || 0;
          return (
            <TextField
              key={tamanho}
              label={tamanho}
              type="number"
              size="small"
              value={quantidade || ""}
              placeholder="0"
              onChange={(e) => mudarQuantidade(tamanho, e.target.value)}
              slotProps={{
                inputLabel: { shrink: true },
                htmlInput: { min: 0, step: 1, inputMode: "numeric", style: { textAlign: "center" } },
              }}
              sx={quantidade > 0 ? { "& .MuiOutlinedInput-root": { bgcolor: "action.selected", fontWeight: 700 } } : undefined}
            />
          );
        })}
      </Box>

      {grade.temEspecial && (
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
          {peca.especiais.map((especial, i) => (
            <Box
              key={especial.id}
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr 1fr", sm: "1fr 1fr 1fr auto" },
                gap: 1,
                alignItems: "center",
                p: 1.5,
                borderRadius: 2,
                bgcolor: "background.default",
              }}
            >
              <TextField
                label="Largura (cm)"
                type="number"
                size="small"
                value={especial.larguraCm ?? ""}
                error={medidaInvalida(especial.larguraCm)}
                onChange={(e) => mudarEspecial(i, "larguraCm", e.target.value)}
                slotProps={{ htmlInput: { min: 1, step: 1, inputMode: "numeric" } }}
              />
              <TextField
                label="Comprimento (cm)"
                type="number"
                size="small"
                value={especial.comprimentoCm ?? ""}
                error={medidaInvalida(especial.comprimentoCm)}
                onChange={(e) => mudarEspecial(i, "comprimentoCm", e.target.value)}
                slotProps={{ htmlInput: { min: 1, step: 1, inputMode: "numeric" } }}
              />
              <TextField
                label="Quantidade"
                type="number"
                size="small"
                value={especial.quantidade ?? ""}
                error={medidaInvalida(especial.quantidade)}
                onChange={(e) => mudarEspecial(i, "quantidade", e.target.value)}
                slotProps={{ htmlInput: { min: 1, step: 1, inputMode: "numeric" } }}
              />
              <Box sx={{ justifySelf: { xs: "end", sm: "auto" } }}>
                <IconButton aria-label={`Remover especial ${i + 1}`} onClick={() => removerEspecial(i)} sx={{ color: "error.main" }}>
                  <DeleteOutlinedIcon />
                </IconButton>
              </Box>
            </Box>
          ))}
          <Box>
            <Button startIcon={<AddIcon />} onClick={adicionarEspecial}>
              adicionar especial
            </Button>
            <Typography sx={{ fontSize: 13, color: "text.secondary" }}>
              Especial: peça sob medida. Informe a largura e o comprimento em centímetros.
            </Typography>
          </Box>
        </Box>
      )}
    </Box>
  );
}
