import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import Card from "@mui/material/Card";
import Chip from "@mui/material/Chip";
import FormHelperText from "@mui/material/FormHelperText";
import ListSubheader from "@mui/material/ListSubheader";
import MenuItem from "@mui/material/MenuItem";
import TextField from "@mui/material/TextField";
import ToggleButton from "@mui/material/ToggleButton";
import ToggleButtonGroup from "@mui/material/ToggleButtonGroup";
import Typography from "@mui/material/Typography";
import { cores, pecas, versoes } from "@/data/catalogo";
import {
  AVISOS,
  buscarPeca,
  gradeDaPeca,
  opcoesTecido,
  opcoesTipoTrabalho,
  totalDaPeca,
  trocarPeca,
  trocarTipoTrabalho,
  trocarVersao,
} from "@/lib/regras";
import type { PecaDoPedido, PecaId, TecidoId, TipoTrabalho, VersaoId } from "@/lib/tipos";
import TodoTag from "../TodoTag";
import GradeTamanhos from "./GradeTamanhos";

type Props = {
  peca: PecaDoPedido;
  numero: number;
  podeRemover: boolean;
  onChange: (nova: PecaDoPedido) => void;
  onRemover: () => void;
};

// Card de uma peça do pedido. Os campos seguem a ordem do guia:
// peça → versão → tipo de trabalho → tecido → cor → grade.
// Cada campo só libera quando o anterior foi preenchido.
export default function CartaoPeca({ peca, numero, podeRemover, onChange, onRemover }: Props) {
  const modelo = buscarPeca(peca.peca);
  const tipos = opcoesTipoTrabalho(peca.peca);
  const motivoSemSublimacao = tipos.find((t) => t.id === "sublimacao")?.motivo;
  const tecidosDaPeca = opcoesTecido(peca.peca, peca.tipoTrabalho);
  const gradeId = gradeDaPeca(peca);
  const prefixo = `peca-${peca.id}`;

  return (
    <Card variant="outlined" sx={{ borderRadius: 3, p: { xs: 2, sm: 2.5 } }}>
      <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2 }}>
        <Typography variant="h3" sx={{ fontSize: 20 }}>
          Peça {numero}
        </Typography>
        <Chip label={`${totalDaPeca(peca)} un.`} color="primary" variant="outlined" size="small" sx={{ fontWeight: 700 }} />
        {podeRemover && (
          <Button color="error" size="small" onClick={onRemover} sx={{ ml: "auto" }}>
            Remover peça
          </Button>
        )}
      </Box>

      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" }, gap: 2 }}>
        {/* 1. Peça */}
        <TextField
          select
          label="Peça"
          id={`${prefixo}-modelo`}
          value={peca.peca ?? ""}
          onChange={(e) => onChange(trocarPeca(peca, e.target.value as PecaId))}
        >
          <ListSubheader>Camisetas</ListSubheader>
          {pecas
            .filter((p) => p.categoria === "camiseta")
            .map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.nome}
              </MenuItem>
            ))}
          <ListSubheader>Moletons</ListSubheader>
          {pecas
            .filter((p) => p.categoria === "moletom")
            .map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.nome}
              </MenuItem>
            ))}
        </TextField>

        {/* 2. Versão */}
        <TextField
          select
          label="Versão"
          id={`${prefixo}-versao`}
          value={peca.versao ?? ""}
          disabled={!modelo}
          onChange={(e) => onChange(trocarVersao(peca, e.target.value as VersaoId))}
        >
          {(modelo?.versoes ?? []).map((v) => (
            <MenuItem key={v} value={v}>
              {versoes[v]}
            </MenuItem>
          ))}
        </TextField>

        {/* 3. Tipo de trabalho */}
        <Box sx={{ gridColumn: { sm: "1 / -1" } }}>
          <Typography component="p" id={`${prefixo}-tipo`} sx={{ fontSize: 13, fontWeight: 600, mb: 0.75, color: "text.secondary" }}>
            Tipo de trabalho
          </Typography>
          <ToggleButtonGroup
            exclusive
            fullWidth
            color="primary"
            value={peca.tipoTrabalho}
            disabled={!peca.versao}
            aria-labelledby={`${prefixo}-tipo`}
            onChange={(_, valor: TipoTrabalho | null) => valor && onChange(trocarTipoTrabalho(peca, valor))}
          >
            {tipos.map((t) => (
              <ToggleButton key={t.id} value={t.id} disabled={!peca.versao || !t.ativo} sx={{ fontWeight: 600 }}>
                {t.nome}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {modelo && motivoSemSublimacao && <FormHelperText sx={{ color: "warning.dark" }}>{motivoSemSublimacao}</FormHelperText>}
        </Box>

        {/* 4. Tecido */}
        <TextField
          select
          label="Tecido"
          id={`${prefixo}-tecido`}
          value={peca.tecido ?? ""}
          disabled={!peca.tipoTrabalho}
          onChange={(e) => onChange({ ...peca, tecido: e.target.value as TecidoId })}
          helperText={
            <>
              {peca.tipoTrabalho === "sublimacao" && <>{AVISOS.tecidoBloqueado} </>}
              <TodoTag>a definir</TodoTag>
            </>
          }
        >
          {tecidosDaPeca.map((t) => (
            <MenuItem key={t.id} value={t.id} disabled={!t.ativo}>
              {t.nome}
              {!t.ativo && " (só serigrafia)"}
            </MenuItem>
          ))}
        </TextField>

        {/* 5. Cor */}
        <TextField
          select
          label="Cor"
          id={`${prefixo}-cor`}
          value={peca.cor ?? ""}
          disabled={!peca.tecido}
          onChange={(e) => onChange({ ...peca, cor: e.target.value })}
          helperText={<TodoTag>a definir</TodoTag>}
        >
          {cores.map((c) => (
            <MenuItem key={c} value={c}>
              {c}
            </MenuItem>
          ))}
        </TextField>
      </Box>

      {/* 6. Grade */}
      <Box sx={{ mt: 2.5, pt: 2, borderTop: 1, borderColor: "divider" }}>
        <Typography component="h4" sx={{ fontSize: 14, fontWeight: 700, mb: 1.5 }}>
          Quantidade por tamanho
        </Typography>
        {gradeId && peca.cor ? (
          <GradeTamanhos peca={peca} gradeId={gradeId} onChange={onChange} />
        ) : (
          <Typography sx={{ fontSize: 14, color: "text.secondary", bgcolor: "background.default", borderRadius: 2, p: 1.5 }}>
            Escolha {gradeId ? "o tipo de trabalho, o tecido e a cor" : "a peça e a versão"} para preencher a grade de tamanhos.
          </Typography>
        )}
      </Box>
    </Card>
  );
}
